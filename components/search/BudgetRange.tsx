"use client";

import { Wallet, ChevronUp } from "lucide-react";
import { useState } from "react";
import { Dropdown } from "../ui/Dropdown";
import { formatPKR } from "@/lib/listings";

// A plausible bell-shaped price distribution for the histogram behind the slider.
const HIST = [6, 9, 14, 22, 30, 41, 55, 62, 70, 64, 76, 58, 49, 44, 36, 31, 26, 20, 16, 12, 9, 7, 5, 4];

/** Dual-thumb budget slider sitting on a live price histogram. Values are indexes into `steps`. */
export function BudgetRange({
  steps,
  value,
  onChange,
}: {
  steps: readonly number[];
  value: [number, number];
  onChange: (v: [number, number]) => void;
}) {
  const [open, setOpen] = useState(true);
  const last = steps.length - 1;
  const [lo, hi] = value;
  const pct = (i: number) => (i / last) * 100;
  const options = steps.map((s, i) => ({ value: String(i), label: formatPKR(s).replace("PKR ", "") }));

  return (
    <section data-reveal="soft" className="card px-[14px] py-[14px] sm:px-[22px] sm:py-[16px]" aria-label="Budget range">
      <div className="flex flex-col gap-[12px] sm:flex-row sm:items-center sm:gap-[26px]">
        <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-[196px] shrink-0 items-center gap-[10px] text-left whitespace-nowrap">
          <Wallet className="size-[20px] text-brand-600" strokeWidth={2} />
          <span className="text-[14.5px] font-bold text-ink">Budget range (PKR)</span>
          <ChevronUp className={`size-[16px] text-ink transition-transform duration-300 ${open ? "" : "rotate-180"}`} strokeWidth={2.4} />
        </button>

        <div className={`budget-wrap grid flex-1 transition-[grid-template-rows,opacity] duration-500 ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-60"}`}>
          <div className="min-h-0 overflow-hidden">
            <div className="flex flex-wrap items-end gap-[12px] sm:flex-nowrap sm:gap-[22px]">
              <div className="relative w-full shrink-0 pt-[2px] sm:w-[200px]">
                <div className="flex h-[40px] items-end gap-[2px]" aria-hidden="true">
                  {HIST.map((h, i) => {
                    const at = (i / (HIST.length - 1)) * last;
                    const on = at >= lo - 0.2 && at <= hi + 0.2;
                    return (
                      <span
                        key={i}
                        className={`flex-1 rounded-t-[2px] transition-colors duration-300 ${on ? "bg-brand-400/80" : "bg-[#dfe8f4]"}`}
                        style={{ height: `${(h / 76) * 100}%` }}
                      />
                    );
                  })}
                </div>
                <div className="dual-range relative h-[22px]">
                  <span className="absolute top-1/2 right-0 left-0 h-[3px] -translate-y-1/2 rounded-full bg-[#dfe8f4]" />
                  <span
                    className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-brand-600"
                    style={{ left: `${pct(lo)}%`, right: `${100 - pct(hi)}%` }}
                  />
                  <input
                    type="range"
                    min={0}
                    max={last}
                    value={lo}
                    aria-label="Minimum budget"
                    aria-valuetext={formatPKR(steps[lo])}
                    onChange={(e) => onChange([Math.min(+e.target.value, hi - 1), hi])}
                  />
                  <input
                    type="range"
                    min={0}
                    max={last}
                    value={hi}
                    aria-label="Maximum budget"
                    aria-valuetext={formatPKR(steps[hi])}
                    onChange={(e) => onChange([lo, Math.max(+e.target.value, lo + 1)])}
                  />
                </div>
              </div>
              <label className="block min-w-0 flex-1 sm:w-[112px] sm:flex-none">
                <span className="mb-[4px] block text-[12px] text-muted">Min</span>
                <Dropdown value={String(lo)} options={options.slice(0, last)} onChange={(v) => onChange([+v, Math.max(hi, +v + 1)])} />
              </label>
              <label className="block min-w-0 flex-1 sm:w-[112px] sm:flex-none">
                <span className="mb-[4px] block text-[12px] text-muted">Max</span>
                <Dropdown value={String(hi)} options={options.slice(1)} onChange={(v) => onChange([Math.min(lo, +v - 1), +v])} align="right" />
              </label>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
