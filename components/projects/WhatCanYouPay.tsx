"use client";

/** Two sliders, the projects they reach, and the chosen project's plan month by month. */
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, type CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { requestContact } from "@/components/LeadGate";
import { pkr, planOf, projects, type Project } from "@/lib/projects";
import { PaymentPlan } from "./PaymentPlan";

const L = 100_000;

type Row = { p: Project; unit: string; down: number; monthly: number; fits: boolean; short: number };

/** Each project at its entry price if that fits, otherwise its cheapest unit that does. */
function reach(cash: number, cap: number): Row[] {
  return projects
    .map((p) => {
      const units = [...p.plans].sort((a, b) => a.price - b.price).map((u) => ({ unit: u.unit, ...planOf(p, u.price) }));
      const u = units.find((x) => x.down <= cash && x.monthly <= cap);
      const pick = u ?? units[0];
      const short = Math.max(0, pick.down / cash - 1) + Math.max(0, pick.monthly / cap - 1);
      return { p, unit: pick.unit, down: pick.down, monthly: pick.monthly, fits: !!u, short };
    })
    .sort((a, b) => Number(b.fits) - Number(a.fits) || (a.fits ? a.monthly - b.monthly : a.short - b.short));
}

export function WhatCanYouPay() {
  const [cash, setCash] = useState(30 * L);
  const [cap, setCap] = useState(4 * L);
  const [sel, setSel] = useState("parkview-city-2");
  const [unit, setUnit] = useState("");

  const rows = useMemo(() => reach(cash, cap), [cash, cap]);
  const fits = rows.filter((r) => r.fits);
  // Keep the visitor's project while it fits; otherwise move to the nearest one that does.
  const row = rows.find((r) => r.p.id === sel && (r.fits || unit)) ?? rows[0];
  const shownUnit = unit && row.p.id === sel ? unit : row.unit;

  const slide = (set: (n: number) => void) => (v: number) => {
    set(v);
    setUnit("");
  };
  const choose = (r: Row) => {
    setSel(r.p.id);
    setUnit(r.unit);
  };

  return (
    <div>
      <div className="grid grid-cols-1 gap-[16px] lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-[24px]">
        <div className="rounded-[18px] border border-line bg-white px-[20px] py-[20px] lg:flex lg:flex-col lg:justify-center lg:px-[26px]">
          <Slider label="Down payment" value={cash} min={10 * L} max={100 * L} step={2.5 * L} onChange={slide(setCash)} />
          <div className="my-[22px] h-px bg-line" />
          <Slider label="Monthly payment" value={cap} min={1 * L} max={10 * L} step={0.25 * L} onChange={slide(setCap)} />
        </div>

        <div className="min-w-0">
          <div className="flex items-baseline justify-between gap-[12px]">
            <h3 className="text-[19px] font-semibold text-ink" aria-live="polite">
              {fits.length === 0 ? "Nothing fits yet" : `${fits.length} ${fits.length === 1 ? "project fits" : "projects fit"}`}
            </h3>
            <Link href="/projects/plan-your-investment" className="flex shrink-0 items-center gap-[5px] text-[13.5px] font-medium text-brand-600 hover:underline">
              {fits.length ? "Plan in more detail" : "Make an offer instead"} <ArrowRight className="size-[15px]" />
            </Link>
          </div>
          <div className="mt-[12px] flex flex-col gap-[10px]">
            {rows.slice(0, Math.max(3, Math.min(fits.length, 4))).map((r) => {
              const on = r.p.id === row.p.id;
              return (
                <button
                  key={r.p.id}
                  type="button"
                  onClick={() => choose(r)}
                  aria-pressed={on}
                  className={`flex w-full flex-wrap items-center gap-x-[16px] gap-y-[10px] rounded-[14px] border p-[9px] text-left transition-colors duration-300 sm:flex-nowrap ${on ? "border-brand-500 bg-[#f2f8ff]" : "border-line bg-white hover:border-brand-400"}`}
                >
                  <span className={`relative h-[68px] w-[104px] shrink-0 overflow-hidden rounded-[9px] bg-page transition-opacity ${r.fits ? "" : "opacity-50"}`}>
                    <Image src={r.p.img} alt="" fill sizes="104px" className="object-cover" />
                  </span>
                  <span className="min-w-0 flex-1 basis-[calc(100%-120px)] sm:basis-0">
                    <span className={`block truncate text-[15px] font-semibold ${r.fits ? "text-ink" : "text-muted"}`}>{r.p.name}</span>
                    <span className="block truncate text-[13px] text-muted">
                      {r.unit}, {r.p.city}
                    </span>
                  </span>
                  <Cost label="Down payment" value={pkr(r.down)} over={r.down > cash} />
                  <Cost label="Monthly" value={pkr(r.monthly)} over={r.monthly > cap} />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-[18px]">
        <PaymentPlan
          p={row.p}
          unit={shownUnit}
          onUnit={(u) => {
            setSel(row.p.id);
            setUnit(u);
          }}
        />
      </div>

      <div className="mt-[18px] flex flex-wrap items-center gap-x-[14px] gap-y-[12px]">
        <span className="relative size-[52px] shrink-0 overflow-hidden rounded-full">
          <Image src="/img/broker-5.jpg" alt="Ayesha Tariq" fill sizes="52px" className="object-cover" />
        </span>
        <div className="min-w-0 flex-1 basis-[200px] sm:flex-none sm:basis-auto">
          <div className="text-[15px] font-semibold text-ink">Ayesha Tariq</div>
          <div className="text-[13px] text-muted">Investment advisor, Zamulk</div>
        </div>
        <button
          type="button"
          onClick={() => requestContact({ id: row.p.id, agency: "Zamulk advisory", title: `${row.p.name}, ${shownUnit}`, via: "whatsapp" })}
          className="flex h-[42px] items-center gap-[8px] rounded-[11px] border border-[#bfe6cd] bg-[#e9f8ef] px-[16px] text-[13.5px] font-medium text-ink transition hover:bg-[#dbf4e5] sm:ml-[8px]"
        >
          <WhatsAppIcon className="size-[18px] text-[#1faa53]" /> Ask Ayesha on WhatsApp
        </button>
        <p className="text-[12.5px] leading-relaxed text-muted lg:ml-auto lg:max-w-[430px] lg:text-right">*Estimates: equal instalments after the down payment. The developer confirms final terms and the date you get your keys.</p>
      </div>
    </div>
  );
}

function Cost({ label, value, over }: { label: string; value: string; over: boolean }) {
  return (
    <span className="flex-1 border-line sm:w-[138px] sm:flex-none sm:border-l sm:pl-[16px]">
      <span className="block text-[12.5px] text-muted">{over ? `${label}, over` : label}</span>
      <span className={`block text-[14.5px] font-semibold whitespace-nowrap tabular-nums ${over ? "text-[#b45309]" : "text-brand-600"}`}>{value}</span>
    </span>
  );
}

function Slider({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (n: number) => void }) {
  return (
    <label className="block">
      <span className="block text-[14px] text-muted">{label}</span>
      <span className="mt-[2px] block text-[21px] leading-tight font-semibold text-brand-600 tabular-nums">{pkr(value)}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} aria-valuetext={pkr(value)} className="budget-range mt-[18px] block w-full" style={{ "--p": `${((value - min) / (max - min)) * 100}%` } as CSSProperties} />
      <span className="mt-[12px] flex justify-between text-[12.5px] text-muted">
        <span>{pkr(min)}</span>
        <span>{pkr(max)}</span>
      </span>
    </label>
  );
}
