"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import type { ExpressionSpecification, GeoJSONSource, Map as MlMap, Marker } from "maplibre-gl";
import { Minus, Plus } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { Box, Pt, Ring } from "@/lib/geo";

/** Streets from OpenStreetMap, served free by OpenFreeMap. */
const STYLE = "https://tiles.openfreemap.org/styles/positron";

const COLOURS: [RegExp, string][] = [
  [/^background$/, "#f5f8fc"],
  [/^water$/, "#c4dff6"],
  [/^waterway$/, "#b4d5f2"],
  [/^(park|landcover_wood)$/, "#dcefdc"],
  [/^landuse_residential$/, "#edf2f8"],
  [/^building$/, "#dfe7f0"],
  [/^highway_(major|motorway)(_bridge)?_casing$/, "#d3deea"],
  [/^highway_(major|motorway)(_bridge)?_inner$/, "#ffffff"],
  [/^highway_(major|motorway)_subtle$/, "#d9e3ee"],
  [/^highway_(minor|path)$/, "#ffffff"],
];

/** Where place names would overlap, the busiest keeps its name and the rest show only their number. */
function declutter(m: MlMap, marks: Mark[], pins: Map<string, { el: HTMLButtonElement }>) {
  const taken: [number, number, number, number][] = [];
  const places = marks.filter((k) => k.look === "place").sort((a, b) => (b.n ?? 0) - (a.n ?? 0) || a.id.localeCompare(b.id));
  for (const k of places) {
    const el = pins.get(k.id)?.el;
    if (!el) continue;
    const { x, y } = m.project(k.at);
    const [cx, cy] = [x + (k.shift?.[0] ?? 0), y + (k.shift?.[1] ?? 0)];
    const half = (k.text.length * 7.2 + String(k.n ?? "").length * 8 + 32) / 2;
    const hit = taken.some(([a, b, c, d]) => cx - half < c && cx + half > a && cy - 16 < d && cy + 16 > b);
    el.classList.toggle("is-small", hit);
    const w = hit ? 14 : half;
    taken.push([cx - w, cy - 16, cx + w, cy + 16]);
  }
}

/** Our colours, English street names, and no borders or country names: only streets and our own labels. */
function dress(m: MlMap) {
  const name: ExpressionSpecification = ["coalesce", ["get", "name:en"], ["get", "name:latin"], ""];
  for (const layer of m.getStyle().layers ?? []) {
    const src = "source-layer" in layer ? layer["source-layer"] : undefined;
    const colour = COLOURS.find(([re]) => re.test(layer.id))?.[1];
    const hide = src === "boundary" || /^label_(country|state|city)/.test(layer.id) || /shield/.test(layer.id) || layer.id === "natural_earth";
    if (hide) m.setLayoutProperty(layer.id, "visibility", "none");
    else if (layer.type === "symbol") {
      m.setLayoutProperty(layer.id, "text-field", name);
      m.setPaintProperty(layer.id, "text-color", "#6a7a90");
      if (src === "place") m.setLayerZoomRange(layer.id, 11.5, 24);
    } else if (colour && layer.type === "background") m.setPaintProperty(layer.id, "background-color", colour);
    else if (colour && layer.type === "fill") m.setPaintProperty(layer.id, "fill-color", colour);
    else if (colour && layer.type === "line") m.setPaintProperty(layer.id, "line-color", colour);
  }
}

/** Everything outside Pakistan is covered and its own edge is drawn in blue. Close to the ground both fade, so border towns stay readable. */
async function onlyPakistan(m: MlMap) {
  const rings = (await fetch("/map/pakistan.json").then((r) => r.json())) as Ring[];
  if (!m.getStyle() || m.getSource("abroad")) return;
  const world: Ring = [[-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85]];
  const close = (r: Ring): Ring => [...r, r[0]];
  const under = m.getLayer("towns-dot") ? "towns-dot" : "outline-fill";
  m.addSource("abroad", { type: "geojson", data: { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [world, ...rings.map(close)] } } });
  m.addSource("country", { type: "geojson", data: { type: "Feature", properties: {}, geometry: { type: "MultiLineString", coordinates: rings.map(close) } } });
  const fade = (most: number): ExpressionSpecification => ["interpolate", ["linear"], ["zoom"], 8.5, most, 11, 0];
  m.addLayer({ id: "abroad", type: "fill", source: "abroad", paint: { "fill-color": "#f1f5fa", "fill-opacity": fade(1), "fill-antialias": false } }, under);
  m.addLayer({ id: "country-glow", type: "line", source: "country", layout: { "line-join": "round" }, paint: { "line-color": "#1875e5", "line-width": 9, "line-blur": 6, "line-opacity": fade(0.28) } }, under);
  m.addLayer({ id: "country-line", type: "line", source: "country", layout: { "line-join": "round" }, paint: { "line-color": "#1875e5", "line-width": 1.8, "line-opacity": fade(1) } }, under);
}

