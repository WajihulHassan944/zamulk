"use client";

import Link from "next/link";
import { LayoutGrid, List, MapPin } from "lucide-react";
import { useMemo, useRef, useState, type PointerEvent as RPE } from "react";
import { ListingCard } from "./ListingCard";
import { Dropdown } from "../ui/Dropdown";
import { formatPKR, type Listing } from "@/lib/listings";

const SORTS = [
  { value: "recent", label: "Most recent" },
  { value: "low", label: "Price: low to high" },
  { value: "high", label: "Price: high to low" },
  { value: "fresh", label: "Recently re-confirmed" },
] as const;
type Sort = (typeof SORTS)[number]["value"];
const BINS = 28;

/**
 * Results for a city landing page. Signature moment: a price-band histogram in the
 * toolbar; drag either handle and the grid re-filters live.
 */
export function CityResults({ items, label, rent }: { items: Listing[]; label: string; rent?: boolean }) {
  const prices = items.map((l) => l.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const span = Math.max(1, max - min);
  const [band, setBand] = useState<[number, number]>([0, 1]);
  const [sort, setSort] = useState<Sort>("recent");
  const [view, setView] = useState<"grid" | "list">("grid");
  const track = useRef<HTMLDivElement>(null);
  const dragging = useRef<0 | 1 | null>(null);

  // histogram of a smoothed distribution: real listings plus a soft market curve so the strip reads well
  const bins = useMemo(() => {
    const b = Array.from({ length: BINS }, (_, i) => 0.18 + 0.5 * Math.exp(-(((i - BINS * 0.42) / (BINS * 0.22)) ** 2)));
    prices.forEach((p) => {
      const i = Math.min(BINS - 1, Math.floor(((p - min) / span) * BINS));
      b[i] += 0.55;
    });
    const top = Math.max(...b);
    return b.map((v) => v / top);
  }, [prices, min, span]);

  const lo = min + band[0] * span;
  const hi = min + band[1] * span;
  const shown = items
    .filter((l) => l.price >= lo - 1 && l.price <= hi + 1)
    .sort((a, b) => (sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : sort === "fresh" ? a.confirmedHours - b.confirmedHours : 0));

  const pick = (e: RPE) => {
    const r = track.current!.getBoundingClientRect();
    return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
  };
  const short = (n: number) => formatPKR(n, { short: true }).replace(/^PKR /, "");

  return (
    <div>
      <div className="card flex flex-wrap items-center gap-x-[18px] gap-y-[12px] p-[12px] sm:p-[14px]">
        <div className="flex items-center gap-[8px] text-[13.5px] text-muted">
          Sort by
          <Dropdown value={sort} onChange={setSort} options={SORTS} className="w-[190px]" />
        </div>
        <div className="text-[14px] font-bold text-ink">
          {shown.length} {label}
        </div>

        {/* price band */}
        <div className="order-last w-full min-w-[240px] flex-1 lg:order-none lg:w-auto">
          <div
            ref={track}
            className="relative h-[46px] touch-none select-none"
            onPointerDown={(e) => {
              const p = pick(e);
              dragging.current = Math.abs(p - band[0]) < Math.abs(p - band[1]) ? 0 : 1;
              e.currentTarget.setPointerCapture(e.pointerId);
              setBand((b) => (dragging.current === 0 ? [Math.min(p, b[1] - 0.04), b[1]] : [b[0], Math.max(p, b[0] + 0.04)]));
            }}
            onPointerMove={(e) => {
              if (dragging.current == null) return;
              const p = pick(e);
              setBand((b) => (dragging.current === 0 ? [Math.min(p, b[1] - 0.04), b[1]] : [b[0], Math.max(p, b[0] + 0.04)]));
            }}
            onPointerUp={() => (dragging.current = null)}
          >
            <div className="absolute inset-x-0 bottom-[14px] flex h-[26px] items-end gap-[2px]">
              {bins.map((v, i) => {
                const x = (i + 0.5) / BINS;
                const on = x >= band[0] && x <= band[1];
                return <span key={i} className={`flex-1 rounded-t-[2px] transition-colors duration-200 ${on ? "bg-brand-400/70" : "bg-brand-100"}`} style={{ height: `${Math.max(10, v * 100)}%` }} />;
              })}
            </div>
            <div className="absolute inset-x-0 bottom-[12px] h-[3px] rounded-full bg-brand-100" />
            <div className="absolute bottom-[12px] h-[3px] rounded-full bg-brand-600" style={{ left: `${band[0] * 100}%`, right: `${(1 - band[1]) * 100}%` }} />
            {[0, 1].map((k) => (
              <span key={k} role="slider" aria-label={k ? "Maximum price" : "Minimum price"} aria-valuenow={Math.round(k ? hi : lo)} aria-valuemin={min} aria-valuemax={max} tabIndex={0} onKeyDown={(e) => {
                const d = e.key === "ArrowRight" ? 0.03 : e.key === "ArrowLeft" ? -0.03 : 0;
                if (d) setBand((b) => (k ? [b[0], Math.min(1, Math.max(b[0] + 0.04, b[1] + d))] : [Math.max(0, Math.min(b[1] - 0.04, b[0] + d)), b[1]]));
              }} className="absolute bottom-[4px] size-[19px] -translate-x-1/2 cursor-grab rounded-full border-[3px] border-white bg-brand-600 shadow-[0_3px_10px_-2px_rgb(24_117_229/0.6)] outline-none focus-visible:ring-4 focus-visible:ring-brand-200 active:cursor-grabbing" style={{ left: `${band[k] * 100}%` }} />
            ))}
            <span className="pointer-events-none absolute -top-[12px] -translate-x-1/2 rounded-[7px] bg-ink px-[8px] py-[3px] text-[11.5px] font-bold whitespace-nowrap text-white tabular-nums" style={{ left: `${((band[0] + band[1]) / 2) * 100}%` }}>
              PKR {short(lo)} – {short(hi)}
              {rent ? " /mo" : ""}
            </span>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-[4px] rounded-[11px] border border-line p-[3px]">
          {(
            [
              ["grid", LayoutGrid, "Grid view"],
              ["list", List, "List view"],
            ] as const
          ).map(([v, I, l]) => (
            <button key={v} onClick={() => setView(v)} aria-label={l} aria-pressed={view === v} className={`grid size-[34px] place-items-center rounded-[8px] transition ${view === v ? "bg-brand-600 text-white" : "text-ink hover:bg-page"}`}>
              <I className="size-[16px]" />
            </button>
          ))}
          <Link href="/search-on-maps" aria-label="Map view" className="grid size-[34px] place-items-center rounded-[8px] text-ink transition hover:bg-page">
            <MapPin className="size-[16px]" />
          </Link>
        </div>
      </div>

      <div className={`mt-[16px] grid gap-[14px] ${view === "grid" ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3" : "grid-cols-1"}`}>
        {shown.map((l, i) => (
          <div key={l.id} className="pop-in" style={{ animationDelay: `${Math.min(i, 6) * 40}ms` }}>
            <ListingCard l={l} priority={i < 3} row={view === "list"} />
          </div>
        ))}
      </div>
      {shown.length === 0 && <p className="mt-[16px] rounded-[14px] bg-page p-[18px] text-center text-[14px] text-muted">Nothing in that price band yet. Widen the range to see more.</p>}
    </div>
  );
}
