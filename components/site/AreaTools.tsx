"use client";

import { Info } from "lucide-react";
import { useState } from "react";
import { Dropdown } from "../ui/Dropdown";

type Std = 225 | 272.25;
const units = (marla: Std) =>
  [
    { value: "sqft", label: "Square feet", f: 1 },
    { value: "sqyd", label: "Square yards", f: 9 },
    { value: "sqm", label: "Square metres", f: 10.7639 },
    { value: "marla", label: "Marla", f: marla },
    { value: "kanal", label: "Kanal", f: marla * 20 },
    { value: "acre", label: "Acre", f: 43560 },
    { value: "hectare", label: "Hectare", f: 107639 },
  ] as const;

const fmt = (n: number) => (!isFinite(n) || n === 0 ? "0" : n >= 100 ? n.toLocaleString("en-PK", { maximumFractionDigits: 0 }) : n.toLocaleString("en-PK", { maximumFractionDigits: n < 1 ? 4 : 2 }));

const PRESETS: [string, number, number][] = [
  ["5 Marla", 25, 45],
  ["10 Marla", 35, 65],
  ["1 Kanal", 50, 90],
];

function Head({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-display flex items-center gap-[12px] text-[19px] font-extrabold text-ink">
      <span className="h-[3px] w-[22px] rounded-full bg-brand-500" /> {children}
    </h2>
  );
}

