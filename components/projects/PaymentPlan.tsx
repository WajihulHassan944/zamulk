"use client";

/** A project's payment plan drawn month by month. Slide along the months to see what you will have paid. */
import { useState } from "react";
import { KeyRound } from "lucide-react";
import { PLAN_START, pkr, planOf, type Project } from "@/lib/projects";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function PaymentPlan({ p, unit, onUnit, title = p.name }: { p: Project; unit: string; onUnit: (unit: string) => void; title?: string }) {
  const price = (p.plans.find((x) => x.unit === unit) ?? p.plans[0]).price;
  const { down, months, monthly } = planOf(p, price);
  /** Number of instalments paid at the point being looked at; 0 = booking day */
  const [paid, setPaid] = useState(0);
  const n = Math.min(paid, months);
  const when = n ? `${MONTHS[(n - 1) % 12]} ${PLAN_START + Math.floor((n - 1) / 12)}` : "";
  const ready = p.keys.year === 0;
  const lastYear = PLAN_START + p.years - 1;

  return (
    <div className="overflow-hidden rounded-[18px] border border-line bg-white">
      <div className="flex flex-wrap items-center justify-between gap-x-[24px] gap-y-[12px] bg-[#E9F8F1] px-[18px] py-[16px] sm:px-[26px]">
        <div className="min-w-0">
          <div className="text-[12.5px] text-[#3f6152]">Payment plan</div>
          <div className="text-[19px] leading-tight font-semibold text-ink">{title}</div>
        </div>
        {p.plans.length > 1 && (
          <div className="flex flex-wrap gap-[6px]" role="group" aria-label="Unit">
            {p.plans.map((x) => (
              <button key={x.unit} type="button" onClick={() => onUnit(x.unit)} aria-pressed={x.unit === unit} className={`h-[34px] rounded-full px-[13px] text-[13px] transition-colors ${x.unit === unit ? "bg-white font-medium text-brand-600 shadow-soft" : "text-[#3f6152] hover:bg-white/60"}`}>
                {x.unit}
              </button>
            ))}
          </div>
        )}
        <div className="sm:text-right">
          <div className="text-[12.5px] text-[#3f6152]">Total</div>
          <div className="text-[20px] leading-tight font-semibold text-brand-600 tabular-nums">{pkr(price)}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-[20px] p-[18px] sm:p-[26px] lg:grid-cols-[210px_minmax(0,1fr)_150px] lg:gap-[28px]">
        <div className="rounded-[12px] bg-[#FFF6EA] px-[16px] py-[14px]">
          <div className="text-[13px] text-[#6d5a3c]">Booking today</div>
          <div className="mt-[3px] text-[19px] leading-tight font-semibold text-ink tabular-nums">{pkr(down)}</div>
          <div className="mt-[10px] h-[6px] overflow-hidden rounded-full bg-[#f5e3c6]">
            <span className="block h-full rounded-full bg-[#e2a13c] transition-[width] duration-500" style={{ width: `${p.downPct}%` }} />
          </div>
          <div className="mt-[6px] text-[12.5px] text-[#6d5a3c]">{p.downPct}% of the price</div>
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-x-[16px] gap-y-[2px]">
            <div>
              <span className="text-[19px] font-semibold text-brand-600 tabular-nums">{pkr(monthly)}</span>
              <span className="text-[13.5px] text-muted"> a month for {months} months</span>
            </div>
            <div className="text-[13px] text-muted" aria-live="polite">
              {n ? (
                <>
                  By {when} you’ve paid <b className="font-semibold text-ink tabular-nums">{pkr(down + monthly * n)}</b>
                </>
              ) : (
                "Slide along the months"
              )}
            </div>
          </div>
          <div className="relative mt-[12px]">
            <div className="flex h-[30px] gap-[2px] sm:gap-[4px]" aria-hidden>
              {Array.from({ length: months }, (_, i) => (
                <span key={i} className={`flex-1 rounded-[3px] transition-colors duration-200 ${i < n ? "bg-brand-600" : "bg-[#cfe3fb]"} ${i % 12 === 0 && i ? "ml-[4px] sm:ml-[6px]" : ""}`} />
              ))}
            </div>
            <input
              type="range"
              min={0}
              max={months}
              value={n}
              onChange={(e) => setPaid(+e.target.value)}
              aria-label="Months paid"
              aria-valuetext={n ? `${when}, ${pkr(down + monthly * n)} paid` : "Booking day"}
              className="plan-scrub absolute inset-x-0 -top-[4px] h-[38px] w-full cursor-pointer"
            />
          </div>
          <div className="mt-[8px] flex text-center text-[12.5px] text-muted">
            {Array.from({ length: p.years }, (_, i) => (
              <span key={i} className={`flex-1 ${i ? "border-l border-dashed border-[#cdd8e6]" : ""}`}>
                {PLAN_START + i}
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-[12px] lg:flex-col lg:items-start lg:justify-center lg:gap-[6px] lg:border-l lg:border-dashed lg:border-[#cdd8e6] lg:pl-[24px]">
          <KeyRound className="size-[26px] text-brand-600" strokeWidth={1.5} />
          <div>
            <div className="text-[13px] text-muted">Keys</div>
            <div className="text-[15.5px] font-semibold text-ink">{ready ? "Ready now" : `${p.keys.label}*`}</div>
          </div>
        </div>
      </div>
      {p.keys.year < lastYear && (
        <p className="border-t border-line px-[18px] py-[11px] text-[13px] text-muted sm:px-[26px]">
          {ready ? "This one is finished" : `Keys are planned for ${p.keys.label}`}, and the instalments run until Dec {lastYear}. Ask if you can move in before the last one.
        </p>
      )}
    </div>
  );
}