/** The map never leaves this box, so there is a point past which it cannot zoom out. */
const EDGES: Box = [[48, 14], [92, 45]];
const FURTHEST = 3.6;
/** How far out this screen can go before the box above would no longer fill it. */
function furthest(m: MlMap) {
  const { clientWidth: w, clientHeight: h } = m.getContainer();
  const y = (lat: number) => (1 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / Math.PI) / 2;
  const [[west, south], [east, north]] = EDGES;
  return Math.max(FURTHEST, Math.log2((w * 360) / ((east - west) * 512)), Math.log2(h / ((y(south) - y(north)) * 512)));
}

export type Spot = { slug: string; name: string; lat: number; lng: number };
const spots = (towns?: Spot[]) => ({ type: "FeatureCollection" as const, features: (towns ?? []).map((t, i) => ({ type: "Feature" as const, properties: { slug: t.slug, name: t.name, rank: i }, geometry: { type: "Point" as const, coordinates: [t.lng, t.lat] } })) });
const TOWN_LAYERS = ["towns-dot", "towns-name"];

const shape = (ring?: Ring | null, closed = true) => ({
  type: "FeatureCollection" as const,
  features: !ring?.length ? [] : closed && ring.length > 2 ? [{ type: "Feature" as const, properties: {}, geometry: { type: "Polygon" as const, coordinates: [[...ring, ring[0]]] } }] : [{ type: "Feature" as const, properties: {}, geometry: { type: "LineString" as const, coordinates: ring } }],
});

export type Mark = {
  id: string;
  at: Pt;
  text: string;
  /** a number beside the name, for places */
  n?: number;
  look: "place" | "verified" | "unverified" | "corner";
  /** moves the label off its point, in pixels, when neighbours touch */
  shift?: [number, number];
  /** read out, and shown on hover */
  title: string;
};

type Props = {
  label: string;
  /** The map moves here whenever `key` changes. */
  view: { key: string; box: Box; maxZoom?: number };
  marks?: Mark[];
  on?: string | null;
  onMark?: (id: string) => void;
  /** a society's edge, or the edges of all its phases */
  outline?: Ring | Ring[] | null;
  /** cities and towns to name on the map, largest first */
  towns?: Spot[];
  onTown?: (slug: string) => void;
  /** what the visitor drew */
  drawn?: Ring | null;
  drawnOpen?: boolean;
  /** pencil in hand: the next stroke becomes a shape */
  drawing?: boolean;
  onDrawn?: (ring: Ring) => void;
  onTap?: (p: Pt) => void;
  onMove?: (zoom: number, box: Box) => void;
  /** inside a longer page, the wheel should scroll the page and not the map */
  polite?: boolean;
  /** room taken by panels lying over the map */
  pad?: { top?: number; right?: number; bottom?: number; left?: number };
  className?: string;
};

