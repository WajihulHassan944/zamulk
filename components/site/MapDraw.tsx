"use client";

import Image from "next/image";
import Link from "next/link";
import { Eraser, MousePointer2, PenLine, Undo2 } from "lucide-react";
import { useRef, useState, type PointerEvent as RPE } from "react";

export type MapPin = { id: string; x: number; y: number; title: string; price: string; img: string; href: string };
type Pt = { x: number; y: number };

const SQFT_PER_SQM = 10.7639;

/**
 * A society map you can draw on.
 * - "filter": drag a box to see every available property inside it (pins + list).
 * - "measure": tap corners to outline a plot and read its area in sq ft, marla, kanal and acres.
 * Coordinates are kept in % of the artwork so the drawing scales with the layout.
 */
export function MapDraw({ img, aspect = 2 / 3, pins = [], mode = "filter", metersWide = 1400, marlaSqft = 225, alt }: { img: string; aspect?: number; pins?: MapPin[]; mode?: "filter" | "measure"; metersWide?: number; marlaSqft?: number; alt: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [rect, setRect] = useState<{ a: Pt; b: Pt } | null>(null);
  const [drag, setDrag] = useState(false);
  const [poly, setPoly] = useState<Pt[]>([]);
  const [closed, setClosed] = useState(false);
  const [hover, setHover] = useState<string | null>(null);

  const toPct = (e: RPE) => {
    const r = box.current!.getBoundingClientRect();
    return { x: Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)), y: Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100)) };
  };

  const sel = rect && { x1: Math.min(rect.a.x, rect.b.x), x2: Math.max(rect.a.x, rect.b.x), y1: Math.min(rect.a.y, rect.b.y), y2: Math.max(rect.a.y, rect.b.y) };
  const inside = (p: MapPin) => !sel || (p.x >= sel.x1 && p.x <= sel.x2 && p.y >= sel.y1 && p.y <= sel.y2);
  const shown = pins.filter(inside);

  // shoelace area in % units → m² using the map’s real width and aspect ratio
  const area = (() => {
    if (poly.length < 3) return 0;
    let s = 0;
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i];
      const q = poly[(i + 1) % poly.length];
      s += p.x * q.y - q.x * p.y;
    }
    const pctArea = Math.abs(s) / 2; // in %·%
    const mW = metersWide / 100;
    const mH = metersWide / aspect / 100;
    return pctArea * mW * mH * SQFT_PER_SQM; // sq ft
  })();

  return (
    <div className={mode === "filter" ? "grid grid-cols-1 gap-[16px] lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]" : ""}>
      <div>
        <div className="mb-[10px] flex flex-wrap items-center gap-[8px] text-[12.5px] font-semibold">
          <span className="flex items-center gap-[6px] rounded-full bg-brand-50 px-[11px] py-[6px] text-brand-700">
            {mode === "filter" ? <MousePointer2 className="size-[14px]" /> : <PenLine className="size-[14px]" />}
            {mode === "filter" ? "Drag a box to search inside it" : closed ? "Plot outlined" : "Tap the corners of your plot"}
          </span>
          {mode === "measure" && poly.length > 0 && !closed && (
            <button onClick={() => setPoly((p) => p.slice(0, -1))} className="flex items-center gap-[5px] rounded-full border border-line px-[10px] py-[5px] text-ink hover:border-brand-300">
              <Undo2 className="size-[13px]" /> Undo
            </button>
          )}
          {mode === "measure" && poly.length >= 3 && !closed && (
            <button onClick={() => setClosed(true)} className="rounded-full bg-brand-600 px-[12px] py-[6px] text-white">
              Close shape
            </button>
          )}
          {(rect || poly.length > 0) && (
            <button
              onClick={() => {
                setRect(null);
                setPoly([]);
                setClosed(false);
              }}
              className="flex items-center gap-[5px] rounded-full border border-line px-[10px] py-[5px] text-ink hover:border-brand-300"
            >
              <Eraser className="size-[13px]" /> Clear
            </button>
          )}
        </div>
        <div
          ref={box}
          className="relative w-full touch-none overflow-hidden rounded-[18px] border border-line bg-[#eef3f9] select-none"
          style={{ aspectRatio: aspect, cursor: mode === "filter" ? "crosshair" : closed ? "default" : "copy" }}
          onPointerDown={(e) => {
            if (mode === "filter") {
              const p = toPct(e);
              (e.target as Element).setPointerCapture?.(e.pointerId);
              setRect({ a: p, b: p });
              setDrag(true);
            } else if (!closed) {
              setPoly((ps) => [...ps, toPct(e)]);
            }
          }}
          onPointerMove={(e) => drag && setRect((r) => r && { a: r.a, b: toPct(e) })}
          onPointerUp={() => {
            setDrag(false);
            setRect((r) => (r && Math.abs(r.a.x - r.b.x) < 2 && Math.abs(r.a.y - r.b.y) < 2 ? null : r));
          }}
        >
          <Image src={img} alt={alt} fill sizes="(min-width:1024px) 420px, 92vw" className="pointer-events-none object-cover" draggable={false} />
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
            {sel && (
              <>
                <path d={`M0 0H100V100H0Z M${sel.x1} ${sel.y1}V${sel.y2}H${sel.x2}V${sel.y1}Z`} fill="rgb(11 31 58 / 0.35)" fillRule="evenodd" />
                <rect x={sel.x1} y={sel.y1} width={sel.x2 - sel.x1} height={sel.y2 - sel.y1} fill="rgb(24 117 229 / 0.12)" stroke="#1875e5" strokeWidth="0.5" vectorEffect="non-scaling-stroke" strokeDasharray="5 4" />
              </>
            )}
            {poly.length > 0 && (
              <polygon points={poly.map((p) => `${p.x},${p.y}`).join(" ")} fill={closed ? "rgb(24 117 229 / 0.22)" : "rgb(24 117 229 / 0.1)"} stroke="#1875e5" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            )}
          </svg>
          {poly.map((p, i) => (
            <span key={i} className="pointer-events-none absolute size-[12px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-brand-600 shadow" style={{ left: `${p.x}%`, top: `${p.y}%` }} />
          ))}
          {mode === "filter" &&
            pins.map((p) => {
              const on = inside(p);
              return (
                <Link
                  key={p.id}
                  href={p.href}
                  onPointerDown={(e) => e.stopPropagation()}
                  onMouseEnter={() => setHover(p.id)}
                  onMouseLeave={() => setHover(null)}
                  className={`absolute z-10 -translate-x-1/2 -translate-y-full rounded-full px-[8px] py-[3px] text-[11px] font-bold whitespace-nowrap shadow-[0_6px_14px_-6px_rgb(15_42_82/0.6)] transition-all duration-300 ${on ? "bg-brand-600 text-white" : "scale-90 bg-white/80 text-muted"} ${hover === p.id ? "scale-110 bg-ink" : ""}`}
                  style={{ left: `${p.x}%`, top: `${p.y}%` }}
                >
                  {p.price}
                </Link>
              );
            })}
        </div>
      </div>

      {mode === "filter" ? (
        <div className="min-w-0">
          <div className="text-[14px] font-semibold text-ink">
            {shown.length} {shown.length === 1 ? "property" : "properties"} {sel ? "inside your box" : "on this map"}
          </div>
          <div className="mt-[10px] grid grid-cols-1 gap-[10px] sm:grid-cols-2">
            {shown.map((p) => (
              <Link key={p.id} href={p.href} onMouseEnter={() => setHover(p.id)} onMouseLeave={() => setHover(null)} className={`card flex items-center gap-[12px] p-[10px] transition ${hover === p.id ? "ring-2 ring-brand-500" : ""}`}>
                <span className="relative h-[60px] w-[84px] shrink-0 overflow-hidden rounded-[10px]">
                  <Image src={p.img} alt="" fill sizes="84px" className="object-cover" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[14.5px] font-extrabold text-brand-700">{p.price}</span>
                  <span className="block truncate text-[13px] text-ink">{p.title}</span>
                </span>
              </Link>
            ))}
            {shown.length === 0 && <p className="col-span-full rounded-[14px] bg-page p-[16px] text-[13.5px] text-muted">Nothing inside that box yet. Try a bigger area, or post a wanted request and agents will find one for you.</p>}
          </div>
        </div>
      ) : (
        <div className="mt-[14px] grid grid-cols-2 gap-[10px] sm:grid-cols-4">
          {[
            ["Square feet", area],
            [`Marla (${marlaSqft} sq ft)`, area / marlaSqft],
            ["Kanal", area / (marlaSqft * 20)],
            ["Acres", area / 43560],
          ].map(([l, v]) => (
            <div key={l as string} className="rounded-[14px] bg-page p-[12px]">
              <div className="text-[12px] font-semibold text-muted">{l as string}</div>
              <div className="font-display text-[20px] font-extrabold text-ink tabular-nums">{(v as number) ? (v as number).toLocaleString("en-PK", { maximumFractionDigits: (v as number) < 10 ? 2 : 0 }) : "–"}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
