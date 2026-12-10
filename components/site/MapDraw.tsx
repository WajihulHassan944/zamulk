"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BoxSelect, Ruler, Trash2, Undo2 } from "lucide-react";
import { useRef, useState, type PointerEvent as RPE } from "react";

export type MapPin = { id: string; x: number; y: number; title: string; price: string; img: string; href: string; sub?: string };
type Pt = { x: number; y: number };
type Mode = "filter" | "measure";

const SQFT_PER_SQM = 10.7639;

/**
 * A society map you can draw on.
 * - Draw: drag a box to see every available property inside it (pins + list).
 * - Measure: tap corners to outline a plot and read its area in sq ft, marla, kanal and acres.
 * Pins are given in % of the full artwork; when the frame is a different shape the
 * artwork is cropped (object-cover) and pins are re-projected into the visible window.
 */
export function MapDraw({
  img,
  imgAspect = 2 / 3,
  aspect = imgAspect,
  pins = [],
  mode: initial = "filter",
  tools = false,
  metersWide = 1400,
  marlaSqft = 225,
  alt,
  resultsHref,
}: {
  img: string;
  imgAspect?: number;
  aspect?: number;
  pins?: MapPin[];
  mode?: Mode;
  tools?: boolean;
  metersWide?: number;
  marlaSqft?: number;
  alt: string;
  resultsHref?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>(initial);
  const [rect, setRect] = useState<{ a: Pt; b: Pt } | null>(null);
  const [drag, setDrag] = useState(false);
  const [poly, setPoly] = useState<Pt[]>([]);
  const [closed, setClosed] = useState(false);
  const [hover, setHover] = useState<string | null>(null);

  // visible window of the artwork, in artwork %
  const fy = aspect > imgAspect ? imgAspect / aspect : 1;
  const fx = aspect < imgAspect ? aspect / imgAspect : 1;
  const y0 = ((1 - fy) / 2) * 100;
  const x0 = ((1 - fx) / 2) * 100;
  const proj = (p: Pt) => ({ x: (p.x - x0) / fx, y: (p.y - y0) / fy });
  const view = pins.map((p) => ({ ...p, ...proj(p) })).filter((p) => p.x >= 2 && p.x <= 98 && p.y >= 3 && p.y <= 98);

  const toPct = (e: RPE) => {
    const r = box.current!.getBoundingClientRect();
    return { x: Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)), y: Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100)) };
  };

  const sel = rect && { x1: Math.min(rect.a.x, rect.b.x), x2: Math.max(rect.a.x, rect.b.x), y1: Math.min(rect.a.y, rect.b.y), y2: Math.max(rect.a.y, rect.b.y) };
  const inside = (p: Pt) => !sel || (p.x >= sel.x1 && p.x <= sel.x2 && p.y >= sel.y1 && p.y <= sel.y2);
  const shown = view.filter(inside);

  // shoelace area in view-% units → sq ft, using the artwork's real width and the visible window
  const area = (() => {
    if (poly.length < 3) return 0;
    let s = 0;
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i];
      const q = poly[(i + 1) % poly.length];
      s += p.x * q.y - q.x * p.y;
    }
    const mW = (metersWide * fx) / 100;
    const mH = ((metersWide / imgAspect) * fy) / 100;
    return (Math.abs(s) / 2) * mW * mH * SQFT_PER_SQM;
  })();

  const clear = () => {
    setRect(null);
    setPoly([]);
    setClosed(false);
  };

  const toolbar = tools && (
    <div className="absolute top-[12px] left-[12px] z-20 flex overflow-hidden rounded-[12px] bg-white/95 p-[3px] text-[13px] font-semibold shadow-[0_8px_24px_-10px_rgb(15_42_82/0.5)] backdrop-blur" onPointerDown={(e) => e.stopPropagation()}>
      {(
        [
          ["filter", BoxSelect, "Draw"],
          ["clear", Trash2, "Clear"],
          ["measure", Ruler, "Measure"],
        ] as const
      ).map(([k, I, l]) => (
        <button
          key={k}
          onClick={() => {
            if (k === "clear") return clear();
            clear();
            setMode(k);
          }}
          aria-pressed={k !== "clear" && mode === k}
          className={`flex h-[34px] items-center gap-[6px] rounded-[9px] px-[12px] transition ${k !== "clear" && mode === k ? "bg-brand-600 text-white" : "text-ink hover:bg-page"}`}
        >
          <I className="size-[15px]" /> {l}
        </button>
      ))}
    </div>
  );

  const hint = (
    <span className="pointer-events-none absolute bottom-[12px] left-1/2 z-20 w-max -translate-x-1/2 rounded-full bg-ink/80 px-[12px] py-[5px] text-[12px] font-semibold text-white backdrop-blur">
      {mode === "filter" ? (sel ? `${shown.length} inside your box · drag again to redraw` : "Drag across the map to search an area") : closed ? "Plot outlined" : poly.length >= 3 ? "Tap the first point or “Close shape” to finish" : "Tap each corner of the plot"}
    </span>
  );

  const map = (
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
          const p = toPct(e);
          if (poly.length >= 3 && Math.hypot(p.x - poly[0].x, p.y - poly[0].y) < 3) setClosed(true);
          else setPoly((ps) => [...ps, p]);
        }
      }}
      onPointerMove={(e) => drag && setRect((r) => r && { a: r.a, b: toPct(e) })}
      onPointerUp={() => {
        setDrag(false);
        setRect((r) => (r && Math.abs(r.a.x - r.b.x) < 2 && Math.abs(r.a.y - r.b.y) < 2 ? null : r));
      }}
    >
      <Image src={img} alt={alt} fill sizes="(min-width:1024px) 900px, 92vw" className="pointer-events-none object-cover" draggable={false} />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
        {sel && mode === "filter" && (
          <>
            <path d={`M0 0H100V100H0Z M${sel.x1} ${sel.y1}V${sel.y2}H${sel.x2}V${sel.y1}Z`} fill="rgb(11 31 58 / 0.38)" fillRule="evenodd" />
            <rect x={sel.x1} y={sel.y1} width={sel.x2 - sel.x1} height={sel.y2 - sel.y1} fill="rgb(24 117 229 / 0.1)" stroke="#1875e5" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeDasharray="7 5" />
          </>
        )}
        {poly.length > 0 && <polygon points={poly.map((p) => `${p.x},${p.y}`).join(" ")} fill={closed ? "rgb(24 117 229 / 0.24)" : "rgb(24 117 229 / 0.1)"} stroke="#1875e5" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />}
      </svg>
      {sel &&
        mode === "filter" &&
        [
          [sel.x1, sel.y1],
          [sel.x2, sel.y1],
          [sel.x1, sel.y2],
          [sel.x2, sel.y2],
          [(sel.x1 + sel.x2) / 2, sel.y1],
          [(sel.x1 + sel.x2) / 2, sel.y2],
          [sel.x1, (sel.y1 + sel.y2) / 2],
          [sel.x2, (sel.y1 + sel.y2) / 2],
        ].map(([x, y], i) => <span key={i} className="pointer-events-none absolute size-[10px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-brand-600 bg-white" style={{ left: `${x}%`, top: `${y}%` }} />)}
      {poly.map((p, i) => (
        <span key={i} className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-brand-600 shadow ${i === 0 && poly.length >= 3 && !closed ? "size-[16px] ring-4 ring-brand-300/60" : "size-[12px]"}`} style={{ left: `${p.x}%`, top: `${p.y}%` }} />
      ))}
      {mode === "filter" &&
        view.map((p) => {
          const on = inside(p);
          return (
            <Link
              key={p.id}
              href={p.href}
              onPointerDown={(e) => e.stopPropagation()}
              onMouseEnter={() => setHover(p.id)}
              onMouseLeave={() => setHover(null)}
              className={`absolute z-10 -translate-x-1/2 -translate-y-full rounded-[9px] px-[9px] py-[4px] text-[12px] font-bold whitespace-nowrap shadow-[0_6px_16px_-6px_rgb(15_42_82/0.6)] transition-all duration-300 after:absolute after:top-full after:left-1/2 after:-translate-x-1/2 after:border-x-[5px] after:border-t-[6px] after:border-x-transparent ${on ? "bg-white text-ink after:border-t-white" : "scale-90 bg-white/70 text-muted after:border-t-white/70"} ${hover === p.id ? "z-20 scale-110 !bg-brand-600 !text-white after:!border-t-brand-600" : ""}`}
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
            >
              {p.price}
            </Link>
          );
        })}
      {toolbar}
      {hint}
    </div>
  );

  const results =
    mode === "filter" ? (
      <div className="card flex min-w-0 flex-col p-[14px]">
        <div className="px-[4px] text-[15.5px] font-bold text-ink">
          {sel ? "Properties inside your box" : "Properties on this map"} <span className="text-brand-600">({shown.length})</span>
        </div>
        <div className="mt-[8px] max-h-[460px] divide-y divide-line overflow-y-auto">
          {shown.map((p) => (
            <Link key={p.id} href={p.href} onMouseEnter={() => setHover(p.id)} onMouseLeave={() => setHover(null)} className={`group flex items-center gap-[12px] rounded-[12px] px-[4px] py-[10px] transition ${hover === p.id ? "bg-brand-50" : ""}`}>
              <span className="relative h-[58px] w-[84px] shrink-0 overflow-hidden rounded-[10px]">
                <Image src={p.img} alt="" fill sizes="84px" className="object-cover" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-extrabold text-ink">{p.price}</span>
                <span className="block truncate text-[13px] text-ink">{p.title}</span>
                {p.sub && <span className="block truncate text-[12px] text-muted">{p.sub}</span>}
              </span>
              <span className="grid size-[30px] shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white">
                <ArrowRight className="size-[14px]" />
              </span>
            </Link>
          ))}
          {shown.length === 0 && <p className="py-[16px] text-[13.5px] text-muted">Nothing inside that box yet. Try a bigger area, or post a wanted request and agents will find one for you.</p>}
        </div>
        {resultsHref && (
          <Link href={resultsHref} className="mt-auto flex items-center justify-center gap-[6px] pt-[12px] text-[13.5px] font-semibold text-brand-600 hover:underline">
            View all results <ArrowRight className="size-[14px]" />
          </Link>
        )}
      </div>
    ) : (
      <div className="card flex min-w-0 flex-col p-[16px]">
        <div className="text-[15.5px] font-bold text-ink">Plot area</div>
        <p className="mt-[2px] text-[12.5px] text-muted">Tap each corner on the map, then close the shape.</p>
        <div className="mt-[12px] grid grid-cols-2 gap-[10px]">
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
        <div className="mt-[12px] flex flex-wrap gap-[8px]">
          {poly.length > 0 && !closed && (
            <button onClick={() => setPoly((p) => p.slice(0, -1))} className="flex h-[36px] items-center gap-[6px] rounded-[10px] border border-line px-[12px] text-[13px] font-semibold text-ink hover:border-brand-300">
              <Undo2 className="size-[14px]" /> Undo
            </button>
          )}
          {poly.length >= 3 && !closed && (
            <button onClick={() => setClosed(true)} className="h-[36px] rounded-[10px] bg-brand-600 px-[14px] text-[13px] font-semibold text-white">
              Close shape
            </button>
          )}
        </div>
        <div className="mt-[16px] border-t border-line pt-[14px]">
          <div className="text-[13px] font-bold text-ink">How to measure</div>
          <ol className="mt-[8px] space-y-[7px] text-[12.5px] text-muted">
            {["Tap each corner of the plot on the map.", "Tap the first corner again to close the shape.", "Read the area here, in sq ft, Marla and Kanal."].map((t, i) => {
              const done = i === 0 ? poly.length > 0 : i === 1 ? closed : closed && area > 0;
              return (
                <li key={t} className="flex items-start gap-[9px]">
                  <span className={`grid size-[20px] shrink-0 place-items-center rounded-full text-[11px] font-bold transition ${done ? "bg-verified text-white" : "bg-brand-50 text-brand-700"}`}>{i + 1}</span>
                  <span className={done ? "text-ink" : ""}>{t}</span>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="mt-[14px] rounded-[14px] bg-page p-[12px]">
          <div className="text-[12px] font-semibold text-muted">For scale</div>
          <div className="mt-[6px] grid grid-cols-3 gap-[6px] text-center">
            {[
              ["5 Marla", 5],
              ["10 Marla", 10],
              ["1 Kanal", 20],
            ].map(([l, m]) => (
              <div key={l as string} className="rounded-[10px] bg-white px-[6px] py-[7px]">
                <div className="text-[12.5px] font-bold text-ink">{l as string}</div>
                <div className="text-[11.5px] text-muted tabular-nums">{((m as number) * marlaSqft).toLocaleString("en-PK")} sq ft</div>
              </div>
            ))}
          </div>
        </div>
        <p className="mt-auto pt-[12px] text-[11.5px] text-muted">Estimates from the map’s scale. Confirm dimensions with the society’s records before buying.</p>
      </div>
    );

  if (!tools)
    return (
      <div>
        {map}
        {mode === "measure" && <div className="mt-[14px]">{results}</div>}
      </div>
    );
  return <div className="grid grid-cols-1 gap-[16px] lg:grid-cols-[minmax(0,1fr)_380px]">{map}{results}</div>;
}
