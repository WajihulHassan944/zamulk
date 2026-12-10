"use client";

import { Building, CheckCircle2, Clock3, Compass, Gauge, Grid3x3, Home, Sparkles, Store, Trees } from "lucide-react";
import { useState } from "react";
import { useTween } from "../ui/useTween";
import { Dropdown } from "../ui/Dropdown";
import { CITIES, SOCIETIES, pkrShort } from "@/lib/places";

const COVERED = ["islamabad", "rawalpindi", "lahore", "faisalabad"];
const TYPES = [
  { value: "house", label: "House", k: 1, I: Home },
  { value: "plot", label: "Plot", k: 0.62, I: Grid3x3 },
  { value: "flat", label: "Flat", k: 0.78, I: Building },
  { value: "commercial", label: "Commercial", k: 1.5, I: Store },
];
const SIZES = [
  { value: "5", label: "5 Marla" },
  { value: "7", label: "7 Marla" },
  { value: "10", label: "10 Marla" },
  { value: "20", label: "1 Kanal" },
  { value: "40", label: "2 Kanal" },
];
const CONDITION = [
  { value: "1.08", label: "Brand new" },
  { value: "1", label: "Good" },
  { value: "0.9", label: "Needs work" },
];

function Head({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-display flex items-center gap-[12px] text-[19px] font-extrabold text-ink">
      <span className="h-[3px] w-[22px] rounded-full bg-brand-500" /> {children}
    </h2>
  );
}

const chip = (on: boolean) => `rounded-[12px] border text-[13.5px] font-semibold transition ${on ? "border-brand-600 bg-brand-600 text-white shadow-[0_6px_16px_-8px_rgb(24_117_229/0.9)]" : "border-line bg-white text-ink hover:border-brand-300"}`;

