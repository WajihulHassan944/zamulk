"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeftRight, ArrowRight, Calculator, Gauge, Map, Ruler } from "lucide-react";
import { HomeHead, SEC } from "./Discover";
import { WhatsAppIcon } from "../icons";
import { delay } from "../motion-utils";
import { CITIES, PROPERTY_TYPES, SOCIETIES, countFor, societyPath } from "@/lib/places";

const UNITS = [
  { k: "Marla", sqft: (m: number) => m },
  { k: "Kanal", sqft: (m: number) => m * 20 },
  { k: "Sq. ft", sqft: () => 1 },
  { k: "Sq. yd", sqft: () => 9 },
  { k: "Sq. m", sqft: () => 10.7639 },
  { k: "Acre", sqft: () => 43_560 },
] as const;

/** Tools showcase: a working Marla ↔ Kanal converter plus the other calculators. */
export function HomeTools() {
  const [marla, setMarla] = useState<225 | 272.25>(225);
  const [val, setVal] = useState("10");
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(1);
  const sq = (i: number) => UNITS[i].sqft(marla);
  const out = ((parseFloat(val) || 0) * sq(from)) / sq(to);
  const fmt = (n: number) => (n >= 100 ? Math.round(n).toLocaleString("en-US") : n.toLocaleString("en-US", { maximumFractionDigits: 3 }));
  const tools = [
    { icon: Ruler, title: "Area calculator", sub: "Plot dimensions to marla, kanal or sq ft.", href: "/calculate-area" },
    { icon: Map, title: "Measure on a map", sub: "Draw your plot on satellite and get its area.", href: "/calculate-area-on-maps" },
    { icon: Gauge, title: "Price assessment", sub: "A fair value for any property in 2 minutes.", href: "/property-assessment" },
    { icon: WhatsAppIcon, title: "WhatsApp price alerts", sub: "New listings in your area, the moment they go live.", href: "/properties/buy", green: true },
  ];
  return (
    <section className={`${SEC} pt-[40px] lg:pt-[54px]`}>
      <HomeHead eyebrow="Tools" title="Free property tools" sub="Everything you need to size up a plot or a price before you call anyone." />
      <div className="mt-[16px] grid gap-[14px] lg:mt-[22px] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-[22px]">
        <div data-reveal className="card p-[16px] lg:p-[22px]">
          <div className="flex flex-wrap items-center justify-between gap-[10px]">
            <h3 className="flex items-center gap-[10px] text-[17px] font-bold text-ink lg:text-[19px]">
              <span className="grid size-[38px] place-items-center rounded-[11px] bg-brand-50 text-brand-600">
                <Calculator className="size-[19px]" />
              </span>
              Marla ↔ Kanal converter
            </h3>
            <div className="grid grid-cols-2 gap-[3px] rounded-[10px] bg-page p-[3px] text-[12px] font-semibold">
              {([225, 272.25] as const).map((m) => (
                <button key={m} onClick={() => setMarla(m)} aria-pressed={marla === m} className={`h-[28px] rounded-[8px] px-[10px] transition ${marla === m ? "bg-white text-brand-700 shadow-soft" : "text-ink/70"}`}>
                  1 marla = {m === 225 ? "225" : "272"} sq ft
                </button>
              ))}
            </div>
          </div>
          <div className="mt-[16px] grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-[10px]">
            <label className="block text-[12.5px] font-semibold text-ink">
              From
              <span className="mt-[5px] flex h-[48px] items-center overflow-hidden rounded-[11px] border border-[#d9e1ec] focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-400/20">
                <input value={val} onChange={(e) => setVal(e.target.value.replace(/[^\d.]/g, ""))} inputMode="decimal" className="h-full min-w-0 flex-1 px-[12px] text-[16px] font-bold outline-none tabular-nums" aria-label="Area value" />
                <select value={from} onChange={(e) => setFrom(+e.target.value)} aria-label="From unit" className="h-full border-l border-line bg-page px-[8px] text-[13.5px] font-semibold outline-none">
                  {UNITS.map((u, i) => (
                    <option key={u.k} value={i}>
                      {u.k}
                    </option>
                  ))}
                </select>
              </span>
            </label>
            <button onClick={() => (setFrom(to), setTo(from), setVal(fmt(out).replace(/,/g, "")))} aria-label="Swap units" className="mb-[6px] grid size-[36px] place-items-center rounded-full border border-line bg-white text-brand-600 transition hover:rotate-180 hover:border-brand-300">
              <ArrowLeftRight className="size-[16px]" />
            </button>
            <label className="block text-[12.5px] font-semibold text-ink">
              To
              <span className="mt-[5px] flex h-[48px] items-center overflow-hidden rounded-[11px] border border-brand-200 bg-brand-50">
                <output className="min-w-0 flex-1 truncate px-[12px] text-[16px] font-bold text-brand-700 tabular-nums">{fmt(out)}</output>
                <select value={to} onChange={(e) => setTo(+e.target.value)} aria-label="To unit" className="h-full border-l border-brand-200 bg-white px-[8px] text-[13.5px] font-semibold outline-none">
                  {UNITS.map((u, i) => (
                    <option key={u.k} value={i}>
                      {u.k}
                    </option>
                  ))}
                </select>
              </span>
            </label>
          </div>
          <div className="mt-[14px] flex flex-wrap gap-[6px]">
            {["5", "7", "10", "20"].map((v) => (
              <button key={v} onClick={() => (setVal(v), setFrom(0))} className="h-[30px] rounded-full border border-line bg-white px-[12px] text-[12.5px] font-semibold text-ink hover:border-brand-300 hover:text-brand-600">
                {v === "20" ? "1 Kanal" : `${v} Marla`}
              </button>
            ))}
            <span className="ml-auto self-center text-[12px] text-muted">Punjab revenue marla is 272.25 sq ft; most societies use 225.</span>
          </div>
          <div className="mt-[16px] overflow-hidden rounded-[12px] border border-line">
            <table className="w-full text-left text-[13px] tabular-nums">
              <thead className="bg-page text-[12px] text-muted">
                <tr>
                  <th className="px-[12px] py-[7px] font-semibold">Size</th>
                  <th className="px-[12px] py-[7px] font-semibold">Sq. ft</th>
                  <th className="px-[12px] py-[7px] font-semibold">Sq. yd</th>
                  <th className="hidden px-[12px] py-[7px] font-semibold sm:table-cell">Sq. m</th>
                </tr>
              </thead>
              <tbody>
                {[["1 Marla", 1], ["5 Marla", 5], ["10 Marla", 10], ["1 Kanal", 20], ["2 Kanal", 40]].map(([k, m]) => (
                  <tr key={k} className="border-t border-line">
                    <td className="px-[12px] py-[6px] font-semibold text-ink">{k}</td>
                    <td className="px-[12px] py-[6px]">{fmt(+m * marla)}</td>
                    <td className="px-[12px] py-[6px]">{fmt((+m * marla) / 9)}</td>
                    <td className="hidden px-[12px] py-[6px] sm:table-cell">{fmt((+m * marla) / 10.7639)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-[10px] lg:gap-[14px]">
          {tools.map(({ icon: Icon, title, sub, href, green }, i) => (
            <Link key={title} href={href} data-reveal="soft" style={delay(i * 60)} className="card hover-lift group flex flex-col p-[14px] lg:p-[18px]">
              <span className={`grid size-[42px] place-items-center rounded-[12px] ${green ? "bg-[#e9f8ef] text-[#1faa53]" : "bg-brand-50 text-brand-600"}`}>
                <Icon className="size-[21px]" />
              </span>
              <span className="mt-[10px] text-[14.5px] font-bold text-ink lg:text-[15.5px]">{title}</span>
              <span className="mt-[3px] text-[12.5px] leading-snug text-muted lg:text-[13px]">{sub}</span>
              <span className="mt-auto flex items-center gap-[5px] pt-[10px] text-[13px] font-semibold text-brand-600">
                Open <ArrowRight className="size-[14px] transition-transform group-hover:translate-x-[3px]" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/** SEO link block, like the big portals: popular locations by type and city, for sale and to rent. */
export function SeoLinks() {
  const [p, setP] = useState<"sale" | "rent">("sale");
  const [more, setMore] = useState(false);
  const cities = CITIES.slice(0, 4);
  const groups = [
    { t: PROPERTY_TYPES.find((x) => x.slug === "house")!, title: "Houses" },
    { t: PROPERTY_TYPES.find((x) => x.slug === "plot")!, title: "Plots" },
    { t: PROPERTY_TYPES.find((x) => x.slug === "flat")!, title: "Flats" },
  ];
  const typeCols = PROPERTY_TYPES.filter((t) => ["house", "flat", "plot", "shop", "office", "room"].includes(t.slug));
  const allCities = CITIES.slice(0, more ? 10 : 7);
  return (
    <section className={`${SEC} pt-[44px] lg:pt-[60px]`} aria-labelledby="seo-links">
      <div className="flex flex-wrap items-end justify-between gap-[12px]">
        <div>
          <div className="eyebrow">Real estate in Pakistan</div>
          <h2 id="seo-links" className="font-display mt-[6px] text-[22px] font-extrabold text-ink lg:text-[28px]">
            Popular locations
          </h2>
        </div>
        <div className="flex border-b border-line">
          {(["sale", "rent"] as const).map((x) => (
            <button key={x} onClick={() => setP(x)} aria-pressed={p === x} className={`-mb-px border-b-[3px] px-[16px] pb-[8px] text-[15px] font-semibold transition ${p === x ? "border-brand-600 text-brand-600" : "border-transparent text-ink/70 hover:text-ink"}`}>
              {x === "sale" ? "For Sale" : "To Rent"}
            </button>
          ))}
        </div>
      </div>

      {groups.map(({ t, title }) => (
        <div key={t.slug} className="mt-[22px]">
          <h3 className="text-[16px] font-bold text-ink lg:text-[17px]">
            Most popular locations for {title}
          </h3>
          <div className="mt-[10px] grid grid-cols-1 gap-x-[24px] gap-y-[14px] sm:grid-cols-2 lg:grid-cols-4">
            {cities.map((c) => {
              const socs = SOCIETIES.filter((s) => s.city === c.slug);
              return (
                <div key={c.slug}>
                  <div className="text-[13.5px] font-semibold text-muted">{c.name}</div>
                  <ul className="mt-[6px] space-y-[5px] text-[13.5px]">
                    <li>
                      <Link href={`/${c.slug}/${t.slug}-for-${p}`} className="text-ink hover:text-brand-600 hover:underline">
                        ↗ {t.plural} for {p} in {c.name} <span className="text-muted">({countFor(c, t, p).toLocaleString("en-US")})</span>
                      </Link>
                    </li>
                    {socs.map((s, i) => (
                      <li key={s.slug}>
                        <Link href={societyPath(s)} className="text-ink hover:text-brand-600 hover:underline">
                          ↗ {t.plural} for {p} in {s.name} <span className="text-muted">({Math.round(countFor(c, t, p) * (0.3 - i * 0.06)).toLocaleString("en-US")})</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      <div className="mt-[28px] border-t border-line pt-[22px]">
        <h3 className="text-[16px] font-bold text-ink lg:text-[17px]">Looking for property in a popular city?</h3>
        <p className="mt-[3px] text-[13.5px] text-muted">Houses, flats, plots and commercial property in Pakistan’s busiest cities.</p>
        <div className="mt-[12px] grid grid-cols-2 gap-x-[24px] gap-y-[18px] sm:grid-cols-3 lg:grid-cols-6">
          {typeCols.map((t) => (
            <div key={t.slug}>
              <div className="text-[13.5px] font-semibold text-ink">{t.plural}</div>
              <ul className="mt-[8px] space-y-[6px] text-[13px]">
                {allCities.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/${c.slug}/${t.slug}-for-${p}`} className="text-muted hover:text-brand-600 hover:underline">
                      {t.label} for {p} in {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-[14px] flex items-center justify-between">
          <button onClick={() => setMore((m) => !m)} className="text-[13.5px] font-semibold text-brand-600 hover:underline">
            {more ? "Show fewer cities" : "Show more cities"}
          </button>
          <Link href="/all-cities" className="text-[13.5px] font-semibold text-ink hover:text-brand-600">
            View all cities ›
          </Link>
        </div>
      </div>
    </section>
  );
}
