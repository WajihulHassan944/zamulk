"use client";

import Link from "next/link";
import { useState } from "react";
import { IconAssessment, IconBell, IconCalculator, IconConverter, IconMaps, IconPin, IconPlot, IconReports } from "./ToolIcons";
import { HomeHead, SEC } from "./Discover";
import { delay } from "../motion-utils";
import { CALCULATORS } from "@/lib/calculators";
import { CITIES, PROPERTY_TYPES, SOCIETIES, countFor, societyPath } from "@/lib/places";

const TONES = {
  sand: { bg: "bg-[#FFF6EA]", dark: "#d98a1c", light: "#ffd9a3" },
  sky: { bg: "bg-[#EAF4FF]", dark: "#1875e5", light: "#bcd9fb" },
  mint: { bg: "bg-[#E9F8F1]", dark: "#1f9a62", light: "#b5e7cf" },
  rose: { bg: "bg-[#FFF0EF]", dark: "#e0605c", light: "#ffc9c4" },
  lilac: { bg: "bg-[#F1EFFF]", dark: "#7357e8", light: "#d3cbff" },
  teal: { bg: "bg-[#E8F7F7]", dark: "#178f8f", light: "#b3e3e3" },
} as const;

const TOOLS: { title: string; sub: string; href: string; icon: (p: { dark: string; light: string }) => React.ReactElement; tone: keyof typeof TONES }[] = [
  { title: "Property valuation", sub: "Know what it’s worth in 2 minutes", href: "/property-assessment", icon: IconAssessment, tone: "sky" },
  { title: "Area unit converter", sub: "Marla, kanal, sq ft and sq yd", href: "/calculate-area", icon: IconConverter, tone: "mint" },
  { title: "Plot area calculator", sub: "Width × length to marla", href: "/calculate-area", icon: IconPlot, tone: "sand" },
  { title: "Measure on a map", sub: "Draw your plot on satellite", href: "/calculate-area-on-maps", icon: IconMaps, tone: "lilac" },
  ...CALCULATORS,
  { title: "Payment plan", sub: "Down payment and instalments", href: "/projects/plan-your-investment", icon: IconCalculator, tone: "teal" },
  { title: "Price alerts", sub: "New listings on WhatsApp", href: "/properties/buy", icon: IconBell, tone: "rose" },
  { title: "Search on maps", sub: "Find homes street by street", href: "/search-on-maps", icon: IconPin, tone: "mint" },
  { title: "Market reports", sub: "Price trends by area", href: "/real-estate-reports", icon: IconReports, tone: "sky" },
];

