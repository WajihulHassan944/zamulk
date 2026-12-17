"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Info } from "lucide-react";
import type { CalcId } from "@/lib/calculators";
import { formatPKR } from "@/lib/listings";

/* ---------- shared bits ---------- */

const PRICE_STOPS = [2_500_000, 4_000_000, 5_000_000, 6_000_000, 7_500_000, 9_000_000, 10_000_000, 12_500_000, 15_000_000, 20_000_000, 25_000_000, 30_000_000, 40_000_000, 50_000_000, 60_000_000, 80_000_000, 100_000_000, 120_000_000, 150_000_000, 200_000_000];
const RENT_STOPS = [15_000, 20_000, 25_000, 30_000, 40_000, 50_000, 60_000, 75_000, 100_000, 125_000, 150_000, 200_000, 250_000, 300_000, 400_000, 500_000];

const exact = (n: number) => `PKR ${Math.round(n).toLocaleString("en-PK")}`;
const money = (n: number) => (n >= 100_000 ? formatPKR(n) : exact(n));

function Slider({ id, label, value, display, stops, index, onIndex }: { id: string; label: string; value?: number; display: string; stops: number; index: number; onIndex: (i: number) => void }) {
  const pct = (index / (stops - 1)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-[10px]">
        <label htmlFor={id} className="text-[12.5px] font-medium text-muted">{label}</label>
        <span className="text-[15px] font-semibold text-ink tabular-nums" data-value={value}>{display}</span>
      </div>
      <input
        id={id}
        type="range"
        min={0}
        max={stops - 1}
        step={1}
        value={index}
        onChange={(e) => onIndex(+e.target.value)}
        aria-valuetext={display}
        className="budget-range mt-[12px] w-full"
        style={{ ["--p" as string]: `${pct}%` }}
      />
    </div>
  );
}

