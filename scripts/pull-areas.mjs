/**
 * Where each society is (lib/areas.json) and its outline when OpenStreetMap has one (lib/outlines.json, only the map loads it).
 * Run by hand when a society is added: node scripts/pull-areas.mjs
 * Sialkot, Quetta, Murree, Jhelum, Okara and Gwadar were looked up by hand; this script leaves what is already there alone.
 * Data © OpenStreetMap contributors (ODbL), looked up once through Nominatim at one request a second.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";

/** name, or [name, what to look up] when OpenStreetMap calls it something else */
const AREAS = {
  islamabad: ["DHA Phase 1", "DHA Phase 2", "DHA Phase 5", "Bahria Enclave", "Gulberg Greens", ["Gulberg Residencia", "Gulberg Residencia"], ["Multi Gardens B-17", "B-17"], "E-11", "F-6", "F-7", "F-8", "F-10", "F-11", "G-9", "G-10", "G-11", "G-13", "I-8", "I-10", "D-12", ["C-15", "C-15"], ["C-16", "C-16"], "Faisal Town", "Faisal Hills", "Park View City", ["PWD Housing Scheme", "PWD Housing Society"], ["Soan Garden", "Soan Gardens"], "Naval Anchorage", ["Top City-1", "Top City"], "Bani Gala", ["Ghauri Town", "Ghouri Town"], "Blue Area"],
  rawalpindi: ["Bahria Town Phase 1", "Bahria Town Phase 2", "Bahria Town Phase 3", "Bahria Town Phase 4", "Bahria Town Phase 5", "Bahria Town Phase 6", "Bahria Town Phase 7", "Bahria Town Phase 8", ["Bahria Greens", "Bahria Greens"], "Chaklala Scheme 3", ["Gulraiz Housing Scheme", "Gulraiz"], "Satellite Town", "Saddar", "Adiala Road", ["Airport Housing Society", "Airport Housing Society"], "Askari 14", "Peshawar Road", "Westridge", ["Gulshan Abad", "Gulshanabad"]],
  lahore: ["DHA Phase 1", "DHA Phase 2", "DHA Phase 3", "DHA Phase 4", "DHA Phase 5", "DHA Phase 6", "DHA Phase 7", "DHA Phase 8", ["Bahria Town Lahore", "Bahria Town"], "Bahria Orchard", "Gulberg", "Johar Town", "Model Town", "Garden Town", "Lake City", "Wapda Town", "Allama Iqbal Town", "Askari 10", "Askari 11", ["Valencia Town", "Valencia"], "Park View City", "Paragon City", "Divine Gardens", "LDA Avenue", "Jubilee Town", ["Cavalry Ground", "Cavalry Ground"]],
  karachi: ["DHA Phase 1", "DHA Phase 2", "DHA Phase 4", "DHA Phase 5", "DHA Phase 6", "DHA Phase 7", "DHA Phase 8", "DHA City", "Clifton", "Gulshan-e-Iqbal", "Gulistan-e-Jauhar", "North Nazimabad", "Nazimabad", "Bahria Town Karachi", ["PECHS", "PECHS"], "Scheme 33", ["Federal B Area", "Federal B Area"], "Malir Cantt"],
  faisalabad: ["Citi Housing", "Canal Road", "Madina Town", "FDA City", "Saeed Colony", "Sargodha Road", ["Peoples Colony", "Peoples Colony"], ["Eden Valley", "Eden Valley"], ["Wapda City", "Wapda City"]],
  multan: ["DHA Multan", "Royal Orchard", "Bosan Road", "Wapda Town", ["Buch Villas", "Buch Villas"], ["Gulgasht Colony", "Gulgasht Colony"]],
  peshawar: ["Hayatabad", "DHA Peshawar", ["Regi Model Town", "Regi Model Town"], "University Town", "Warsak Road"],
  gujranwala: ["Citi Housing", ["DC Colony", "DC Colony"], "Wapda Town", "Garden Town", "Satellite Town", ["Master City", "Master City"]],
};
const CENTRE = { islamabad: [33.6844, 73.0479], rawalpindi: [33.5651, 73.0169], lahore: [31.5204, 74.3587], karachi: [24.8607, 67.0011], faisalabad: [31.4504, 73.135], multan: [30.1575, 71.5249], peshawar: [34.0151, 71.5249], gujranwala: [32.1877, 74.1945] };
const REACH = { karachi: 62, islamabad: 38, rawalpindi: 30, lahore: 38 };
const OUT = "lib/areas.json";
const LINES = "lib/outlines.json";
/** Checked by hand where the lookup lands on a shop or the wrong place: [lat, lng, OpenStreetMap way for the outline]. null leaves the society out. */
const FIXED = {
  islamabad: { "DHA Phase 1": [33.5448, 73.0937], "DHA Phase 5": [33.5189, 73.1905], "Gulberg Greens": [33.6019, 73.1564], "Gulberg Residencia": [33.5988, 73.2118], "C-15": [33.688, 72.885], "C-16": [33.679, 72.868], "Faisal Town": [33.6082, 72.8737, 1298545883], "Faisal Hills": null, "Park View City": [33.7192, 73.2093, 902957350], "Top City-1": [33.5767, 72.8683, 867009416], "Blue Area": [33.713, 73.062] },
  rawalpindi: { "Bahria Town Phase 1": [33.5684, 73.1165, 899515464], "Bahria Town Phase 2": [33.5581, 73.1191, 899518356], "Bahria Town Phase 3": [33.5532, 73.1143, 899513495], "Bahria Town Phase 4": [33.5489, 73.1304, 899717420], "Bahria Town Phase 5": [33.5553, 73.1308, 899750866], "Bahria Town Phase 6": [33.5558, 73.1374, 899749971], "Bahria Town Phase 7": [33.5262, 73.1005], "Bahria Greens": null, "Satellite Town": [33.642, 73.073], "Adiala Road": [33.5575, 73.0612] },
  lahore: { "Bahria Town Lahore": [31.3676, 74.1817], Gulberg: [31.513, 74.347], "Askari 10": [31.5366, 74.4175], "Askari 11": [31.4495, 74.4325], "Divine Gardens": [31.503, 74.415] },
  karachi: { "Gulshan-e-Iqbal": [24.92, 67.09] },
  multan: { "Royal Orchard": [30.2558, 71.559, 1127815932], "Bosan Road": [30.25, 71.495], "Buch Villas": null },
  gujranwala: { "Garden Town": null },
};
const km = ([a, b], [c, d]) => Math.hypot((a - c) * 111.2, (b - d) * 111.2 * Math.cos((a * Math.PI) / 180));

