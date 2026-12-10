"use client";

import { Info, Zap } from "lucide-react";
import { useTween } from "../ui/useTween";

export const LENS = [
  { label: "24h", long: "in the last 24 hours", hours: 24 },
  { label: "3 days", long: "in last 3 days", hours: 72 },
  { label: "7 days", long: "in last 7 days", hours: 168 },
  { label: "30 days", long: "in last 30 days", hours: 720 },
] as const;

/**
 * "Freshness Lens": pick how recently a listing must have been re-confirmed.
 * The count tweens, the bars up to the selection light up, and the results list
 * collapses anything older (handled by the parent).
 */
export function FreshnessLens({
  value,
  onChange,
  counts,
}: {
  value: number;
  onChange: (i: number) => void;
  counts: readonly number[];
}) {
  const shown = useTween(counts[value]);
  const max = Math.max(...counts);

  return (
    <section data-reveal="soft" className="lens card flex flex-wrap items-center gap-x-[26px] gap-y-[14px] px-[14px] py-[14px] sm:flex-nowrap sm:px-[22px] sm:py-[18px]" aria-label="Freshness Lens">
      <div className="w-full shrink-0 sm:w-[262px]">
        <div className="flex items-center gap-[8px]">
          <span className="lens-bolt grid size-[30px] place-items-center rounded-[9px] bg-brand-50 text-brand-600">
            <Zap className="size-[17px]" strokeWidth={2.2} />
          </span>
          <h2 className="font-display text-[19px] font-bold text-ink">Freshness Lens</h2>
          <span className="group relative">
            <Info className="size-[15px] text-muted" strokeWidth={2} />
            <span className="pointer-events-none absolute top-[22px] left-1/2 z-30 w-[230px] -translate-x-1/2 rounded-[10px] bg-navy-900 px-[12px] py-[9px] text-[12px] leading-snug font-medium text-white opacity-0 shadow-float transition-opacity duration-200 group-hover:opacity-100">
              Agencies re-confirm every listing with the owner. Tighten the lens to see only homes confirmed available recently.
            </span>
          </span>
        </div>
        <p className="mt-[3px] text-[13px] text-muted">Show listings confirmed within</p>
        <div role="radiogroup" aria-label="Confirmed within" className="lens-seg relative mt-[12px] grid grid-cols-4 rounded-[11px] border border-line bg-page p-[3px]">
          <span
            aria-hidden="true"
            className="lens-thumb absolute top-[3px] bottom-[3px] left-[3px] rounded-[8px]"
            style={{ width: "calc((100% - 6px) / 4)", transform: `translateX(${value * 100}%)` }}
          />
          {LENS.map((o, i) => (
            <button
              key={o.label}
              role="radio"
              aria-checked={value === i}
              onClick={() => onChange(i)}
              className={`relative z-10 h-[34px] rounded-[8px] text-[13px] font-semibold transition-colors duration-300 ${value === i ? "text-white" : "text-ink/80 hover:text-ink"}`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      <span className="hidden h-[86px] w-px shrink-0 bg-line sm:block" />

      <div className="shrink-0 sm:w-[150px]">
        <div className="flex items-baseline gap-[6px]">
          <span className="font-display text-[34px] leading-none font-extrabold tracking-[-0.03em] text-brand-600 tabular-nums">
            {Math.round(shown).toLocaleString("en-US")}
          </span>
          <span className="text-[15px] font-semibold text-ink">active</span>
        </div>
        <p className="mt-[6px] text-[12.5px] leading-snug text-muted">
          listings confirmed
          <br />
          {LENS[value].long}
        </p>
      </div>

      <div className="flex h-[96px] flex-1 items-end justify-end gap-[8px] max-[479px]:hidden md:gap-[14px]" aria-hidden="true">
        {counts.map((c, i) => (
          <button
            key={i}
            tabIndex={-1}
            onClick={() => onChange(i)}
            className="group flex w-[38px] flex-col items-center"
          >
            <span className={`mb-[4px] text-[11.5px] font-bold tabular-nums transition-colors ${i === value ? "text-ink" : "text-muted"}`}>
              {c.toLocaleString("en-US")}
            </span>
            <span className="flex h-[58px] w-full items-end">
              <span
                className={`lens-bar w-full rounded-t-[5px] ${i <= value ? "is-on" : ""} ${i === value ? "is-cur" : ""}`}
                style={{ height: `${Math.max(8, (c / max) * 100)}%`, transitionDelay: `${i * 50}ms` }}
              />
            </span>
            <span className={`mt-[5px] text-[11px] transition-colors ${i === value ? "font-semibold text-ink" : "text-muted"}`}>
              {LENS[i].label.replace(" days", "d")}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
