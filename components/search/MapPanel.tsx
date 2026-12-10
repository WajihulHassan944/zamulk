"use client";

import Image from "next/image";
import Link from "next/link";
import { Crosshair, Expand, Minimize2, Minus, Pentagon, Plus, X } from "lucide-react";
import { useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { formatPKR, type Listing } from "@/lib/listings";

export type Pt = { x: number; y: number };

/** Ray-casting point-in-polygon, coordinates in map % space. */
export function inPolygon(p: Pt, poly: Pt[]) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i];
    const b = poly[j];
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

const LABELS = [
  { x: 52, y: 15, text: "Bahria Town Phase 8", big: true },
  { x: 84, y: 12, text: "Golf Course" },
  { x: 84, y: 37, text: "Bahria Heights" },
  { x: 14, y: 82, text: "GT Road (N-5)", road: true },
  { x: 86, y: 80, text: "Phase 7" },
  { x: 20, y: 93, text: "Rawalpindi ↓" },
];

export function MapPanel({
  items,
  visible,
  hovered,
  onHover,
  selected,
  onSelect,
  polygon,
  onPolygon,
  expanded,
  onToggleExpand,
}: {
  items: Listing[];
  visible: Set<string>;
  hovered: string | null;
  onHover: (id: string | null) => void;
  selected: string | null;
  onSelect: (id: string | null) => void;
  polygon: Pt[] | null;
  onPolygon: (p: Pt[] | null) => void;
  expanded: boolean;
  onToggleExpand: () => void;
}) {
  const [zoom, setZoom] = useState(1);
  const [drawing, setDrawing] = useState(false);
  const [draft, setDraft] = useState<Pt[]>([]);
  const [scanning, setScanning] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const inv = 1 / zoom;
  const sel = items.find((l) => l.id === selected);

  const toPt = (e: RPointerEvent) => {
    const r = stage.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  };

  const scan = () => {
    setScanning(true);
    onSelect(null);
    window.setTimeout(() => setScanning(false), 1100);
  };

  return (
    <div className="map-panel card relative h-full overflow-hidden rounded-[18px]">
      <div
        ref={stage}
        className="map-stage absolute inset-0"
        style={{ transform: `scale(${zoom})` }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onSelect(null);
        }}
      >
        <Image src="/img/map-bt8.jpg" alt="" fill sizes="620px" className="pointer-events-none object-cover select-none" priority />

        {LABELS.map((l) => (
          <span
            key={l.text}
            className={`map-label pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap ${l.big ? "text-[19px] font-bold text-ink/85" : l.road ? "rounded-[4px] border border-[#e2c34d] bg-[#fff6c9] px-[5px] py-[1px] text-[10.5px] font-semibold text-ink/80" : "text-[12.5px] font-medium text-ink/60"}`}
            style={{ left: `${l.x}%`, top: `${l.y}%`, scale: inv }}
          >
            {l.text}
          </span>
        ))}

        {/* Drawn search area */}
        {(polygon || draft.length > 1) && (
          <svg className="pointer-events-none absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <polygon
              points={(polygon ?? draft).map((p) => `${p.x},${p.y}`).join(" ")}
              className={polygon ? "draw-poly is-closed" : "draw-poly"}
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        )}

        {items.map((l) => {
          const on = visible.has(l.id);
          const hot = hovered === l.id || selected === l.id;
          return (
            <button
              key={l.id}
              onClick={() => onSelect(selected === l.id ? null : l.id)}
              onMouseEnter={() => onHover(l.id)}
              onMouseLeave={() => onHover(null)}
              aria-label={`${formatPKR(l.price)}, ${l.title}`}
              tabIndex={on ? 0 : -1}
              className={`map-pin absolute ${on ? "" : "is-off"} ${hot ? "is-hot" : ""}`}
              style={{ left: `${l.pin.x}%`, top: `${l.pin.y}%`, scale: inv, zIndex: hot ? 5 : 2 }}
            >
              <span className="map-pin__chip">{formatPKR(l.price, { short: true })}</span>
              <span className="map-pin__dot" />
            </button>
          );
        })}

        {sel && visible.has(sel.id) && (
          <div
            key={sel.id}
            className="map-pop absolute z-10"
            style={{
              left: `${sel.pin.x}%`,
              top: `${sel.pin.y}%`,
              scale: inv,
              translate: sel.pin.x > 55 ? "calc(-100% + 40px) 46px" : "-40px 46px",
            }}
          >
            <div className="pop-in card flex w-[296px] gap-[12px] p-[8px] pr-[12px]">
              <Link href={`/property/${sel.id}`} className="relative h-[78px] w-[96px] shrink-0 overflow-hidden rounded-[9px]">
                <Image src={sel.img} alt="" fill sizes="96px" className="object-cover" />
              </Link>
              <Link href={`/property/${sel.id}`} className="min-w-0 flex-1 py-[2px]">
                <div className="font-display text-[15.5px] font-bold text-ink">
                  {formatPKR(sel.price)}
                  {sel.purpose === "rent" && <span className="text-[11.5px] font-semibold text-muted"> /mo</span>}
                </div>
                <div className="mt-[2px] truncate text-[12.5px] text-ink">{sel.title}</div>
                <div className="truncate text-[12px] text-muted">{sel.block}</div>
                <div className="mt-[3px] text-[11.5px] text-muted">
                  {sel.beds > 0 ? `${sel.beds} Beds · ${sel.baths} Baths · ` : ""}
                  {sel.area}
                </div>
              </Link>
              <button onClick={() => onSelect(null)} aria-label="Close" className="grid size-[22px] shrink-0 place-items-center rounded-full text-ink/70 hover:bg-page">
                <X className="size-[13px]" strokeWidth={2.6} />
              </button>
            </div>
          </div>
        )}

        {drawing && (
          <div
            className="absolute inset-0 z-20 cursor-crosshair touch-none"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setDraft([toPt(e)]);
            }}
            onPointerMove={(e) => {
              if (!e.buttons) return;
              const p = toPt(e);
              setDraft((d) => {
                const last = d[d.length - 1];
                return last && Math.hypot(p.x - last.x, p.y - last.y) < 1.2 ? d : [...d, p];
              });
            }}
            onPointerUp={() => {
              setDrawing(false);
              if (draft.length > 6) onPolygon(draft);
              setDraft([]);
            }}
          />
        )}
      </div>

      {scanning && <span className="map-scan pointer-events-none absolute inset-0 z-20" aria-hidden="true" />}

      {/* Controls */}
      <div className="absolute top-[14px] right-[14px] left-[14px] z-30 flex items-start gap-[10px]">
        <button onClick={scan} className="map-ctl">
          <Crosshair className="size-[16px] text-brand-600" strokeWidth={2.2} /> Search this area
        </button>
        {polygon ? (
          <button onClick={() => onPolygon(null)} className="map-ctl is-active">
            <Pentagon className="size-[16px]" strokeWidth={2.2} /> Clear drawn area
          </button>
        ) : (
          <button onClick={() => { setDrawing((d) => !d); onSelect(null); }} className={`map-ctl ${drawing ? "is-active" : ""}`} aria-pressed={drawing}>
            <Pentagon className="size-[16px]" strokeWidth={2.2} /> {drawing ? "Drag to draw…" : "Draw area"}
          </button>
        )}
        <button onClick={onToggleExpand} className="map-ctl ml-auto !px-[10px]" aria-label={expanded ? "Collapse map" : "Expand map"}>
          {expanded ? <Minimize2 className="size-[17px]" strokeWidth={2.2} /> : <Expand className="size-[17px]" strokeWidth={2.2} />}
        </button>
      </div>

      <div className="absolute right-[14px] bottom-[52px] z-30 flex flex-col overflow-hidden rounded-[10px] bg-white shadow-soft">
        <button onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.2).toFixed(1)))} aria-label="Zoom in" className="grid size-[36px] place-items-center text-ink transition hover:bg-page disabled:opacity-40" disabled={zoom >= 1.6}>
          <Plus className="size-[18px]" strokeWidth={2.2} />
        </button>
        <span className="mx-[8px] h-px bg-line" />
        <button onClick={() => setZoom((z) => Math.max(1, +(z - 0.2).toFixed(1)))} aria-label="Zoom out" className="grid size-[36px] place-items-center text-ink transition hover:bg-page disabled:opacity-40" disabled={zoom <= 1}>
          <Minus className="size-[18px]" strokeWidth={2.2} />
        </button>
      </div>

      <div className="absolute right-[14px] bottom-[14px] z-30 flex items-end gap-[6px] text-[10.5px] text-ink/70" aria-hidden="true">
        <span>0</span>
        <span className="mb-[3px] h-[6px] w-[110px] border-x border-b border-ink/50" />
        <span>{Math.round(500 / zoom)} m</span>
      </div>
    </div>
  );
}