/** Douglas-Peucker, so an outline is a few dozen points instead of hundreds. */
function thin(p, eps) {
  if (p.length < 4) return p;
  const [a, b] = [p[0], p[p.length - 1]];
  let far = 0, at = 0;
  for (let i = 1; i < p.length - 1; i++) {
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const len = Math.hypot(dx, dy);
    const d = len ? Math.abs(dy * p[i][0] - dx * p[i][1] + b[0] * a[1] - b[1] * a[0]) / len : Math.hypot(p[i][0] - a[0], p[i][1] - a[1]);
    if (d > far) [far, at] = [d, i];
  }
  return far > eps ? [...thin(p.slice(0, at + 1), eps).slice(0, -1), ...thin(p.slice(at), eps)] : [a, b];
}
const ringOf = (g) => {
  const rings = g?.type === "Polygon" ? [g.coordinates[0]] : g?.type === "MultiPolygon" ? g.coordinates.map((c) => c[0]) : [];
  const ring = rings.sort((a, b) => b.length - a.length)[0];
  if (!ring || ring.length < 5) return undefined;
  const mid = Math.floor(ring.length / 2);
  let eps = 0.0002, out = ring;
  while (out.length > 40) (out = [...thin(ring.slice(0, mid + 1), eps).slice(0, -1), ...thin(ring.slice(mid), eps)]), (eps *= 1.5);
  return out.map(([x, y]) => [+x.toFixed(5), +y.toFixed(5)]);
};

/** Every outline named in FIXED, in one request. */
async function outlines() {
  const ids = Object.values(FIXED).flatMap((c) => Object.values(c)).map((f) => f?.[2]).filter(Boolean);
  const res = await fetch("https://overpass-api.de/api/interpreter", { method: "POST", headers: { "User-Agent": "society-outline-script/1.0" }, body: new URLSearchParams({ data: `[out:json];way(id:${ids});out geom;` }) });
  if (!res.ok) throw new Error(`Overpass answered ${res.status}. Wait a minute and run this again.`);
  return new Map((await res.json()).elements.map((w) => [w.id, ringOf({ type: "Polygon", coordinates: [w.geometry.map((p) => [p.lon, p.lat])] })]));
}

const read = (f) => (existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : {});
const kept = read(OUT);
const lines = read(LINES);
const missing = Object.entries(FIXED).some(([c, l]) => Object.entries(l).some(([n, f]) => f?.[2] && !kept[c]?.some((a) => a[0] === n)));
const ways = missing ? await outlines() : new Map();
const keep = (city, name, lat, lng, line) => {
  kept[city].push([name, +(+lat).toFixed(5), +(+lng).toFixed(5)]);
  if (line) lines[`${city}/${name}`] = line;
};
for (const [city, list] of Object.entries(AREAS)) {
  kept[city] ??= [];
  for (const entry of list) {
    const [name, look] = Array.isArray(entry) ? entry : [entry, entry];
    if (kept[city].some((a) => a[0] === name)) continue;
    const fixed = FIXED[city]?.[name];
    if (fixed === null) continue;
    if (fixed) {
      keep(city, name, fixed[0], fixed[1], ways.get(fixed[2]));
      continue;
    }
    await new Promise((r) => setTimeout(r, 1100));
    const q = new URLSearchParams({ q: `${look}, ${city}, Pakistan`, format: "jsonv2", limit: "8", polygon_geojson: "1", countrycodes: "pk" });
    const res = await fetch(`https://nominatim.openstreetmap.org/search?${q}`, { headers: { "User-Agent": "society-outline-script/1.0" } });
    if (!res.ok) { console.log("HTTP", res.status, name); continue; }
    const near = (await res.json()).filter((x) => km([+x.lat, +x.lon], CENTRE[city]) < (REACH[city] ?? 24));
    const rank = (x) => (ringOf(x.geojson) ? 0 : 2) + (/place|landuse|boundary/.test(x.category) ? 0 : /highway|amenity|shop|office/.test(x.category) ? 3 : 1);
    const best = near.sort((a, b) => rank(a) - rank(b))[0];
    if (!best) { console.log("--", city, name); continue; }
    const line = ringOf(best.geojson);
    const useful = line && /place|landuse|boundary|leisure/.test(best.category);
    keep(city, name, best.lat, best.lon, useful && line);
    console.log(useful ? "OUTLINE" : "point  ", city, "|", name, "|", best.display_name.slice(0, 90), "|", best.category, best.type);
  }
  writeFileSync(OUT, JSON.stringify(kept));
  writeFileSync(LINES, JSON.stringify(lines));
}