function Seg<T extends string | number>({ label, options, value, onChange }: { label: string; options: { v: T; l: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div>
      <div className="text-[12.5px] font-medium text-muted">{label}</div>
      <div role="radiogroup" aria-label={label} className="mt-[8px] flex rounded-[12px] bg-page p-[3px]">
        {options.map((o) => (
          <button
            key={String(o.v)}
            type="button"
            role="radio"
            aria-checked={value === o.v}
            onClick={() => onChange(o.v)}
            className={`h-[34px] flex-1 rounded-[9px] px-[8px] text-[13px] font-medium whitespace-nowrap transition-colors ${value === o.v ? "bg-white text-ink shadow-[0_1px_3px_rgb(14_23_38/0.12)]" : "text-muted hover:text-ink"}`}
          >
            {o.l}
          </button>
        ))}
      </div>
    </div>
  );
}

type Part = { label: string; value: number; color: string };

function Breakdown({ parts }: { parts: Part[] }) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  return (
    <div className="mt-[18px]">
      <div className="flex h-[10px] gap-[3px] overflow-hidden rounded-full">
        {parts.map((p) => (
          <span key={p.label} className="h-full rounded-full transition-[flex-grow] duration-500" style={{ flexGrow: Math.max(p.value / total, 0.015), background: p.color }} />
        ))}
      </div>
      <ul className="mt-[14px] space-y-[8px]">
        {parts.map((p) => (
          <li key={p.label} className="flex items-center justify-between gap-[10px] text-[13px]">
            <span className="flex items-center gap-[8px] text-muted">
              <span aria-hidden className="size-[8px] rounded-full" style={{ background: p.color }} />
              {p.label}
            </span>
            <span className="font-medium text-ink tabular-nums">{money(p.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Result({ label, value, note, children, cta }: { label: string; value: string; note?: React.ReactNode; children?: React.ReactNode; cta: { href: string; label: string } }) {
  return (
    <div className="flex h-full flex-col" aria-live="polite">
      <div className="text-[12.5px] font-medium text-muted">{label}</div>
      <div className="font-display mt-[4px] text-[28px] leading-none font-bold tracking-[-0.02em] text-ink tabular-nums lg:text-[32px]">{value}</div>
      {note && <div className="mt-[8px] text-[13px] leading-snug text-muted">{note}</div>}
      {children}
      <div className="flex-1" />
      <Link href={cta.href} className="mt-[18px] inline-flex items-center gap-[6px] self-start text-[13.5px] font-semibold text-brand-600 hover:underline">
        {cta.label} <ArrowRight className="size-[16px]" strokeWidth={2.4} />
      </Link>
    </div>
  );
}

/* ---------- 1 · true cost of buying ---------- */

/** Budget 2026-27: filers and overseas Pakistanis pay a flat rate; non-filers pay by slab. */
function advanceTax(price: number, filer: boolean) {
  if (filer) return price * 0.0125;
  if (price <= 50_000_000) return price * 0.105;
  if (price <= 100_000_000) return price * 0.145;
  return price * 0.185;
}

function BuyingCost() {
  const [i, setI] = useState(8);
  const [filer, setFiler] = useState(true);
  const [agent, setAgent] = useState(true);
  const price = PRICE_STOPS[i];
  const parts: Part[] = [
    { label: "Advance tax (236K)", value: advanceTax(price, filer), color: "#1875e5" },
    { label: "Stamp duty", value: price * 0.01, color: "#8cc1f7" },
    { label: "Registration & TMA fee", value: price * 0.01, color: "#f5b54a" },
    ...(agent ? [{ label: "Agent commission", value: price * 0.01, color: "#2fb67c" }] : []),
  ];
  const extra = parts.reduce((s, p) => s + p.value, 0);
  const saving = filer ? 0 : advanceTax(price, false) - advanceTax(price, true);
  return (
    <Panel
      inputs={
        <>
          <Slider id="calc-buy-price" label="Property price" display={formatPKR(price)} stops={PRICE_STOPS.length} index={i} onIndex={setI} />
          <Seg label="Your tax status" value={filer ? "f" : "n"} onChange={(v) => setFiler(v === "f")} options={[{ v: "f", l: "Filer / overseas" }, { v: "n", l: "Non-filer" }]} />
          <Seg label="Buying through an agent?" value={agent ? "y" : "n"} onChange={(v) => setAgent(v === "y")} options={[{ v: "y", l: "Yes, 1%" }, { v: "n", l: "No" }]} />
        </>
      }
      result={
        <Result
          label="Total you’ll pay"
          value={formatPKR(price + extra)}
          note={
            <>
              That is <b className="font-semibold text-ink">{formatPKR(extra)}</b> on top of the price ({((extra / price) * 100).toFixed(1)}%).
              {saving > 0 && (
                <span className="mt-[8px] flex items-start gap-[6px] rounded-[10px] bg-[#E9F8F1] px-[10px] py-[7px] text-[12.5px] text-verified-dark">
                  Becoming a filer would save you {formatPKR(saving)}.
                </span>
              )}
            </>
          }
          cta={{ href: "/properties/buy", label: "Find homes in this budget" }}
        >
          <Breakdown parts={parts} />
        </Result>
      }
    />
  );
}

/* ---------- 2 · construction cost ---------- */

const FINISH = {
  grey: { l: "Grey structure", rate: 3_600, months: [5, 7] },
  std: { l: "Standard", rate: 6_800, months: [8, 11] },
  lux: { l: "Premium", rate: 9_200, months: [10, 14] },
} as const;

function ConstructionCost() {
  const [marla, setMarla] = useState(10);
  const [floors, setFloors] = useState<1 | 2>(2);
  const [finish, setFinish] = useState<keyof typeof FINISH>("std");
  const f = FINISH[finish];
  const covered = Math.round(marla * 225 * (floors === 2 ? 1.6 : 0.85));
  const total = covered * f.rate;
  const parts: Part[] =
    finish === "grey"
      ? [
          { label: "Foundation & frame", value: total * 0.55, color: "#d98a1c" },
          { label: "Brickwork & roof", value: total * 0.3, color: "#f5c37a" },
          { label: "Rough plumbing & wiring", value: total * 0.15, color: "#8cc1f7" },
        ]
      : [
          { label: "Grey structure", value: covered * FINISH.grey.rate, color: "#d98a1c" },
          { label: "Finishing (tiles, wood, paint)", value: total * 0.72 - covered * FINISH.grey.rate, color: "#f5c37a" },
          { label: "Kitchen, baths & fittings", value: total * 0.28, color: "#8cc1f7" },
        ];
  return (
    <Panel
      inputs={
        <>
          <Seg label="Plot size" value={marla} onChange={setMarla} options={[{ v: 5, l: "5 Marla" }, { v: 7, l: "7 Marla" }, { v: 10, l: "10 Marla" }, { v: 20, l: "1 Kanal" }]} />
          <Seg label="Storeys" value={floors} onChange={setFloors} options={[{ v: 1, l: "Single" }, { v: 2, l: "Double" }]} />
          <Seg label="Finish" value={finish} onChange={setFinish} options={(Object.keys(FINISH) as (keyof typeof FINISH)[]).map((k) => ({ v: k, l: FINISH[k].l }))} />
        </>
      }
      result={
        <Result
          label="Estimated cost to build"
          value={formatPKR(total)}
          note={`About ${covered.toLocaleString("en-PK")} sq ft covered at PKR ${f.rate.toLocaleString("en-PK")}/sq ft. Takes ${f.months[0]} to ${f.months[1]} months.`}
          cta={{ href: "/properties/buy", label: "Find a plot to build on" }}
        >
          <Breakdown parts={parts} />
        </Result>
      }
    />
  );
}

/* ---------- 3 · rental yield ---------- */

function Gauge({ value }: { value: number }) {
  const max = 10;
  const t = Math.min(value / max, 1);
  const a = Math.PI * (1 - t);
  const x = 60 + 48 * Math.cos(a);
  const y = 60 - 48 * Math.sin(a);
  return (
    <svg viewBox="0 0 120 68" className="w-[150px]" aria-hidden>
      <path d="M12 60a48 48 0 0 1 96 0" fill="none" stroke="#e3eaf3" strokeWidth="9" strokeLinecap="round" />
      <path d="M12 60a48 48 0 0 1 96 0" fill="none" stroke="#2fb67c" strokeWidth="9" strokeLinecap="round" pathLength={100} strokeDasharray={`${t * 100} 100`} className="transition-[stroke-dasharray] duration-500" />
      <circle cx={x} cy={y} r="6.5" fill="#fff" stroke="#1f9a62" strokeWidth="3" className="transition-all duration-500" />
    </svg>
  );
}

function RentalYield() {
  const [pi, setPi] = useState(7);
  const [ri, setRi] = useState(5);
  const price = PRICE_STOPS[pi];
  const rent = RENT_STOPS[ri];
  const gross = ((rent * 12) / price) * 100;
  const netYear = rent * 11 - price * 0.005; // a month empty, upkeep of 0.5% of price
  const net = (netYear / price) * 100;
  const years = netYear > 0 ? price / netYear : Infinity;
  return (
    <Panel
      inputs={
        <>
          <Slider id="calc-yield-price" label="Property price" display={formatPKR(price)} stops={PRICE_STOPS.length} index={pi} onIndex={setPi} />
          <Slider id="calc-yield-rent" label="Monthly rent" display={exact(rent)} stops={RENT_STOPS.length} index={ri} onIndex={setRi} />
          <p className="flex items-start gap-[8px] text-[12.5px] leading-snug text-muted">
            <Info className="mt-[1px] size-[15px] shrink-0" />
            Net yield allows for one empty month a year and upkeep of 0.5% of the price.
          </p>
        </>
      }
      result={
        <Result
          label="Rental yield"
          value={`${gross.toFixed(1)}% a year`}
          note={
            <>
              <b className="font-semibold text-ink">{net.toFixed(1)}%</b> after costs. Rent pays back the price in{" "}
              <b className="font-semibold text-ink">{Number.isFinite(years) ? `${Math.round(years)} years` : "never"}</b>.
            </>
          }
          cta={{ href: "/properties/rent", label: "Compare rents nearby" }}
        >
          <div className="mt-[16px] flex items-end gap-[14px]">
            <Gauge value={gross} />
            <div className="pb-[4px] text-[12.5px] leading-snug text-muted">
              <div>{exact(rent * 12)} rent a year</div>
              <div className="mt-[2px]">0% to 10% scale</div>
            </div>
          </div>
        </Result>
      }
    />
  );
}

/* ---------- 4 · home finance ---------- */

function HomeFinance() {
  const [pi, setPi] = useState(9);
  const [down, setDown] = useState(30);
  const [years, setYears] = useState(15);
  const [rate, setRate] = useState(13);
  const price = PRICE_STOPS[pi];
  const loan = price * (1 - down / 100);
  const r = rate / 100 / 12;
  const n = years * 12;
  const emi = (loan * r * (1 + r) ** n) / ((1 + r) ** n - 1);
  const interest = emi * n - loan;
  const DOWN = [15, 20, 25, 30, 40, 50, 60];
  const RATES = [9, 10, 11, 12, 13, 14, 15, 16, 18, 20];
  return (
    <Panel
      inputs={
        <>
          <Slider id="calc-fin-price" label="Property price" display={formatPKR(price)} stops={PRICE_STOPS.length} index={pi} onIndex={setPi} />
          <Slider id="calc-fin-down" label="Down payment" display={`${down}% · ${formatPKR(price * (down / 100))}`} stops={DOWN.length} index={DOWN.indexOf(down)} onIndex={(i) => setDown(DOWN[i])} />
          <Seg label="Loan term" value={years} onChange={setYears} options={[5, 10, 15, 20].map((y) => ({ v: y, l: `${y} yrs` }))} />
          <Slider id="calc-fin-rate" label="Bank rate (KIBOR + margin)" display={`${rate}%`} stops={RATES.length} index={RATES.indexOf(rate)} onIndex={(i) => setRate(RATES[i])} />
        </>
      }
      result={
        <Result
          label="Monthly instalment"
          value={exact(emi)}
          note={
            <>
              Banks usually want this under 40% of income, so about <b className="font-semibold text-ink">{exact(emi / 0.4)}</b> a month.
            </>
          }
          cta={{ href: "/projects/plan-your-investment", label: "Plan instalments on a project" }}
        >
          <Breakdown
            parts={[
              { label: "Loan amount", value: loan, color: "#7357e8" },
              { label: `Interest over ${years} years`, value: interest, color: "#d3cbff" },
            ]}
          />
        </Result>
      }
    />
  );
}

/* ---------- layout ---------- */

function Panel({ inputs, result }: { inputs: React.ReactNode; result: React.ReactNode }) {
  return (
    <div className="grid lg:grid-cols-[1fr_1fr]">
      <div className="space-y-[20px] p-[18px] lg:p-[26px]">{inputs}</div>
      <div className="border-t border-line p-[18px] lg:border-t-0 lg:border-l lg:p-[26px]">{result}</div>
    </div>
  );
}

const CALCS: Record<CalcId, () => React.ReactElement> = { cost: BuyingCost, build: ConstructionCost, yield: RentalYield, finance: HomeFinance };

/** One calculator, inputs on the left and the answer on the right. Page details live in lib/calculators.ts. */
export function Calculator({ id }: { id: CalcId }) {
  const El = CALCS[id];
  return <El />;
}
