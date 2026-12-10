"use client";

import { CheckCircle2, Clock3, Gauge, Sparkles } from "lucide-react";
import { useState } from "react";
import { useTween } from "../ui/useTween";
import { Dropdown } from "../ui/Dropdown";
import { CITIES, SOCIETIES, pkrShort } from "@/lib/places";

const COVERED = ["islamabad", "rawalpindi", "lahore", "faisalabad"];
const TYPES = [
  { value: "house", label: "House", k: 1 },
  { value: "plot", label: "Plot", k: 0.62 },
  { value: "flat", label: "Flat", k: 0.78 },
  { value: "commercial", label: "Commercial", k: 1.5 },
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
  const conf = s ? 86 : 72;

  return (
    <div className="grid grid-cols-1 gap-[16px] lg:grid-cols-[minmax(0,1fr)_400px]">
      <section className="card p-[20px] sm:p-[24px]">
        <h2 className="text-[18px] font-bold text-ink">Tell us about the property</h2>
        <div className="mt-[16px] grid grid-cols-1 gap-[12px] sm:grid-cols-2">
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
          <Field label="Property type">
            <Dropdown value={type} onChange={setType} options={TYPES} className="w-full" />
          </Field>
          <Field label="Size">
            <Dropdown value={size} onChange={setSize} options={SIZES} className="w-full" />
          </Field>
          <Field label="Condition">
            <Dropdown value={cond} onChange={setCond} options={CONDITION} className="w-full" />
          </Field>
          <Field label="Features">
            <div className="flex gap-[8px]">
              {[
                ["Corner", corner, setCorner],
                ["Park facing", park, setPark],
              ].map(([l, on, set]) => (
                <button key={l as string} onClick={() => (set as (b: boolean) => void)(!(on as boolean))} aria-pressed={on as boolean} className={`h-[44px] flex-1 rounded-[11px] border text-[13.5px] font-semibold transition ${on ? "border-brand-600 bg-brand-50 text-brand-700" : "border-line bg-white text-ink hover:border-brand-300"}`}>
                  {l as string}
                </button>
              ))}
            </div>
          </Field>
        </div>
        <p className="mt-[14px] flex items-center gap-[8px] text-[12.5px] text-muted">
          <Clock3 className="size-[14px]" /> Assessments cover Islamabad, Rawalpindi, Lahore and Faisalabad. More cities soon.
        </p>
      </section>

      <aside className="relative overflow-hidden rounded-[20px] bg-[linear-gradient(160deg,#0f2a5a,#1765c9)] p-[22px] text-white">
        <div className="flex items-center gap-[8px] text-[12.5px] font-semibold text-white/75">
          <Sparkles className="size-[15px]" /> Instant estimate
        </div>
        <div className="font-display mt-[8px] text-[30px] leading-tight font-extrabold tabular-nums">
          PKR {pkrShort(lo)} – {pkrShort(hi)}
        </div>
        <div className="mt-[4px] text-[13px] text-white/75">
          {SIZES.find((x) => x.value === size)?.label} {TYPES.find((t) => t.value === type)?.label.toLowerCase()}, {s?.name ?? c.name}
        </div>
        <div className="mt-[18px]">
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
      </aside>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-[6px] text-[12.5px] font-semibold text-ink">{label}</div>
      {children}
    </div>
  );
}