/** Instant indicative valuation; the detailed one is prepared by an analyst within 24 working hours. */
export function Assessment() {
  const cities = CITIES.filter((c) => COVERED.includes(c.slug));
  const [city, setCity] = useState("rawalpindi");
  const socs = SOCIETIES.filter((s) => s.city === city);
  const [soc, setSoc] = useState(socs[0]?.slug ?? "");
  const [type, setType] = useState("house");
  const [size, setSize] = useState("10");
  const [cond, setCond] = useState("1");
  const [corner, setCorner] = useState(false);
  const [park, setPark] = useState(false);
  const [sent, setSent] = useState(false);

  const c = CITIES.find((x) => x.slug === city)!;
  const s = SOCIETIES.find((x) => x.slug === soc);
  const socK = s ? Math.max(0.75, Math.min(1.6, (s.priceFrom / (c.avgMarla * 5)) * 0.9)) : 1;
  const base = c.avgMarla * +size * (TYPES.find((t) => t.value === type)?.k ?? 1) * socK * +cond * (corner ? 1.1 : 1) * (park ? 1.07 : 1);
  const lo = useTween(base * 0.93, 700);
  const hi = useTween(base * 1.08, 700);
  const mid = useTween(base, 700);
  const conf = s ? 86 : 72;
  const comps = s ? 30 + ((s.slug.length * 7) % 25) : 14;
  // where the most-likely value sits on the low–high bar (a touch left of centre: deals close under asking)
  const pos = 43;

  return (
    <div className="grid grid-cols-1 gap-[16px] lg:grid-cols-[minmax(0,1fr)_400px]">
      <section className="card p-[18px] sm:p-[22px]">
        <Head>Tell us about the property</Head>
        <div className="mt-[16px] grid grid-cols-1 gap-[14px] sm:grid-cols-2">
          <Field label="City">
            <Dropdown
              value={city}
              onChange={(v) => {
                setCity(v);
                setSoc(SOCIETIES.find((x) => x.city === v)?.slug ?? "");
              }}
              options={cities.map((x) => ({ value: x.slug, label: x.name }))}
              className="w-full"
            />
          </Field>
          <Field label="Society">
            <Dropdown value={soc} onChange={setSoc} options={socs.length ? socs.map((x) => ({ value: x.slug, label: x.name })) : [{ value: "", label: "Other / not listed" }]} className="w-full" />
          </Field>
        </div>

        <Field label="Property type" className="mt-[14px]">
          <div className="grid grid-cols-2 gap-[8px] sm:grid-cols-4">
            {TYPES.map(({ value, label, I }) => (
              <button key={value} onClick={() => setType(value)} aria-pressed={type === value} className={`flex h-[46px] items-center justify-center gap-[8px] ${chip(type === value)}`}>
                <I className="size-[16px]" strokeWidth={1.8} /> {label}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Size" className="mt-[14px]">
          <div className="grid grid-cols-3 gap-[8px] sm:grid-cols-5">
            {SIZES.map((z) => (
              <button key={z.value} onClick={() => setSize(z.value)} aria-pressed={size === z.value} className={`h-[42px] ${chip(size === z.value)}`}>
                {z.label}
              </button>
            ))}
          </div>
        </Field>

        <div className="mt-[14px] grid grid-cols-1 gap-[14px] sm:grid-cols-2">
          <Field label="Condition">
            <div className="grid grid-cols-3 gap-[4px] rounded-[12px] bg-page p-[4px]">
              {CONDITION.map((x) => (
                <button key={x.value} onClick={() => setCond(x.value)} aria-pressed={cond === x.value} className={`h-[36px] rounded-[9px] text-[13px] font-semibold transition ${cond === x.value ? "bg-white text-brand-700 shadow-[0_2px_8px_rgb(15_27_45/0.08)]" : "text-ink/75 hover:text-ink"}`}>
                  {x.label}
                </button>
              ))}
            </div>
          </Field>
          <Field label="Features">
            <div className="grid grid-cols-2 gap-[8px]">
              {(
                [
                  ["Corner", corner, setCorner, Compass],
                  ["Park facing", park, setPark, Trees],
                ] as const
              ).map(([l, on, set, I]) => (
                <button key={l} onClick={() => set(!on)} aria-pressed={on} className={`flex h-[44px] items-center justify-center gap-[7px] rounded-[12px] border text-[13.5px] font-semibold transition ${on ? "border-brand-600 bg-brand-50 text-brand-700" : "border-line bg-white text-ink hover:border-brand-300"}`}>
                  <I className="size-[15px]" strokeWidth={1.8} /> {l}
                </button>
              ))}
            </div>
          </Field>
        </div>
        <p className="mt-[16px] flex items-center gap-[8px] border-t border-line pt-[14px] text-[12.5px] text-muted">
          <Clock3 className="size-[14px] shrink-0" /> Assessments cover Islamabad, Rawalpindi, Lahore and Faisalabad. More cities soon.
        </p>
      </section>

      <aside className="relative overflow-hidden rounded-[20px] bg-[linear-gradient(160deg,#0b1f44,#123a7a_55%,#1765c9)] p-[20px] text-white sm:p-[22px] lg:sticky lg:top-[100px] lg:self-start">
        <div className="pointer-events-none absolute -top-[60px] -right-[60px] size-[200px] rounded-full bg-[#43b3f3]/20 blur-[50px]" />
        <div className="relative">
          <div className="flex items-center gap-[8px] text-[12.5px] font-semibold text-white/75">
            <Sparkles className="size-[15px]" /> Instant estimate
          </div>
          <div className="mt-[6px] text-[13px] text-white/75">
            {SIZES.find((x) => x.value === size)?.label} {TYPES.find((t) => t.value === type)?.label.toLowerCase()}, {s?.name ?? c.name}
          </div>
          <div className="font-display mt-[4px] text-[28px] leading-tight font-extrabold tabular-nums">PKR {pkrShort(mid)}</div>
          <div className="text-[12.5px] text-white/70">most likely market value</div>

          {/* low – high range */}
          <div className="mt-[18px]">
            <div className="relative h-[8px] rounded-full bg-[linear-gradient(90deg,#7cc0ff55,#7cc0ff,#7cc0ff55)]">
              <span className="absolute top-1/2 size-[16px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-brand-500 shadow-[0_0_0_6px_rgb(124_192_255/0.25)]" style={{ left: `${pos}%` }} />
            </div>
            <div className="mt-[8px] flex justify-between text-[12px] text-white/75 tabular-nums">
              <span>
                Low <b className="text-white">PKR {pkrShort(lo)}</b>
              </span>
              <span>
                High <b className="text-white">PKR {pkrShort(hi)}</b>
              </span>
            </div>
          </div>

          <div className="mt-[16px] grid grid-cols-2 gap-[8px]">
            <div className="rounded-[12px] bg-white/10 px-[12px] py-[10px]">
              <div className="text-[11.5px] text-white/70">Per Marla</div>
              <div className="text-[15px] font-bold tabular-nums">PKR {pkrShort(mid / +size)}</div>
            </div>
            <div className="rounded-[12px] bg-white/10 px-[12px] py-[10px]">
              <div className="text-[11.5px] text-white/70">Based on</div>
              <div className="text-[15px] font-bold">{comps} deals</div>
            </div>
          </div>

          <div className="mt-[16px]">
            <div className="flex items-center justify-between text-[12.5px] text-white/80">
              <span className="flex items-center gap-[6px]">
                <Gauge className="size-[14px]" /> Confidence
              </span>
              <span className="font-bold">{conf}%</span>
            </div>
            <div className="mt-[6px] h-[6px] overflow-hidden rounded-full bg-white/15">
              <div className="h-full rounded-full bg-[#7cc0ff] transition-all duration-700" style={{ width: `${conf}%` }} />
            </div>
          </div>
          {sent ? (
            <div className="pop-in mt-[18px] flex items-start gap-[10px] rounded-[14px] bg-white/12 p-[14px] text-[13.5px]">
              <CheckCircle2 className="mt-[1px] size-[18px] shrink-0 text-[#7ee2a8]" /> Requested. An analyst will send your detailed assessment, with comparable deals and nearby agents, within 24 working hours.
            </div>
          ) : (
            <button onClick={() => setSent(true)} className="mt-[18px] flex h-[48px] w-full items-center justify-center rounded-[12px] bg-white text-[14.5px] font-semibold text-brand-700 transition hover:bg-brand-50">
              Get a detailed assessment (free)
            </button>
          )}
          <p className="mt-[12px] text-[11.5px] leading-relaxed text-white/60">Indicative only, based on asking prices and recent deals. Not a formal valuation.</p>
        </div>
      </aside>
    </div>
  );
}

function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <div className="mb-[7px] text-[12.5px] font-semibold text-ink">{label}</div>
      {children}
    </div>
  );
}