/** Tools: a calm grid of hand-drawn icons, one line each. The tools themselves live on their own pages. */
export function HomeTools() {
  return (
    <section id="tools" className={`${SEC} sec-gap`}>
      <HomeHead eyebrow="Tools" title="Plan smarter with free tools" href="/calculate-area" cta="All tools" />
      <ul className="mt-[18px] grid grid-cols-2 gap-x-[14px] gap-y-[18px] sm:grid-cols-3 lg:mt-[26px] lg:grid-cols-4 lg:gap-x-[28px] lg:gap-y-[30px]">
        {TOOLS.map(({ title, sub, href, icon: Icon, tone }, i) => {
          const t = TONES[tone];
          return (
            <li key={title} data-reveal="soft" style={delay(i * 40)}>
              <Link href={href} className="tool-tile group flex items-center gap-[14px] rounded-[16px] p-[4px] lg:gap-[18px]">
                <span className={`tool-ico grid size-[64px] shrink-0 place-items-center rounded-[16px] ${t.bg} lg:size-[84px] lg:rounded-[18px]`}>
                  <span className="block size-[34px] lg:size-[42px]">
                    <Icon dark={t.dark} light={t.light} />
                  </span>
                </span>
                <span className="min-w-0">
                  <span className="block text-[14px] leading-snug font-medium text-ink transition-colors group-hover:text-brand-600 lg:text-[16px]">{title}</span>
                  <span className="mt-[3px] block text-[12px] leading-snug text-muted lg:text-[13px]">{sub}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** SEO link block, like the big portals: popular locations by type and city, for sale and to rent. */
export function SeoLinks() {
  const [p, setP] = useState<"sale" | "rent">("sale");
  const [tab, setTab] = useState("house");
  const [more, setMore] = useState(false);
  const cities = CITIES.slice(0, 4);
  const groups = [
    { t: PROPERTY_TYPES.find((x) => x.slug === "house")!, title: "Houses" },
    { t: PROPERTY_TYPES.find((x) => x.slug === "plot")!, title: "Plots" },
    { t: PROPERTY_TYPES.find((x) => x.slug === "flat")!, title: "Flats" },
  ];
  const typeCols = PROPERTY_TYPES.filter((t) => ["house", "flat", "plot", "shop", "office", "room"].includes(t.slug));
  const allCities = CITIES.slice(0, 10);
  return (
    <section className={`${SEC} sec-gap`} aria-labelledby="seo-links">
      <div className="flex flex-wrap items-end justify-between gap-[14px]">
        <div>
          <div className="eyebrow">Real estate in Pakistan</div>
          <h2 id="seo-links" className="font-display mt-[6px] text-[22px] font-extrabold text-ink lg:text-[28px]">
            Popular locations
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-[10px]">
          <div role="tablist" aria-label="Property type" className="flex rounded-full bg-page p-[4px]">
            {groups.map(({ t, title }) => (
              <button key={t.slug} role="tab" aria-selected={tab === t.slug} onClick={() => setTab(t.slug)} className={`rounded-full px-[16px] py-[7px] text-[13.5px] font-semibold transition ${tab === t.slug ? "bg-white text-ink shadow-soft" : "text-ink/60 hover:text-ink"}`}>
                {title}
              </button>
            ))}
          </div>
          <div className="flex rounded-full border border-line p-[3px]">
            {(["sale", "rent"] as const).map((x) => (
              <button key={x} onClick={() => setP(x)} aria-pressed={p === x} className={`rounded-full px-[14px] py-[6px] text-[13px] font-semibold transition ${p === x ? "bg-brand-600 text-white" : "text-ink/60 hover:text-ink"}`}>
                {x === "sale" ? "For sale" : "To rent"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Every group stays in the page for search engines; only the chosen tab is shown. */}
      {groups.map(({ t, title }) => (
        <div key={t.slug} role="tabpanel" aria-label={`Popular locations for ${title}`} className={tab === t.slug ? "mt-[22px] grid grid-cols-1 gap-[12px] sm:grid-cols-2 lg:grid-cols-4" : "hidden"}>
          {cities.map((c) => {
            const socs = SOCIETIES.filter((s) => s.city === c.slug);
            return (
              <div key={c.slug} className="rounded-[16px] border border-line/70 p-[16px] transition hover:border-brand-600/30 hover:shadow-soft">
                <Link href={`/${c.slug}/${t.slug}-for-${p}`} className="group flex items-baseline justify-between gap-[8px]">
                  <span className="text-[15px] font-semibold text-ink group-hover:text-brand-600">{t.plural} in {c.name}</span>
                  <span className="text-[12.5px] text-muted">{countFor(c, t, p).toLocaleString("en-US")}</span>
                </Link>
                <ul className="mt-[10px] space-y-[7px] text-[13.5px]">
                  {socs.map((s, i) => (
                    <li key={s.slug}>
                      <Link href={societyPath(s)} className="flex justify-between gap-[8px] text-ink/75 hover:text-brand-600">
                        <span className="truncate">{s.name}</span>
                        <span className="text-muted">{Math.round(countFor(c, t, p) * (0.3 - i * 0.06)).toLocaleString("en-US")}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      ))}

      <div className="mt-[22px] flex items-center justify-between border-t border-line pt-[16px]">
        <button onClick={() => setMore((m) => !m)} aria-expanded={more} aria-controls="seo-more" className="flex items-center gap-[6px] text-[13.5px] font-semibold text-brand-600">
          {more ? "Hide more locations" : "More locations by city and type"}
          <span aria-hidden className={`inline-block transition-transform ${more ? "rotate-180" : ""}`}>⌄</span>
        </button>
        <Link href="/all-cities" className="text-[13.5px] font-semibold text-ink hover:text-brand-600">
          View all cities ›
        </Link>
      </div>
      <div id="seo-more" className={more ? "mt-[16px] grid grid-cols-2 gap-x-[24px] gap-y-[18px] sm:grid-cols-3 lg:grid-cols-6" : "hidden"}>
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
    </section>
  );
}
