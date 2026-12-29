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
/** How far each answer moves the price, as a share of it. Rules of thumb from how such plots and houses are usually priced. */
type Ask = { id: string; label: string; options: [value: string, label: string, by: number][] };
const PLOT_ASKS: Ask[] = [
  { id: "ballot", label: "Is it balloted?", options: [["yes", "Balloted", 0], ["no", "Not balloted", -0.2]] },
  { id: "poss", label: "Possession", options: [["yes", "Given", 0], ["no", "Not given yet", -0.12]] },
  { id: "dues", label: "Society dues", options: [["paid", "All paid", 0], ["left", "Some left to pay", -0.06]] },
];
const HOUSE_ASKS: Ask[] = [
  { id: "age", label: "How old is it?", options: [["new", "Brand new", 0.1], ["5", "Up to 5 years", 0.04], ["10", "5 to 10 years", 0], ["old", "Over 10 years", -0.08]] },
  { id: "state", label: "Condition", options: [["fine", "Finely finished", 0.08], ["good", "Good", 0], ["work", "Needs work", -0.12]] },
  { id: "floors", label: "Storeys", options: [["1", "One", -0.06], ["2", "Two", 0], ["3", "Two and a basement", 0.08]] },
];
const BOTH_ASKS: Ask[] = [
  { id: "road", label: "Road in front", options: [["30", "Up to 30 ft", 0], ["40", "40 ft", 0.03], ["60", "50 ft or wider", 0.07]] },
  { id: "papers", label: "Papers", options: [["ok", "Registry or transfer letter", 0], ["wait", "Still being made", -0.07]] },
];
const PLUS: [string, number, ("house" | "plot")[]][] = [["Corner", 0.08, ["house", "plot"]], ["Park facing", 0.05, ["house", "plot"]], ["Main road", 0.06, ["house", "plot"]], ["Extra land", 0.05, ["plot"]], ["Gas connected", 0.03, ["house"]], ["Solar panels", 0.03, ["house"]], ["Own water bore", 0.01, ["house"]], ["Servant room", 0.01, ["house"]]];
const START: Record<string, string> = { ballot: "yes", poss: "yes", dues: "paid", age: "10", state: "good", floors: "2", road: "30", papers: "ok" };
const OTHER = 0;
const SPREAD = 0.1; // asking prices for alike homes sit within about 10% either side