export function StreetMap({ label, view, marks = [], on, onMark, outline, towns, onTown, drawn, drawnOpen, drawing, onDrawn, onTap, onMove, polite, pad, className = "" }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<MlMap | null>(null);
  const lib = useRef<typeof import("maplibre-gl") | null>(null);
  const pins = useRef(new Map<string, { m: Marker; el: HTMLButtonElement; sig: string }>());
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [stroke, setStroke] = useState<Pt[]>([]);
  const line = useRef<Pt[]>([]);
  /** The zoom the buttons are heading for, so quick presses add up instead of starting over. */
  const aim = useRef<number | null>(null);
  const held = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [ends, setEnds] = useState<"" | "near" | "far">("");
  const live = useRef({ onMark, onTap, onTown, onMove, view, pad, marks });
  useEffect(() => {
    live.current = { onMark, onTap, onTown, onMove, view, pad, marks };
  });

  useEffect(() => {
    let gone = false;
    const shown = pins.current;
    let settle: ReturnType<typeof setTimeout> | undefined;
    let look = 0;
    (async () => {
      try {
        const ml = await import("maplibre-gl");
        if (gone || !box.current) return;
        ml.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
        lib.current = ml;
        const m = new ml.Map({
          container: box.current,
          style: STYLE,
          bounds: live.current.view.box,
          fitBoundsOptions: { padding: padding(live.current.pad), maxZoom: live.current.view.maxZoom ?? 15 },
          maxBounds: EDGES,
          renderWorldCopies: false,
          fadeDuration: 150,
          attributionControl: { compact: true },
          cooperativeGestures: polite,
          dragRotate: false,
          pitchWithRotate: false,
          minZoom: FURTHEST,
          maxZoom: 18.5,
        });
        m.touchZoomRotate.disableRotation();
        m.keyboard.disableRotation();
        const measure = () => m.setMinZoom(furthest(m));
        measure();
        m.on("resize", measure);
        m.once("style.load", () => {
          dress(m);
          m.addSource("outline", { type: "geojson", data: shape() });
          m.addSource("drawn", { type: "geojson", data: shape() });
          m.addSource("towns", { type: "geojson", data: spots(), attribution: "Towns © GeoNames" });
          m.addLayer({ id: "towns-dot", type: "circle", source: "towns", maxzoom: 12.5, paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 4, 1.7, 7, 3, 10, 4.5], "circle-color": "#5f86b8", "circle-stroke-color": "#ffffff", "circle-stroke-width": ["interpolate", ["linear"], ["zoom"], 4, 0.4, 7, 1.2] } });
          m.addLayer({ id: "towns-name", type: "symbol", source: "towns", maxzoom: 12.5, layout: { "text-field": ["get", "name"], "text-font": ["Noto Sans Regular"], "text-size": ["interpolate", ["linear"], ["zoom"], 4, 10.5, 8, 13], "text-anchor": "top", "text-offset": [0, 0.45], "text-padding": 5, "symbol-sort-key": ["get", "rank"] }, paint: { "text-color": "#46566c", "text-halo-color": "#ffffff", "text-halo-width": 1.4 } });
          m.addLayer({ id: "outline-fill", type: "fill", source: "outline", paint: { "fill-color": "#1875e5", "fill-opacity": 0.06 } });
          m.addLayer({ id: "outline-line", type: "line", source: "outline", paint: { "line-color": "#1875e5", "line-width": 1.6, "line-dasharray": [3, 2] } });
          m.addLayer({ id: "drawn-fill", type: "fill", source: "drawn", paint: { "fill-color": "#1875e5", "fill-opacity": 0.14 } });
          m.addLayer({ id: "drawn-line", type: "line", source: "drawn", layout: { "line-join": "round", "line-cap": "round" }, paint: { "line-color": "#1875e5", "line-width": 3 } });
          setState("ready");
          onlyPakistan(m).catch(() => {});
        });
        const townAt = ({ x, y }: { x: number; y: number }) => (m.getLayer("towns-dot") ? m.queryRenderedFeatures([[x - 8, y - 8], [x + 8, y + 8]], { layers: TOWN_LAYERS })[0]?.properties.slug : undefined) as string | undefined;
        m.on("click", (e) => {
          const town = live.current.onTown && townAt(e.point);
          if (town) live.current.onTown?.(town);
          else live.current.onTap?.([e.lngLat.lng, e.lngLat.lat]);
        });
        // Looking up what is under the mouse is slow work: once a frame at most, and never while the map moves
        m.on("mousemove", (e) => {
          if (!live.current.onTown || m.isMoving() || look) return;
          look = requestAnimationFrame(() => {
            look = 0;
            if (map.current === m && !m.isMoving()) m.getCanvas().style.cursor = townAt(e.point) ? "pointer" : "";
          });
        });
        m.on("zoom", () => {
          const z = m.getZoom();
          setEnds(z >= m.getMaxZoom() - 0.01 ? "near" : z <= m.getMinZoom() + 0.01 ? "far" : "");
        });
        // The page only hears about it once the map has come to rest, so it never works against the movement
        const moved = () => {
          declutter(m, live.current.marks, shown);
          const b = m.getBounds();
          live.current.onMove?.(m.getZoom(), [[b.getWest(), b.getSouth()], [b.getEast(), b.getNorth()]]);
        };
        m.on("movestart", () => clearTimeout(settle));
        m.on("moveend", () => {
          aim.current = null;
          clearTimeout(settle);
          settle = setTimeout(moved, 120);
        });
        m.on("error", () => !m.isStyleLoaded() && !m.getSource("outline") && setState("failed"));
        map.current = m;
      } catch {
        if (!gone) setState("failed");
      }
    })();
    return () => {
      gone = true;
      clearTimeout(settle);
      cancelAnimationFrame(look);
      shown.forEach((p) => p.m.remove());
      shown.clear();
      map.current?.remove();
      map.current = null;
    };
  }, [polite]);

  const first = useRef(view.key);
  useEffect(() => {
    if (first.current === view.key) return;
    first.current = view.key;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    map.current?.fitBounds(view.box, { padding: padding(live.current.pad), maxZoom: view.maxZoom ?? 15, duration: calm ? 0 : 1100 });
  }, [view, state]);

  useEffect(() => {
    if (state !== "ready") return;
    const edges = !outline?.length ? [] : typeof outline[0][0] === "number" ? [outline as Ring] : (outline as Ring[]);
    (map.current?.getSource("outline") as GeoJSONSource | undefined)?.setData({ type: "FeatureCollection", features: edges.map((r) => ({ type: "Feature" as const, properties: {}, geometry: { type: "Polygon" as const, coordinates: [[...r, r[0]]] } })) });
    (map.current?.getSource("drawn") as GeoJSONSource | undefined)?.setData(shape(drawn, !drawnOpen));
  }, [state, outline, drawn, drawnOpen]);

  useEffect(() => {
    if (state === "ready") (map.current?.getSource("towns") as GeoJSONSource | undefined)?.setData(spots(towns));
  }, [state, towns]);

  /* Keep the labels that stay, so moving a filter does not make the whole map blink. */
  useEffect(() => {
    const m = map.current;
    const ml = lib.current;
    if (state !== "ready" || !m || !ml) return;
    const keep = new Set(marks.map((k) => k.id));
    pins.current.forEach((p, id) => {
      if (keep.has(id)) return;
      p.m.remove();
      pins.current.delete(id);
    });
    for (const k of marks) {
      const sig = `${k.text}|${k.n}|${k.look}|${k.at}`;
      const was = pins.current.get(k.id);
      if (was?.sig === sig) continue;
      was?.m.remove();
      const el = document.createElement("button");
      el.type = "button";
      el.className = `map-mark map-mark--${k.look}`;
      el.title = k.title;
      el.setAttribute("aria-label", k.title);
      const name = document.createElement("span");
      name.textContent = k.text;
      el.append(name);
      if (k.n !== undefined) {
        const n = document.createElement("b");
        n.textContent = String(k.n);
        el.append(n);
      }
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        live.current.onMark?.(k.id);
      });
      const marker = new ml.Marker({ element: el, anchor: k.look === "verified" || k.look === "unverified" ? "bottom" : "center" }).setOffset(k.shift ?? [0, 0]).setLngLat(k.at).addTo(m);
      pins.current.set(k.id, { m: marker, el, sig });
    }
    declutter(m, marks, pins.current);
  }, [state, marks]);

  useEffect(() => {
    pins.current.forEach((p, id) => {
      p.el.classList.toggle("is-on", id === on);
      if (id === on) p.el.setAttribute("aria-current", "true");
      else p.el.removeAttribute("aria-current");
    });
  }, [on, marks, state]);

  /** One whole step in or out, as on Google Maps. */
  const step = (by: 1 | -1) => {
    const m = map.current;
    if (!m) return;
    const to = Math.min(m.getMaxZoom(), Math.max(m.getMinZoom(), Math.round(aim.current ?? m.getZoom()) + by));
    aim.current = to;
    m.easeTo({ zoom: to, duration: 280, easing: (t) => 1 - (1 - t) ** 3, easeId: "zoom-buttons" });
  };
  const letGo = () => clearTimeout(held.current);
  /** Held down, it keeps going. */
  const press = (by: 1 | -1) => {
    letGo();
    step(by);
    const again = () => {
      step(by);
      held.current = setTimeout(again, 230);
    };
    held.current = setTimeout(again, 420);
  };
  useEffect(() => () => clearTimeout(held.current), []);

  const at = (e: PointerEvent<HTMLDivElement>): Pt => {
    const r = e.currentTarget.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const draw = (next: Pt[]) => {
    line.current = next;
    setStroke(next);
  };
  const lift = () => {
    const m = map.current;
    const done = line.current;
    draw([]);
    if (!m || done.length < 6) return;
    const xs = done.map((p) => p[0]);
    const ys = done.map((p) => p[1]);
    if (Math.max(...xs) - Math.min(...xs) < 24 || Math.max(...ys) - Math.min(...ys) < 24) return;
    onDrawn?.(done.map((p) => m.unproject(p).toArray() as Pt));
  };

  return (
    <div className={`street-map relative overflow-hidden bg-[#f5f8fc] ${className}`}>
      <div ref={box} role="region" aria-label={label} className="!absolute inset-0" />
      {state === "ready" && (
        <div role="group" aria-label="Zoom" className="absolute top-[12px] right-[12px] z-[6] overflow-hidden rounded-[12px] bg-white shadow-[0_1px_2px_rgb(15_42_82/0.08),0_6px_18px_-6px_rgb(15_42_82/0.28)] select-none">
          {([[1, "Zoom in", Plus, "near"], [-1, "Zoom out", Minus, "far"]] as const).map(([by, name, I, end]) => (
            <button
              key={by}
              type="button"
              aria-label={name}
              title={name}
              disabled={ends === end}
              onPointerDown={(e) => e.button === 0 && press(by)}
              onPointerUp={letGo}
              onPointerLeave={letGo}
              onPointerCancel={letGo}
              onContextMenu={(e) => e.preventDefault()}
              // Only the keyboard gets here without a pointer
              onClick={(e) => e.detail === 0 && step(by)}
              className="grid size-[44px] touch-manipulation place-items-center text-ink transition-colors first:border-b first:border-line enabled:hover:bg-page enabled:active:bg-brand-50 disabled:text-ink/30"
            >
              <I className="size-[20px]" strokeWidth={2} />
            </button>
          ))}
        </div>
      )}
      {state === "ready" && drawing && (
        <div
          className="absolute inset-0 z-[5] cursor-crosshair touch-none"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            draw([at(e)]);
          }}
          onPointerMove={(e) => line.current.length > 0 && draw([...line.current, at(e)])}
          onPointerUp={lift}
          onPointerCancel={() => draw([])}
        >
          <svg className="size-full" aria-hidden>
            {stroke.length > 1 && <path d={`M${stroke.map((p) => p.join(" ")).join("L")}`} fill="rgb(24 117 229 / 0.12)" stroke="#1875e5" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />}
          </svg>
        </div>
      )}
      {state === "loading" && (
        <p role="status" className="absolute top-1/2 left-1/2 flex -translate-1/2 items-center gap-[10px] rounded-full bg-white px-[16px] py-[9px] text-[13px] text-muted shadow-soft">
          <span aria-hidden className="size-[14px] animate-spin rounded-full border-2 border-brand-200 border-t-brand-600" /> Loading the map
        </p>
      )}
      {state === "failed" && <p role="alert" className="absolute top-1/2 left-1/2 w-[min(320px,80%)] -translate-1/2 rounded-[14px] bg-white p-[18px] text-center text-[14px] text-ink shadow-soft">The map could not load. Check your connection and refresh. The list still works.</p>}
    </div>
  );
}

const padding = (p?: Props["pad"]) => {
  const side = window.innerWidth < 640 ? 30 : 60;
  return { top: p?.top ?? side, right: p?.right ?? side, bottom: p?.bottom ?? side, left: p?.left ?? side };
};
