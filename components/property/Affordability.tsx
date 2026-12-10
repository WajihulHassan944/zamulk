"use client";

import { Calculator } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { useTween } from "../ui/useTween";
import { RATE, fmtLakh, monthly } from "@/lib/finance";

/** Live instalment estimate: two sliders, the figure tweens as they move. */
export function Affordability({ price }: { price: number }) {
  const [down, setDown] = useState(30);
  const [years, setYears] = useState(20);
  const value = useTween(monthly(price, down, years), 380);

  return (
    <section id="afford" data-reveal="soft" className="card flex scroll-mt-[110px] flex-col gap-[18px] px-[16px] py-[16px] md:flex-row md:items-center md:gap-[26px] md:px-[22px] md:py-[18px]" aria-label="Affordability">
      <div className="flex shrink-0 gap-[12px] md:w-[210px]">
        <span className="grid size-[40px] shrink-0 place-items-center rounded-[11px] bg-brand-50 text-brand-600">
          <Calculator className="size-[20px]" />
        </span>
        <div>
          <div className="text-[16px] font-bold text-ink">Affordability</div>
          <div className="text-[12.5px] leading-snug text-muted">Estimate your monthly instalment based on your plan.</div>
        </div>
      </div>
      <Slider label="Down payment" value={down} min={10} max={60} step={5} unit="%" onChange={setDown} />
      <Slider label="Tenure" value={years} min={5} max={25} step={1} unit=" years" onChange={setYears} />
      <div className="shrink-0 rounded-[12px] md:w-[190px] bg-[linear-gradient(135deg,#f1f8ff,#e6f1fe)] px-[16px] py-[12px]">
        <div className="text-[12px] text-muted">Estimated monthly</div>
        <div className="font-display text-[22px] leading-tight font-extrabold text-ink tabular-nums">{fmtLakh(value)}</div>
        <div className="text-[11px] text-muted">at {Math.round(RATE * 100)}% p.a., indicative</div>
      </div>
    </section>
  );
}

function Slider({ label, value, min, max, step, unit, onChange }: { label: string; value: number; min: number; max: number; step: number; unit: string; onChange: (v: number) => void }) {
  return (
    <label className="block w-full flex-1">
      <span className="flex justify-between text-[12.5px]">
        <span className="font-semibold text-ink">{label}</span>
        <span className="font-semibold text-brand-700 tabular-nums">
          {value}
          {unit}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
        className="range-blue mt-[10px] w-full"
        style={{ "--p": `${((value - min) / (max - min)) * 100}%` } as CSSProperties}
      />
    </label>
  );
}
