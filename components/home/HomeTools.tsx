"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeftRight, ArrowRight, BellRing, Calculator, CalendarRange, Gauge, Map, Ruler } from "lucide-react";
import { HomeHead, SEC } from "./Discover";
import { WhatsAppIcon } from "../icons";
import { delay } from "../motion-utils";
import { formatPKR } from "@/lib/listings";
import { CITIES, PROPERTY_TYPES, SOCIETIES, countFor, societyPath } from "@/lib/places";

const UNITS = [
  { k: "Marla", sqft: (m: number) => m },
  { k: "Kanal", sqft: (m: number) => m * 20 },
  { k: "Sq. ft", sqft: () => 1 },
  { k: "Sq. yd", sqft: () => 9 },
] as const;

function ToolCard({ icon: Icon, title, sub, href, cta, children, className = "", d = 0 }: { icon: typeof Ruler; title: string; sub: string; href: string; cta: string; children: React.ReactNode; className?: string; d?: number }) {
  return (
    <div data-reveal="soft" style={delay(d)} className={`card group flex flex-col p-[14px] transition hover:border-brand-200 hover:shadow-[0_10px_24px_rgba(11,31,68,0.07)] lg:p-[16px] ${className}`}>
      <div className="flex items-center gap-[9px]">
        <span className="grid size-[32px] shrink-0 place-items-center rounded-[9px] bg-brand-50 text-brand-600">
          <Icon className="size-[16px]" />
        </span>
        <span className="min-w-0 leading-tight">
          <b className="block text-[14px] text-ink">{title}</b>
          <span className="block truncate text-[12px] text-muted">{sub}</span>
        </span>
      </div>
      <div className="mt-[12px] flex-1">{children}</div>
      <Link href={href} className="mt-[12px] flex items-center gap-[5px] text-[12.5px] font-semibold text-brand-600 hover:underline">
        {cta} <ArrowRight className="size-[14px] transition-transform group-hover:translate-x-[2px]" />
      </Link>
    </div>
  );
}

