"use client";

import { ArrowLeftRight, Ruler } from "lucide-react";
import { useState } from "react";

type Std = 225 | 272.25;
const units = (marla: Std) =>
  [
    { id: "sqft", label: "Square feet", f: 1 },
    { id: "sqyd", label: "Square yards", f: 9 },
    { id: "sqm", label: "Square metres", f: 10.7639 },
    { id: "marla", label: "Marla", f: marla },
    { id: "kanal", label: "Kanal", f: marla * 20 },
    { id: "acre", label: "Acre", f: 43560 },
    { id: "hectare", label: "Hectare", f: 107639 },
  ] as const;

const fmt = (n: number) => (n >= 100 ? n.toLocaleString("en-PK", { maximumFractionDigits: 0 }) : n.toLocaleString("en-PK", { maximumFractionDigits: 3 }));

const PRESETS: [string, number, number][] = [
  ["5 Marla", 25, 45],
  ["7 Marla", 30, 52.5],
  ["10 Marla", 35, 65],
  ["1 Kanal", 50, 90],
  ["2 Kanal", 75, 120],
];

export function AreaTools() {
  const [std, setStd] = useState<Std>(225);
  const [val, setVal] = useState("10");
  const [unit, setUnit] = useState("marla");
  const [L, setL] = useState("35");
  const [W, setW] = useState("65");
  const U = units(std);
  const sqft = (parseFloat(val) || 0) * (U.find((u) => u.id === unit)?.f ?? 1);
  const dimSqft = (parseFloat(L) || 0) * (parseFloat(W) || 0);

  return (
    <div className="grid grid-cols-1 gap-[16px] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <section className="card p-[20px] sm:p-[24px]">
        <div className="flex flex-wrap items-center justify-between gap-[10px]">
          <h2 className="flex items-center gap-[8px] text-[18px] font-bold text-ink">
            <ArrowLeftRight className="size-[19px] text-brand-600" /> Convert units
          </h2>
          <div className="relative grid h-[36px] grid-cols-2 rounded-[10px] border border-line bg-page p-[3px] text-[12.5px] font-semibold">
            {([225, 272.25] as Std[]).map((s) => (
              <button key={s} onClick={() => setStd(s)} aria-pressed={std === s} className={`rounded-[7px] px-[10px] transition ${std === s ? "bg-brand-600 text-white" : "text-ink/80"}`}>
                1 Marla = {s} sq ft
              </button>
            ))}
          </div>
        </div>
        <p className="mt-[6px] text-[12.5px] text-muted">{std === 225 ? "Used by DHA, Bahria Town and most housing societies." : "Used in revenue (land) records and older city areas."}</p>
        <div className="mt-[16px] flex gap-[10px]">
          <input inputMode="decimal" value={val} onChange={(e) => setVal(e.target.value.replace(/[^\d.]/g, ""))} aria-label="Area" className="auth-input h-[52px] w-full min-w-0 px-[14px] text-[18px] font-bold tabular-nums" />
          <select value={unit} onChange={(e) => setUnit(e.target.value)} aria-label="Unit" className="auth-input h-[52px] shrink-0 px-[12px] text-[14.5px] font-semibold">
            {U.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </div>
        <div className="mt-[14px] grid grid-cols-2 gap-[8px] sm:grid-cols-3">
          {U.filter((u) => u.id !== unit).map((u) => (
            <div key={u.id} className="rounded-[12px] bg-page p-[12px]">
              <div className="text-[12px] font-semibold text-muted">{u.label}</div>
              <div className="font-display text-[19px] font-extrabold text-ink tabular-nums">{fmt(sqft / u.f)}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="card p-[20px] sm:p-[24px]">
        <h2 className="flex items-center gap-[8px] text-[18px] font-bold text-ink">
          <Ruler className="size-[19px] text-brand-600" /> Length × width
        </h2>
        <p className="mt-[6px] text-[12.5px] text-muted">Enter the plot’s dimensions in feet.</p>
        <div className="mt-[14px] grid grid-cols-[1fr_auto_1fr] items-center gap-[8px]">
          <input inputMode="decimal" value={L} onChange={(e) => setL(e.target.value.replace(/[^\d.]/g, ""))} aria-label="Length in feet" className="auth-input h-[52px] w-full min-w-0 px-[14px] text-[18px] font-bold tabular-nums" />
          <span className="text-[18px] font-bold text-muted">×</span>
          <input inputMode="decimal" value={W} onChange={(e) => setW(e.target.value.replace(/[^\d.]/g, ""))} aria-label="Width in feet" className="auth-input h-[52px] w-full min-w-0 px-[14px] text-[18px] font-bold tabular-nums" />
        </div>
        <div className="mt-[10px] flex flex-wrap gap-[6px]">
          {PRESETS.map(([l, a, b]) => (
            <button
              key={l}
              onClick={() => {
                setL(String(a));
                setW(String(b));
              }}
              className="rounded-full border border-line px-[10px] py-[4px] text-[12px] font-semibold text-ink transition hover:border-brand-300 hover:text-brand-600"
            >
              {l} · {a}×{b}
            </button>
          ))}
        </div>
        {/* plot preview drawn to scale */}
        <div className="mt-[16px] grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-[14px]">
          <div className="grid h-[140px] place-items-center rounded-[14px] bg-[repeating-linear-gradient(0deg,#f4f7fb_0_13px,#eaf0f8_13px_14px),repeating-linear-gradient(90deg,#f4f7fb_0_13px,#eaf0f8_13px_14px)]">
            {dimSqft > 0 && (
              <div
                className="rounded-[4px] border-2 border-brand-600 bg-brand-500/15 transition-all duration-500"
                style={{
                  width: `${Math.max(14, (Math.min(parseFloat(W) || 1, parseFloat(L) || 1) / Math.max(parseFloat(W) || 1, parseFloat(L) || 1)) * 110)}px`,
                  height: "110px",
                }}
              />
            )}
          </div>
          <div className="space-y-[8px]">
            {[
              ["Square feet", dimSqft],
              [`Marla (${std})`, dimSqft / std],
              ["Kanal", dimSqft / (std * 20)],
            ].map(([l, v]) => (
              <div key={l as string}>
                <div className="text-[12px] font-semibold text-muted">{l as string}</div>
                <div className="font-display text-[19px] font-extrabold text-ink tabular-nums">{fmt(v as number)}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
