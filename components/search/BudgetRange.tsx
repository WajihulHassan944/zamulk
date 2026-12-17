"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { formatPKR } from "@/lib/listings";

/** Budget filter: one button that opens a min / max slider. Values are indexes into `steps`; the two ends mean "no limit". */
export function BudgetRange({
  steps,
  value,
  onChange,
  rent,
  className = "",
}: {
  steps: readonly number[];
  value: [number, number];
  onChange: (v: [number, number]) => void;
  rent: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const last = steps.length - 1;
  const [lo, hi] = value;
  const pct = (i: number) => (i / last) * 100;
  const short = (i: number) => formatPKR(steps[i], { short: true });
  const any = lo === 0 && hi === last;
  const label = any ? "Any budget" : lo === 0 ? `Up to ${short(hi)}` : hi === last ? `${short(lo)} +` : `${short(lo)} – ${short(hi)}`;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={`Budget: ${label}`}
        className={`flex h-[42px] w-full items-center gap-[9px] rounded-[10px] border bg-white px-[12px] text-left text-[13.5px] text-ink transition ${open ? "border-brand-400 ring-4 ring-brand-400/15" : "border-[#d9e1ec] hover:border-brand-400"}`}
      >
        <span className="min-w-0 flex-1 truncate">{any ? "Budget" : label}</span>
        <ChevronDown className={`size-[16px] shrink-0 text-ink/70 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="pop-in absolute top-[calc(100%+6px)] right-0 z-40 w-[290px] rounded-[14px] border border-line bg-white p-[18px] shadow-float lg:right-auto lg:left-0">
          <div className="flex items-baseline justify-between gap-[10px]">
            <span className="text-[15px] font-semibold text-ink">{label}</span>
            <span className="text-[12.5px] text-muted">{rent ? "PKR a month" : "PKR"}</span>
          </div>
          <div className="dual-range relative mt-[14px] h-[22px]">
            <span className="absolute top-1/2 right-0 left-0 h-[3px] -translate-y-1/2 rounded-full bg-[#dfe8f4]" />
            <span className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-brand-600" style={{ left: `${pct(lo)}%`, right: `${100 - pct(hi)}%` }} />
            <input type="range" min={0} max={last} value={lo} aria-label="Minimum budget" aria-valuetext={lo === 0 ? "No minimum" : formatPKR(steps[lo])} onChange={(e) => onChange([Math.min(+e.target.value, hi - 1), hi])} />
            <input type="range" min={0} max={last} value={hi} aria-label="Maximum budget" aria-valuetext={hi === last ? "No maximum" : formatPKR(steps[hi])} onChange={(e) => onChange([lo, Math.max(+e.target.value, lo + 1)])} />
          </div>
          <div className="mt-[14px] flex items-center justify-between text-[13.5px]">
            <button type="button" onClick={() => onChange([0, last])} disabled={any} className="font-medium text-muted hover:text-ink disabled:opacity-40">
              Clear
            </button>
            <button type="button" onClick={() => setOpen(false)} className="font-semibold text-brand-600 hover:underline">
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