export function AreaTools() {
  const [std, setStd] = useState<Std>(225);
  const [val, setVal] = useState("10");
  const [unit, setUnit] = useState<string>("marla");
  const [L, setL] = useState("35");
  const [W, setW] = useState("65");
  const U = units(std);
  const sqft = (parseFloat(val) || 0) * (U.find((u) => u.value === unit)?.f ?? 1);
  const l = parseFloat(L) || 0;
  const w = parseFloat(W) || 0;
  const dim = l * w;
  const long = Math.max(l, w, 1);
  const pw = (w / long) * 100;
  const ph = (l / long) * 100;
  const preset = PRESETS.find(([, a, b]) => a === l && b === w)?.[0];

  return (
    <div className="grid grid-cols-1 gap-[16px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <section className="card p-[18px] sm:p-[22px]">
        <Head>Convert units</Head>
        <div className="mt-[14px] flex h-[54px] items-center rounded-[14px] border border-line bg-white focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-100">
          <input inputMode="decimal" value={val} onChange={(e) => setVal(e.target.value.replace(/[^\d.]/g, ""))} aria-label="Area" className="h-full min-w-0 flex-1 bg-transparent px-[16px] text-[20px] font-bold text-ink tabular-nums outline-none" />
          <span className="h-[26px] w-px bg-line" />
          <Dropdown value={unit} onChange={setUnit} options={U.map((u) => ({ value: u.value as string, label: u.label }))} className="w-[170px]" buttonClass="flex h-[50px] w-full items-center gap-[8px] rounded-r-[14px] px-[14px] text-left text-[14px] font-semibold text-ink" />
        </div>
        <div className="mt-[12px] grid grid-cols-2 gap-[4px] rounded-[12px] bg-page p-[4px] text-[13px] font-semibold">
          {([225, 272.25] as Std[]).map((s) => (
            <button key={s} onClick={() => setStd(s)} aria-pressed={std === s} className={`h-[40px] rounded-[9px] transition ${std === s ? "bg-brand-600 text-white shadow-[0_6px_16px_-8px_rgb(24_117_229/0.9)]" : "text-ink/80 hover:text-ink"}`}>
              1 Marla = {s} sq ft
            </button>
          ))}
        </div>
        <p className="mt-[10px] flex gap-[8px] text-[12.5px] leading-relaxed text-muted">
          <Info className="mt-[2px] size-[14px] shrink-0 text-brand-600" /> 225 sq ft is used by DHA, Bahria Town and most housing societies; 272.25 sq ft is common in revenue (land) records.
        </p>
        <div className="mt-[14px] grid grid-cols-2 gap-[10px] sm:grid-cols-3">
          {U.filter((u) => u.value !== unit)
            .slice(0, 6)
            .map((u) => (
              <div key={u.value} className="rounded-[14px] bg-[#f3f7fc] px-[10px] py-[14px] text-center">
                <div key={`${sqft}-${std}`} className="pop-in font-display text-[21px] font-extrabold text-ink tabular-nums">
                  {fmt(sqft / u.f)}
                </div>
                <div className="mt-[2px] text-[12.5px] text-muted">{u.label}</div>
              </div>
            ))}
        </div>
      </section>

      <section className="card p-[18px] sm:p-[22px]">
        <Head>Length × width</Head>
        <div className="mt-[14px] grid grid-cols-[1fr_auto_1fr] items-center gap-[8px]">
          {[
            [L, setL, "Length"],
            [W, setW, "Width"],
          ].map(([v, set, lab], i) => (
            <label key={lab as string} className={`flex h-[54px] min-w-0 items-center rounded-[14px] border border-line bg-white focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-100 ${i ? "col-start-3" : ""}`}>
              <input inputMode="decimal" value={v as string} onChange={(e) => (set as (s: string) => void)(e.target.value.replace(/[^\d.]/g, ""))} aria-label={`${lab} in feet`} className="h-full min-w-0 flex-1 bg-transparent px-[16px] text-[20px] font-bold text-ink tabular-nums outline-none" />
              <span className="pr-[14px] text-[13.5px] font-semibold text-muted">ft</span>
            </label>
          ))}
          <span className="col-start-2 row-start-1 text-[16px] font-bold text-muted">×</span>
        </div>
        <div className="mt-[12px] grid grid-cols-3 gap-[8px]">
          {PRESETS.map(([lab, a, b]) => (
            <button
              key={lab}
              onClick={() => {
                setL(String(a));
                setW(String(b));
              }}
              aria-pressed={preset === lab}
              className={`rounded-[12px] py-[8px] text-center transition ${preset === lab ? "bg-brand-600 text-white shadow-[0_6px_16px_-8px_rgb(24_117_229/0.9)]" : "bg-[#f3f7fc] text-ink hover:bg-brand-50"}`}
            >
              <span className="block text-[13.5px] font-bold">{lab}</span>
              <span className={`block text-[12px] ${preset === lab ? "text-white/80" : "text-muted"}`}>
                {a} × {b}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-[14px] grid grid-cols-1 gap-[12px] sm:grid-cols-[minmax(0,1fr)_150px]">
          {/* to-scale plot on graph paper */}
          <div className="relative grid h-[230px] place-items-center rounded-[16px] bg-[#f6f9fd] bg-[linear-gradient(#e3ecf7_1px,transparent_1px),linear-gradient(90deg,#e3ecf7_1px,transparent_1px)] bg-[size:16px_16px]">
            {dim > 0 && (
              <div className="relative transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)]" style={{ width: `${pw * 1.5}px`, height: `${ph * 1.5}px`, maxWidth: "70%" }}>
                <div className="absolute inset-0 rounded-[4px] border-2 border-brand-600 bg-[radial-gradient(circle_at_30%_30%,#bfe3a7,#8fc979)] shadow-[inset_0_0_30px_rgb(60_120_40/0.25)]" />
                {[
                  [0, 0],
                  [100, 0],
                  [0, 100],
                  [100, 100],
                ].map(([x, y], i) => (
                  <span key={i} className="absolute size-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-600 ring-2 ring-white" style={{ left: `${x}%`, top: `${y}%` }} />
                ))}
                <span className="absolute -top-[22px] left-1/2 -translate-x-1/2 text-[12px] font-bold whitespace-nowrap text-ink">{fmt(w)} ft</span>
                <span className="absolute top-1/2 -left-[10px] -translate-x-full -translate-y-1/2 text-[12px] font-bold whitespace-nowrap text-ink">{fmt(l)} ft</span>
                <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[10px] bg-white/92 px-[10px] py-[5px] text-center text-[12.5px] leading-tight font-bold whitespace-nowrap text-ink shadow">
                  {fmt(dim)} sq ft
                  <span className="block text-[11.5px] font-semibold text-muted">= {fmt(dim / std)} Marla</span>
                </span>
              </div>
            )}
          </div>
          <div className="rounded-[16px] border border-line p-[14px]">
            <div className="text-[13.5px] font-bold text-ink">Results</div>
            {[
              ["Sq ft", dim],
              ["Marla", dim / std],
              ["Kanal", dim / (std * 20)],
            ].map(([lab, v]) => (
              <div key={lab as string} className="mt-[8px] border-t border-line pt-[8px]">
                <div className="font-display text-[19px] font-extrabold text-ink tabular-nums">{fmt(v as number)}</div>
                <div className="text-[12px] text-muted">{lab as string}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
