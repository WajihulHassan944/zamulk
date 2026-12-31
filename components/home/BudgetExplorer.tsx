"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, MapPin } from "lucide-react";
import { Dropdown } from "../ui/Dropdown";
import { HomeHead, SEC } from "./Discover";
import { CITY_RATES, RATES_NOTE, cityRate, pkr } from "@/lib/rates";
import { searchHref } from "@/lib/search";
import { TOWN_OPTIONS, kmBetween, townOf } from "@/lib/towns";

const steps = (from: number, to: number, by: number) => Array.from({ length: Math.round((to - from) / by) }, (_, i) => from + i * by);
/** 5 Lakh steps up to 50 Lakh, 10 Lakh up to 2 Crore, 25 Lakh up to 5 Crore, then 1 Crore. */
const STOPS = [...steps(1e6, 5e6, 5e5), ...steps(5e6, 2e7, 1e6), ...steps(2e7, 5e7, 2.5e6), ...steps(5e7, 15e7, 1e7), 15e7];
const SIZES = [
  { marla: 5, label: "5 Marla", size: "5", w: 281, h: 383 },
  { marla: 8, label: "8 Marla", size: "8", w: 366, h: 406 },
  { marla: 10, label: "10 Marla", size: "10", w: 472, h: 424 },
  { marla: 20, label: "1 Kanal", size: "20", w: 669, h: 446 },
];

/** Our own prices where we have them; anywhere else, the closest city that has some, and the page says so. */
function pricesFor(slug: string) {
  const own = cityRate(slug);
  if (own) return own;
  const t = townOf(slug)!;
  return [...CITY_RATES].sort((a, b) => kmBetween(t, townOf(a.slug)!) - kmBetween(t, townOf(b.slug)!))[0];
}

/** Three choices (city, house or plot, budget) and a plain answer for each size. */
export function BudgetExplorer() {
  const [i, setI] = useState(STOPS.indexOf(4e7));
  const [kind, setKind] = useState<"homes" | "plots">("homes");
  const [slug, setSlug] = useState("lahore");
  const budget = STOPS[i];
  const city = pricesFor(slug);
  const town = townOf(slug)!;
  const own = city.slug === slug;
  const per = city[kind].v;
  const noun = kind === "homes" ? "house" : "plot";
  const fits = SIZES.filter((s) => s.marla * per <= budget);
  const best = fits.at(-1);
  const pct = (i / (STOPS.length - 1)) * 100;

  return (
    <section id="budget" className={`${SEC} sec-gap scroll-mt-[60px]`}>
      <HomeHead title="What can my budget buy?" />
      <div className="mt-[16px] grid gap-[20px] rounded-[18px] border border-line p-[16px] lg:mt-[20px] lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-[40px] lg:p-[28px]">
        <div className="flex flex-col gap-[18px]">
          <div className="grid grid-cols-2 gap-[10px] lg:grid-cols-1">
            <div>
              <div className="mb-[6px] text-[13px] font-medium text-ink">City</div>
              <Dropdown label="City" value={slug} onChange={setSlug} icon={<MapPin className="size-[16px]" />} find="Type a city or town" menuClass="w-[272px]" options={TOWN_OPTIONS} />
            </div>
            <div>
              <div className="mb-[6px] text-[13px] font-medium text-ink">I want a</div>
              <div className="flex h-[42px] rounded-[10px] bg-page p-[4px]" role="group" aria-label="House or plot">
                {([["homes", "House"], ["plots", "Plot"]] as const).map(([k, l]) => (
                  <button key={k} onClick={() => setKind(k)} aria-pressed={kind === k} className={`flex-1 rounded-[7px] text-[13.5px] font-medium transition ${kind === k ? "bg-white text-ink shadow-soft" : "text-ink/60 hover:text-ink"}`}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div>
            <label htmlFor="budget-range" className="flex items-baseline justify-between text-[13px] font-medium text-ink">
              My budget <output className="font-display text-[20px] font-bold text-brand-600 tabular-nums">{pkr(budget)}</output>
            </label>
            <input id="budget-range" type="range" min={0} max={STOPS.length - 1} value={i} onChange={(e) => setI(+e.target.value)} aria-valuetext={pkr(budget)} className="budget-range mt-[14px] block w-full" style={{ ["--p" as string]: `${pct}%` }} />
            <div className="mt-[6px] flex justify-between text-[12px] text-muted">
              <span>10 Lakh</span>
              <span>15 Crore</span>
            </div>
          </div>
          <p className="text-[14px] leading-relaxed text-ink" aria-live="polite">
            {best ? <>A typical <b className="font-semibold">{best.label} {noun}</b> in {town.name} fits your budget.</> : <>The smallest typical {noun} in {town.name} is about <b className="font-semibold">{pkr(SIZES[0].marla * per)}</b>.</>}
          </p>
          {!own && (
            <p className="rounded-[10px] bg-[#FFF6EA] px-[12px] py-[9px] text-[13px] leading-relaxed text-[#5e3a04]">
              We don’t have enough listings in {town.name} yet, so these are prices from {city.name}, the closest city we have them for.
            </p>
          )}
        </div>

        <div>
          <ul className="grid grid-cols-2 gap-[10px] sm:grid-cols-4 lg:gap-[14px]">
            {SIZES.map((s) => {
              const ok = s.marla * per <= budget;
              return (
                <li key={s.size} className={`flex flex-col rounded-[14px] p-[12px] text-center transition-colors duration-300 ${ok ? "bg-[#EAF4FF]" : "bg-page"}`}>
                  <span className="relative mx-auto block h-[104px] w-full lg:h-[128px]">
                    <Image src={`/img/street/house-${s.marla}${kind === "homes" && ok ? "" : "-line"}.webp`} alt="" width={s.w} height={s.h} className={`absolute inset-x-0 bottom-0 mx-auto w-auto max-w-full object-contain ${ok ? "" : "opacity-45"}`} style={{ height: `${46 + s.marla * 2.6}%` }} />
                  </span>
                  <span className="mt-[10px] text-[14px] font-semibold text-ink">{s.label}</span>
                  <span className={`text-[13.5px] tabular-nums ${ok ? "text-ink" : "text-muted"}`}>{pkr(s.marla * per).replace("PKR ", "about ")}</span>
                  <span className="mt-[8px] text-[12.5px]">
                    {ok ? (
                      <Link href={searchHref("buy", { city: city.slug, type: kind === "homes" ? "house" : "plot", size: s.size, max: budget })} className="font-semibold text-brand-600 hover:underline">
                        See {noun}s{own ? "" : ` in ${city.name}`}
                      </Link>
                    ) : (
                      <span className="text-muted">Over budget</span>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="mt-[14px] flex flex-wrap items-center justify-between gap-[10px]">
            <p className="text-[12px] text-muted">{RATES_NOTE}</p>
            <Link href={searchHref("buy", { city: city.slug, type: kind === "homes" ? "house" : "plot", max: budget })} className="inline-flex items-center gap-[6px] text-[13.5px] font-semibold text-brand-600 hover:underline">
              Everything {own ? "" : `in ${city.name} `}under {pkr(budget)} <ArrowRight className="size-[15px]" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