/** An answer straight away from Zamulk's own rates, with real listings like it underneath. Nobody has to call back. */
export function Assessment() {
  const [city, setCity] = useState("rawalpindi");
  const [area, setArea] = useState("");
  const [type, setType] = useState<"house" | "plot">("house");
  const [pick, setPick] = useState(10);
  const [ownSize, setOwnSize] = useState("");
  const [facts, setFacts] = useState(START);
  const [extras, setExtras] = useState<string[]>([]);

  const c = cityRate(city)!;
  // Societies with their own rate, plus any that has a listing on Zamulk.
  const areas = [...new Map([...c.areas.map((a) => ({ value: slugify(a.name), label: a.name })), ...areasIn(city)].map((a) => [a.value, a])).values()].sort((a, b) => a.label.localeCompare(b.label));
  const areaName = areas.find((a) => a.value === area)?.label;
  const rate = rateFor(city, areaName, type === "house" ? "homes" : "plots")!;
  const rent = rateFor(city, areaName, "rent")!;
  const asks = [...(type === "house" ? HOUSE_ASKS : PLOT_ASKS), ...BOTH_ASKS];
  const chosen = asks.map((x) => x.options.find((o) => o[0] === facts[x.id])!);
  const plus = PLUS.filter(([name, , on]) => on.includes(type) && extras.includes(name));
  /** What pushed the price up or down, shown beside the answer. */
  const moves: [string, number][] = [...asks.map((x, i): [string, number] => [`${x.label.replace("How old is it?", "Age").replace("Is it balloted?", "Balloting")}: ${chosen[i][1].toLowerCase()}`, chosen[i][2]]), ...plus.map(([n, by]): [string, number] => [n, by])].filter(([, by]) => by);
  const k = moves.reduce((t, [, by]) => t * (1 + by), 1);
  const marla = pick === OTHER ? Number(ownSize) || 0 : pick;
  const value = rate.v * marla * k;
  const size = SIZES.find((s) => s.marla === marla) ?? { label: `${ownSize || "?"} Marla`, band: "" };

  // Closest first: same society and size, then the society, then that size in the city, then the city.
  const q = { ...EMPTY, city, type };
  const same = [search("buy", { ...q, area, size: size.band }), search("buy", { ...q, area }), search("buy", { ...q, size: size.band }), search("buy", q)].flat();
  const alike = same.filter((l, i) => same.indexOf(l) === i).slice(0, 4);
  const chip = (on: boolean) => `h-[42px] rounded-full border px-[16px] text-[14px] transition ${on ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-line text-ink hover:border-brand-400"}`;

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
            {[...SIZES, { marla: OTHER, label: "Other" }].map((s) => (
              <button key={s.marla} type="button" onClick={() => setPick(s.marla)} aria-pressed={pick === s.marla} className={chip(pick === s.marla)}>{s.label}</button>
            ))}
            {pick === OTHER && (
              <span className="flex h-[42px] items-center gap-[8px] rounded-full border border-line px-[16px] focus-within:border-brand-500">
                <input value={ownSize} onChange={(e) => setOwnSize(e.target.value.replace(/[^\d.]/g, "").slice(0, 5))} inputMode="decimal" aria-label="Size in marla" placeholder="7" autoFocus className="w-[56px] bg-transparent text-[14px] text-ink outline-none" />
                <span className="text-[14px] text-muted">marla</span>
              </span>
            )}
          </Field>
          <div className="grid gap-[18px] border-t border-line pt-[18px] sm:grid-cols-2">
            {asks.map((x) => (
              <Field key={x.id} label={x.label}>
                {x.options.map(([v, l]) => (
                  <button key={v} type="button" onClick={() => setFacts({ ...facts, [x.id]: v })} aria-pressed={facts[x.id] === v} className={chip(facts[x.id] === v)}>{l}</button>
                ))}
              </Field>
            ))}
          </div>
          <Field label="Anything else that is true for it?">
            {PLUS.filter(([, , on]) => on.includes(type)).map(([x]) => (
              <button key={x} onClick={() => setExtras((e) => (e.includes(x) ? e.filter((y) => y !== x) : [...e, x]))} aria-pressed={extras.includes(x)} className={chip(extras.includes(x))}>{x}</button>
            ))}
          </Field>
        </section>

        <section className="h-fit rounded-[18px] bg-[#EAF4FF] p-[20px] lg:sticky lg:top-[104px] lg:p-[28px]" aria-live="polite">
          <p className="text-[14px] text-ink/80">{size.label} {type} in {areaName ?? c.name}</p>
          <div className="font-display mt-[6px] text-[34px] leading-tight font-bold text-ink tabular-nums">{value ? pkr(value) : "Enter the size"}</div>
          {value > 0 && <p className="mt-[4px] text-[14px] text-ink/80 tabular-nums">Usually {pkr(value * (1 - SPREAD))} to {pkr(value * (1 + SPREAD))}</p>}
          {moves.length > 0 && (
            <ul className="mt-[16px] space-y-[7px] border-t border-brand-600/15 pt-[14px] text-[13.5px]" aria-label="What changed the price">
              {moves.map(([label, by]) => (
                <li key={label} className="flex justify-between gap-[12px]">
                  <span className="text-ink/80">{label}</span>
                  <span className={`shrink-0 font-semibold tabular-nums ${by > 0 ? "text-verified-dark" : "text-[#b42318]"}`}>{by > 0 ? "+" : "−"}{Math.abs(Math.round(by * 100))}%</span>
                </li>
              ))}
            </ul>
          )}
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
