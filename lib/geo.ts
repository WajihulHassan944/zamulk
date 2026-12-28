/** Society outlines and where each listing sits on the map. Kept apart from lib/areas.ts because only the map needs the outlines. */
import raw from "./outlines.json";
import { AREAS, slugify, type Area } from "./areas";
import { listings, type Listing } from "./listings";

export type Pt = [lng: number, lat: number];
export type Ring = Pt[];
export type Box = [Pt, Pt];

const LINES = raw as unknown as Record<string, Ring>;
export const outlineOf = (a: Pick<Area, "city" | "name">): Ring | undefined => LINES[`${a.city}/${a.name}`];

export function inside([x, y]: Pt, ring: Ring) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

export function boxOf(ring: Ring): Box {
  const xs = ring.map((p) => p[0]);
  const ys = ring.map((p) => p[1]);
  return [[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]];
}

const KM = 1 / 111.2;
const wide = (lat: number) => Math.cos((lat * Math.PI) / 180);
/** How far a society without an outline is taken to reach, in km. */
const reach = (a: Area) => (/Road$/.test(a.name) ? 1.1 : /^Gulshan|Scheme 33|Jauhar/.test(a.name) ? 1.5 : 0.75);
export function areaBox(a: Area): Box {
  const ring = outlineOf(a);
  if (ring) return boxOf(ring);
  const r = reach(a) * KM;
  return [[a.lng - r / wide(a.lat), a.lat - r], [a.lng + r / wide(a.lat), a.lat + r]];
}

const spots = new Map<string, Pt>();
const done = new Set<string>();

/** Spreads a society's homes over its ground: each takes the emptiest of a few places, always the same ones. */
function place(a: Area, purpose: string) {
  const box = areaBox(a);
  const ring = outlineOf(a);
  let s = (a.lat * 1e5 * 31 + a.lng * 1e5 + purpose.length) >>> 0;
  const next = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  const taken: Pt[] = [];
  for (const l of listings) {
    if (l.purpose !== purpose || l.city !== a.cityName || l.society !== a.name) continue;
    let best: Pt = [a.lng, a.lat];
    let far = -1;
    for (let tries = 0, found = 0; tries < 120 && found < 14; tries++) {
      const u = 0.06 + next() * 0.88;
      const v = 0.06 + next() * 0.88;
      const p: Pt = [box[0][0] + u * (box[1][0] - box[0][0]), box[0][1] + v * (box[1][1] - box[0][1])];
      if (ring ? !inside(p, ring) : Math.hypot(u - 0.5, v - 0.5) > 0.5) continue;
      found++;
      const gap = Math.min(1, ...taken.map((t) => Math.hypot((t[0] - p[0]) * wide(a.lat), t[1] - p[1])));
      if (gap > far) [far, best] = [gap, p];
    }
    taken.push(best);
    spots.set(l.id, best);
  }
}
const BY_NAME = new Map(AREAS.map((a) => [`${a.cityName}/${a.name}`, a]));
export function spotOf(l: Listing): Pt {
  const a = BY_NAME.get(`${l.city}/${l.society}`);
  if (!a) return [0, 0];
  const key = `${a.city}/${slugify(a.name)}/${l.purpose}`;
  if (!done.has(key)) {
    done.add(key);
    place(a, l.purpose);
  }
  return spots.get(l.id)!;
}

/** Fewer points, same shape (Douglas-Peucker). */
function thin(p: Ring, eps: number): Ring {
  if (p.length < 4) return p;
  const [a, b] = [p[0], p[p.length - 1]];
  let far = 0;
  let at = 0;
  for (let i = 1; i < p.length - 1; i++) {
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const len = Math.hypot(dx, dy);
    const d = len ? Math.abs(dy * p[i][0] - dx * p[i][1] + b[0] * a[1] - b[1] * a[0]) / len : Math.hypot(p[i][0] - a[0], p[i][1] - a[1]);
    if (d > far) [far, at] = [d, i];
  }
  return far > eps ? [...thin(p.slice(0, at + 1), eps).slice(0, -1), ...thin(p.slice(at), eps)] : [a, b];
}
/** A hand-drawn line as a shape of at most `most` corners, small enough to keep in the page address. */
export function tidy(line: Ring, most = 26): Ring {
  const [[w, s], [e, n]] = boxOf(line);
  let eps = Math.max(e - w, n - s) / 200;
  let out = line;
  for (let i = 0; i < 12 && (i === 0 || out.length > most); i++, eps *= 1.5) out = thin(line, eps);
  return out.map(([x, y]) => [+x.toFixed(4), +y.toFixed(4)]);
}

export const writeRing = (r: Ring) => r.map((p) => p.join(",")).join("_");
export function readRing(s: string | null): Ring | null {
  const r = (s ?? "").split("_").map((p) => p.split(",").map(Number) as Pt).filter((p) => p.length === 2 && p.every(Number.isFinite));
  return r.length > 2 ? r : null;
}

/** Ground area of a shape in square feet. */
export function squareFeet(ring: Ring) {
  const lat = ring[0]?.[1] ?? 0;
  const m = ring.map(([x, y]) => [x * 111320 * wide(lat), y * 110574]);
  let sum = 0;
  for (let i = 0, j = m.length - 1; i < m.length; j = i++) sum += m[j][0] * m[i][1] - m[i][0] * m[j][1];
  return (Math.abs(sum) / 2) * 10.7639;
}
