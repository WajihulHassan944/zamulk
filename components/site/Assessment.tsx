"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { HomeCard } from "../home/HomeListings";
import { Dropdown } from "../ui/Dropdown";
import { CITY_RATES, RATES_NOTE, cityRate, pkr, rateFor } from "@/lib/rates";
import { EMPTY, areasIn, search, searchHref, slugify } from "@/lib/search";

const SIZES = [
  { marla: 5, label: "5 Marla", band: "5" },
  { marla: 8, label: "8 Marla", band: "8" },
  { marla: 10, label: "10 Marla", band: "10" },
  { marla: 20, label: "1 Kanal", band: "20" },
  { marla: 40, label: "2 Kanal", band: "40" },
];
const CONDITION = [["new", "New", 1.1], ["good", "Good", 1], ["work", "Needs work", 0.88]] as const;
const SPREAD = 0.1; // asking prices for alike homes sit within about 10% either side

/** An answer straight away from Zamulk's own rates, with real listings like it underneath. Nobody has to call back. */
export function Assessment() {
  const [city, setCity] = useState("rawalpindi");
  const [area, setArea] = useState("");
  const [type, setType] = useState<"house" | "plot">("house");
  const [marla, setMarla] = useState(10);
  const [cond, setCond] = useState("good");
  const [extras, setExtras] = useState<string[]>([]);

  const c = cityRate(city)!;
  // Societies with their own rate, plus any that has a listing on Zamulk.
  const areas = [...new Map([...c.areas.map((a) => ({ value: slugify(a.name), label: a.name })), ...areasIn(city)].map((a) => [a.value, a])).values()].sort((a, b) => a.label.localeCompare(b.label));
  const areaName = areas.find((a) => a.value === area)?.label;
  const rate = rateFor(city, areaName, type === "house" ? "homes" : "plots")!;
  const rent = rateFor(city, areaName, "rent")!;
  const k = (type === "house" ? CONDITION.find((x) => x[0] === cond)![2] : 1) * (extras.includes("Corner") ? 1.08 : 1) * (extras.includes("Park facing") ? 1.05 : 1);
  const value = rate.v * marla * k;
  const size = SIZES.find((s) => s.marla === marla)!;

  // Closest first: same society and size, then the society, then that size in the city, then the city.
  const q = { ...EMPTY, city, type };
  const same = [search("buy", { ...q, area, size: size.band }), search("buy", { ...q, area }), search("buy", { ...q, size: size.band }), search("buy", q)].flat();
  const alike = same.filter((l, i) => same.indexOf(l) === i).slice(0, 4);
  const chip = (on: boolean) => `h-[42px] rounded-full border px-[17px] text-[14px] transition ${on ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-line text-ink hover:border-brand-400"}`;

  return (
    <>
      <div className="grid gap-[18px] lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-[28px]">
        <section className="space-y-[18px] rounded-[18px] border border-line p-[18px] lg:p-[26px]" aria-label="Your property">
          <div className="grid gap-[14px] sm:grid-cols-2">
            <Field label="City">
              <Dropdown label="City" value={city} onChange={(v) => (setCity(v), setArea(""))} options={CITY_RATES.map((x) => ({ value: x.slug, label: x.name }))} />
            </Field>
            <Field label="Society">
              <Dropdown label="Society" value={area} onChange={setArea} options={[{ value: "", label: "Any or not listed" }, ...areas]} />
            </Field>
          </div>
          <Field label="Type">
            {([["house", "House"], ["plot", "Plot"]] as const).map(([v, l]) => (
              <button key={v} onClick={() => setType(v)} aria-pressed={type === v} className={chip(type === v)}>{l}</button>
            ))}
          </Field>
          <Field label="Size">
            {SIZES.map((s) => (
              <button key={s.marla} onClick={() => setMarla(s.marla)} aria-pressed={marla === s.marla} className={chip(marla === s.marla)}>{s.label}</button>
            ))}
          </Field>
          {type === "house" && (
            <Field label="Condition">
              {CONDITION.map(([v, l]) => (
                <button key={v} onClick={() => setCond(v)} aria-pressed={cond === v} className={chip(cond === v)}>{l}</button>
              ))}
            </Field>
          )}
          <Field label="Anything special?">
            {["Corner", "Park facing"].map((x) => (
              <button key={x} onClick={() => setExtras((e) => (e.includes(x) ? e.filter((y) => y !== x) : [...e, x]))} aria-pressed={extras.includes(x)} className={chip(extras.includes(x))}>{x}</button>
            ))}
          </Field>
        </section>

        <section className="h-fit rounded-[18px] bg-[#EAF4FF] p-[20px] lg:sticky lg:top-[104px] lg:p-[28px]" aria-live="polite">
          <p className="text-[14px] text-ink/80">{size.label} {type} in {areaName ?? c.name}</p>
          <div className="font-display mt-[6px] text-[34px] leading-tight font-bold text-ink tabular-nums">{pkr(value)}</div>
          <p className="mt-[4px] text-[14px] text-ink/80 tabular-nums">Usually {pkr(value * (1 - SPREAD))} to {pkr(value * (1 + SPREAD))}</p>
          <dl className="mt-[18px] space-y-[10px] border-t border-brand-600/15 pt-[16px] text-[14px]">
            <div className="flex justify-between"><dt className="text-ink/75">Per marla</dt><dd className="font-semibold text-ink tabular-nums">{pkr(rate.v * k)}</dd></div>
            {type === "house" && <div className="flex justify-between"><dt className="text-ink/75">Could rent for</dt><dd className="font-semibold text-ink tabular-nums">{pkr(rent.v * marla)} a month</dd></div>}
            <div className="flex justify-between"><dt className="text-ink/75">Worked out from</dt><dd className="font-semibold text-ink">{rate.n} listings in {rate.of}</dd></div>
          </dl>
          <Link href="/add-property" className="btn-primary mt-[20px] grid h-[46px] place-items-center rounded-[11px] text-[14.5px] font-semibold">Sell this property</Link>
          <p className="mt-[12px] text-[12px] leading-relaxed text-ink/65">{RATES_NOTE}{areaName && !rate.exact && ` We have too few listings in ${areaName}, so this uses the whole city.`}</p>
        </section>
      </div>

      {alike.length > 0 && (
        <section className="mt-[36px] lg:mt-[48px]">
          <div className="flex items-end justify-between gap-[12px]">
            <h2 className="font-display text-[21px] font-bold text-ink lg:text-[25px]">On sale now, like yours</h2>
            <Link href={searchHref("buy", { city, area: search("buy", { ...q, area }).length ? area : "", type })} className="flex shrink-0 items-center gap-[6px] text-[14px] font-semibold text-brand-600 hover:underline">
              See all <ArrowRight className="size-[16px]" />
            </Link>
          </div>
          <div className="mt-[16px] grid gap-[14px] sm:grid-cols-2 lg:grid-cols-4 lg:gap-[18px]">
            {alike.map((l, i) => (
              <HomeCard key={l.id} l={l} i={i} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <div className="mb-[8px] text-[13.5px] font-medium text-ink">{label}</div>
      <div className="flex flex-wrap gap-[8px] [&>.relative]:w-full">{children}</div>
    </div>
  );
}