/** Tools as a showcase: each card is a working miniature of the real tool, and the full page is one click away. */
export function HomeTools() {
  // converter
  const [val, setVal] = useState("10");
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(1);
  const sq = (i: number) => UNITS[i].sqft(225);
  const out = ((parseFloat(val) || 0) * sq(from)) / sq(to);
  const fmt = (n: number) => (n >= 100 ? Math.round(n).toLocaleString("en-US") : n.toLocaleString("en-US", { maximumFractionDigits: 3 }));
  // plot dimensions
  const [w, setW] = useState(30);
  const [l, setL] = useState(60);
  const plotMarla = (w * l) / 225;
  // payment plan
  const [price, setPrice] = useState(10_000_000);
  const [down, setDown] = useState(20);
  const months = 36;
  const monthly = (price * (1 - down / 100)) / months;

  return (
    <section className={`${SEC} pt-[40px] lg:pt-[54px]`}>
      <HomeHead eyebrow="Built for property" title="Powerful tools. Better property decisions." sub="Calculate, measure and price a property before you call anyone. Try them right here." href="/property-assessment" cta="All tools" />
      <div className="mt-[16px] grid grid-cols-1 gap-[12px] sm:grid-cols-2 lg:mt-[22px] lg:grid-cols-12 lg:gap-[16px]">
        {/* featured: valuation */}
        <div data-reveal className="relative overflow-hidden rounded-[18px] bg-[linear-gradient(135deg,#0b1f44,#14407e)] p-[16px] text-white shadow-float sm:col-span-2 lg:col-span-8 lg:p-[22px]">
          <div className="grid gap-[16px] md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-center lg:gap-[22px]">
            <div>
              <span className="grid size-[38px] place-items-center rounded-[11px] bg-white/12 text-[#9fd0ff]">
                <Gauge className="size-[19px]" />
              </span>
              <h3 className="mt-[12px] text-[19px] leading-tight font-bold">What’s your property worth?</h3>
              <p className="mt-[6px] text-[13.5px] leading-relaxed text-white/75">An indicative price range from comparable listings in your area, in 2 minutes. Free.</p>
              <div className="mt-[12px] flex flex-wrap gap-[6px] text-[12px] text-white/85">
                <span className="rounded-full bg-white/10 px-[10px] py-[4px]">DHA Phase 2, Islamabad</span>
                <span className="rounded-full bg-white/10 px-[10px] py-[4px]">10 Marla house</span>
              </div>
              <Link href="/property-assessment" className="mt-[16px] inline-flex h-[40px] items-center gap-[8px] rounded-[11px] bg-white px-[16px] text-[13.5px] font-semibold text-brand-700 transition hover:bg-brand-50">
                Assess my property <ArrowRight className="size-[15px]" />
              </Link>
            </div>
            <div className="rounded-[14px] bg-white p-[14px] text-ink shadow-[0_10px_30px_rgba(0,0,0,0.25)]">
              <div className="flex items-center justify-between text-[12px] text-muted">
                Estimated market range <span className="rounded-full bg-[#e7f7ee] px-[7px] py-[2px] text-[11px] font-bold text-verified-dark">High confidence</span>
              </div>
              <div className="font-display mt-[4px] text-[22px] font-extrabold text-brand-700 tabular-nums">PKR 2.30 – 2.60 Cr</div>
              <div className="relative mt-[10px] h-[8px] rounded-full bg-[linear-gradient(90deg,#dceafd,#50a3fb,#dceafd)]">
                <span className="absolute top-1/2 left-[56%] size-[16px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-brand-600 shadow" />
              </div>
              <div className="mt-[4px] flex justify-between text-[11px] text-muted tabular-nums">
                <span>2.30 Cr</span>
                <span>Most likely 2.45 Cr</span>
                <span>2.60 Cr</span>
              </div>
              <div className="mt-[12px] text-[11.5px] font-semibold text-ink/70">Based on 3 comparable listings</div>
              <div className="mt-[6px] grid grid-cols-3 gap-[6px]">
                {[["/img/listing-1.jpg", "2.38 Cr"], ["/img/listing-2.jpg", "2.45 Cr"], ["/img/listing-4.jpg", "2.55 Cr"]].map(([src, p]) => (
                  <span key={src} className="relative block h-[56px] overflow-hidden rounded-[8px]">
                    <Image src={src} alt="" fill sizes="100px" className="object-cover" />
                    <span className="absolute bottom-[4px] left-[4px] rounded-[5px] bg-white/95 px-[5px] py-[1px] text-[10.5px] font-bold text-ink tabular-nums">{p}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* converter */}
        <ToolCard icon={Calculator} title="Marla – Kanal converter" sub="Marla, kanal, sq ft and sq yd" href="/calculate-area" cta="Open full converter" className="sm:col-span-2 lg:col-span-4" d={60}>
          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-[8px]">
            <label className="block text-[11.5px] font-semibold text-muted">
              <select value={from} onChange={(e) => setFrom(+e.target.value)} className="mb-[4px] bg-transparent font-semibold text-ink outline-none" aria-label="From unit">
                {UNITS.map((u, i) => (
                  <option key={u.k} value={i}>{u.k}</option>
                ))}
              </select>
              <input value={val} onChange={(e) => setVal(e.target.value.replace(/[^\d.]/g, ""))} inputMode="decimal" aria-label="Area value" className="h-[42px] w-full rounded-[10px] border border-[#d9e1ec] px-[10px] text-[15px] font-bold text-ink outline-none tabular-nums focus:border-brand-400" />
            </label>
            <button onClick={() => (setFrom(to), setTo(from))} aria-label="Swap units" className="mb-[4px] grid size-[34px] place-items-center rounded-full border border-line text-brand-600 transition hover:rotate-180 hover:border-brand-300">
              <ArrowLeftRight className="size-[15px]" />
            </button>
            <label className="block text-[11.5px] font-semibold text-muted">
              <select value={to} onChange={(e) => setTo(+e.target.value)} className="mb-[4px] bg-transparent font-semibold text-ink outline-none" aria-label="To unit">
                {UNITS.map((u, i) => (
                  <option key={u.k} value={i}>{u.k}</option>
                ))}
              </select>
              <output className="flex h-[42px] items-center truncate rounded-[10px] border border-brand-200 bg-brand-50 px-[10px] text-[15px] font-bold text-brand-700 tabular-nums">{fmt(out)}</output>
            </label>
          </div>
          <div className="mt-[10px] flex flex-wrap gap-[5px]">
            {["5", "7", "10", "20"].map((v) => (
              <button key={v} onClick={() => (setVal(v), setFrom(0))} className="h-[26px] rounded-full border border-line px-[10px] text-[11.5px] font-semibold text-ink hover:border-brand-300 hover:text-brand-600">
                {v === "20" ? "1 Kanal" : `${v} Marla`}
              </button>
            ))}
          </div>
          <p className="mt-[8px] text-[11.5px] text-muted">Society marla = 225 sq ft. Punjab revenue marla is 272.25.</p>
        </ToolCard>

        {/* plot area */}
        <ToolCard icon={Ruler} title="Plot area calculator" sub="Width × length to marla" href="/calculate-area" cta="Calculate area" className="lg:col-span-3" d={0}>
          <div className="relative grid h-[96px] place-items-center rounded-[10px] bg-page">
            <div className="relative grid place-items-center border-2 border-dashed border-brand-400 bg-brand-50/70 text-center transition-all duration-300" style={{ width: `${Math.min(150, 40 + w * 1.6)}px`, height: `${Math.min(70, 20 + l * 0.6)}px` }}>
              <span className="text-[11.5px] leading-tight font-bold text-brand-700 tabular-nums">
                {plotMarla.toFixed(1)} marla
                <span className="block font-normal text-muted">{(w * l).toLocaleString("en-US")} sq ft</span>
              </span>
              <span className="absolute -top-[16px] text-[10.5px] text-muted">{w} ft</span>
              <span className="absolute top-1/2 -left-[30px] -translate-y-1/2 text-[10.5px] text-muted">{l} ft</span>
            </div>
          </div>
          <div className="mt-[8px] grid grid-cols-2 gap-[6px]">
            {([["Width", w, setW], ["Length", l, setL]] as const).map(([k, v, set]) => (
              <label key={k} className="flex h-[32px] items-center gap-[6px] rounded-[8px] border border-line px-[8px] text-[11.5px] text-muted">
                {k}
                <input value={v} onChange={(e) => set(Math.min(200, +e.target.value.replace(/\D/g, "") || 0))} inputMode="numeric" aria-label={`${k} in feet`} className="w-full min-w-0 bg-transparent text-right text-[13px] font-bold text-ink outline-none tabular-nums" />
              </label>
            ))}
          </div>
        </ToolCard>

        {/* map */}
        <ToolCard icon={Map} title="Measure on a map" sub="Draw your plot on satellite" href="/calculate-area-on-maps" cta="Measure land" className="lg:col-span-3" d={60}>
          <div className="relative h-[136px] overflow-hidden rounded-[10px]">
            <Image src="/img/map-bt8.jpg" alt="" fill sizes="300px" className="object-cover" />
            <svg viewBox="0 0 200 136" className="absolute inset-0 size-full" aria-hidden="true">
              <polygon points="62,40 138,30 150,96 70,106" fill="rgba(24,117,229,0.28)" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
              {[[62, 40], [138, 30], [150, 96], [70, 106]].map(([x, y]) => (
                <circle key={`${x}`} cx={x} cy={y} r="4" fill="#1875e5" stroke="#fff" strokeWidth="2" />
              ))}
            </svg>
            <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[8px] bg-white/95 px-[8px] py-[3px] text-center text-[11px] leading-tight font-bold text-ink shadow">
              10 Marla
              <span className="block font-normal text-muted">2,250 sq ft</span>
            </span>
          </div>
        </ToolCard>

        {/* payment plan */}
        <ToolCard icon={CalendarRange} title="Payment plan calculator" sub="Down payment and instalments" href="/projects/plan-your-investment" cta="Plan instalments" className="lg:col-span-3" d={120}>
          <div className="space-y-[7px] text-[12px]">
            <label className="block">
              <span className="flex justify-between text-muted">
                Property price <b className="text-ink tabular-nums">{formatPKR(price)}</b>
              </span>
              <input type="range" min={2_500_000} max={50_000_000} step={500_000} value={price} onChange={(e) => setPrice(+e.target.value)} className="mt-[4px] w-full accent-[#1875e5]" aria-label="Property price" />
            </label>
            <label className="block">
              <span className="flex justify-between text-muted">
                Down payment <b className="text-ink tabular-nums">{down}% · {formatPKR((price * down) / 100)}</b>
              </span>
              <input type="range" min={10} max={50} step={5} value={down} onChange={(e) => setDown(+e.target.value)} className="mt-[4px] w-full accent-[#1875e5]" aria-label="Down payment percent" />
            </label>
            <div className="flex items-center justify-between rounded-[9px] bg-brand-50 px-[10px] py-[7px]">
              <span className="text-ink/75">{months} monthly instalments</span>
              <b className="text-[13.5px] text-brand-700 tabular-nums">{formatPKR(monthly)}</b>
            </div>
          </div>
        </ToolCard>

        {/* whatsapp alerts */}
        <ToolCard icon={BellRing} title="WhatsApp price alerts" sub="New listings the moment they go live" href="/properties/buy" cta="Create a price alert" className="lg:col-span-3" d={180}>
          <div className="rounded-[12px] bg-[linear-gradient(160deg,#e9f8ef,#f5fbf7)] p-[10px]">
            <div className="rounded-[10px] bg-white p-[9px] shadow-[0_4px_14px_rgba(11,31,68,0.08)]">
              <div className="flex items-center gap-[6px] text-[11px] text-muted">
                <span className="grid size-[18px] place-items-center rounded-full bg-[#1faa53] text-white">
                  <WhatsAppIcon className="size-[11px]" />
                </span>
                <b className="text-ink">Zamulk Alerts</b> · now
              </div>
              <p className="mt-[5px] text-[12px] leading-snug text-ink">
                New <b>10 marla house</b> in DHA Phase 2 · <b className="text-brand-700">PKR 2.4 Cr</b>
              </p>
              <p className="text-[11px] text-muted">Verified today · 3 photos</p>
            </div>
            <div className="mt-[6px] rounded-[10px] bg-white/70 p-[8px] text-[11px] text-muted">Price drop: 1 kanal plot, Bahria Ph 8 · −6%</div>
          </div>
        </ToolCard>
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
