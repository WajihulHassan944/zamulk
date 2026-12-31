"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, Map as MapIcon, Search } from "lucide-react";
import { useState } from "react";
import { LocationBox } from "../search/LocationBox";
import { Crumbs } from "./kit";
import { TONE } from "../home/tones";
import type { Purpose } from "@/lib/listings";
import { EMPTY, mapHref, searchHref, type Query } from "@/lib/search";

const tab = (on: boolean) => `h-[38px] rounded-full px-[22px] text-[14.5px] font-medium transition ${on ? "bg-white text-ink shadow-soft" : "text-ink/60 hover:text-ink"}`;

function BuyRent({ value, onChange }: { value: Purpose; onChange: (p: Purpose) => void }) {
  return (
    <div role="group" aria-label="Buy or rent" className="flex shrink-0 rounded-full bg-page p-[4px]">
      {(["buy", "rent"] as const).map((p) => (
        <button key={p} type="button" aria-pressed={value === p} onClick={() => onChange(p)} className={tab(value === p)}>
          {p === "buy" ? "Buy" : "Rent"}
        </button>
      ))}
    </div>
  );
}

/** The top of a city's page: its name, a search that already knows the city, a few plain numbers and one good photo. */
export function CityHero({ slug, name, blurb, photo, shows, facts }: { slug: string; name: string; blurb: string; photo: string; /** the place in the photo */ shows?: string; facts: [string, string][] }) {
  const router = useRouter();
  const [purpose, setPurpose] = useState<Purpose>("buy");
  const [q, setQ] = useState<Query>({ ...EMPTY, city: slug });
  return (
    <section className="mx-auto max-w-[1440px] px-[18px] pt-[20px] sm:px-[32px] lg:px-[44px] lg:pt-[30px]">
      <Crumbs items={[["All cities", "/all-cities"], [name]]} />
      <div className="mt-[16px] grid gap-[24px] lg:mt-[20px] lg:grid-cols-[1.08fr_1fr] lg:gap-[52px]">
        <div className="flex flex-col justify-center lg:py-[14px]">
          <h1 className="font-display text-[34px] leading-[1.06] font-bold tracking-[-0.02em] text-ink sm:text-[42px] lg:text-[52px]">
            Property in <span className="text-brand-600">{name}</span>
          </h1>
          <p className="mt-[12px] max-w-[520px] text-[15px] leading-relaxed text-muted lg:text-[16.5px]">{blurb}</p>
          <form
            onSubmit={(e) => (e.preventDefault(), router.push(searchHref(purpose, q)))}
            className="relative z-[5] mt-[22px] rounded-[18px] bg-white p-[12px] shadow-[0_1px_2px_rgb(15_42_82/0.06),0_18px_44px_-22px_rgb(15_42_82/0.35)] ring-1 ring-line lg:p-[14px]"
          >
            <div className="flex items-center justify-between gap-[10px]">
              <BuyRent value={purpose} onChange={setPurpose} />
              <Link href={mapHref(purpose, q)} className="flex h-[38px] items-center gap-[7px] rounded-full px-[12px] text-[13.5px] font-semibold text-brand-600 transition hover:bg-brand-50">
                <MapIcon className="size-[16px]" strokeWidth={1.9} /> On the map
              </Link>
            </div>
            <div className="mt-[10px] flex flex-col gap-[10px] sm:flex-row">
              <LocationBox purpose={purpose} q={q} set={(n) => setQ((was) => ({ ...was, ...n }))} className="flex-1 [&>div:first-child]:h-[48px]" />
              <button type="submit" className="btn-primary flex h-[48px] items-center justify-center gap-[8px] rounded-[11px] px-[26px] text-[15px] font-semibold">
                <Search className="size-[17px]" strokeWidth={2.2} /> Search
              </button>
            </div>
          </form>
          {facts.length > 0 && (
            <dl className="mt-[22px] grid grid-cols-2 gap-y-[16px] sm:flex sm:gap-0">
              {facts.map(([n, what]) => (
                <div key={what} className="flex flex-col-reverse sm:border-l sm:border-line sm:px-[22px] sm:first:border-0 sm:first:pl-0">
                  <dt className="text-[13px] text-muted">{what}</dt>
                  <dd className="font-display text-[21px] leading-[1.25] font-bold whitespace-nowrap text-ink tabular-nums">{n}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        <div className="relative aspect-[3/2] overflow-hidden rounded-[22px] bg-page max-lg:order-first lg:aspect-auto lg:min-h-[430px]">
          <Image src={photo} alt={shows ?? name} fill priority sizes="(min-width: 1024px) 640px, 100vw" className="hero-settle object-cover" />
          {shows && <span className="absolute bottom-[14px] left-[14px] rounded-full bg-white/92 px-[12px] py-[5px] text-[12.5px] font-medium text-ink shadow-soft">{shows}</span>}
        </div>
      </div>
    </section>
  );
}

const ART: Record<string, { img: string; tone: string }> = {
  house: { img: "house", tone: TONE.sky.bg },
  plot: { img: "plot", tone: TONE.mint.bg },
  flat: { img: "flats", tone: TONE.rose.bg },
  shop: { img: "shop", tone: TONE.sand.bg },
  farmhouse: { img: "farmhouse", tone: TONE.lilac.bg },
};
export type TypeCount = { slug: string; plural: string; buy: number; rent: number };

/** What there is in the city, by kind and with real counts. The five everyone asks for have pictures; the rest are a tap away. */
export function CityTypes({ city, name, types }: { city: string; name: string; types: TypeCount[] }) {
  const [purpose, setPurpose] = useState<Purpose>("buy");
  const [all, setAll] = useState(false);
  const shown = types.filter((t) => purpose === "buy" || t.slug !== "plot").sort((a, b) => b[purpose] - a[purpose]);
  const big = shown.filter((t) => ART[t.slug] && (t[purpose] > 0 || t.slug !== "farmhouse")).slice(0, 5);
  const rest = shown.filter((t) => !big.includes(t));
  const href = (slug: string) => `/${city}/${slug}-for-${purpose === "buy" ? "sale" : "rent"}`;
  const n = (t: TypeCount) => (t[purpose] ? t[purpose].toLocaleString("en-PK") : "None yet");
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-[14px]">
        <h2 className="font-display text-[22px] leading-[1.15] font-bold text-ink lg:text-[27px]">What are you looking for in {name}?</h2>
        <BuyRent value={purpose} onChange={setPurpose} />
      </div>
      <div key={purpose} className={`pop-in mt-[18px] grid grid-cols-2 gap-[10px] sm:grid-cols-3 lg:gap-[16px] ${big.length > 4 ? "lg:grid-cols-5" : "lg:grid-cols-4"}`}>
        {big.map((t) => (
          <Link key={t.slug} href={href(t.slug)} className={`type-tile group flex flex-col rounded-[18px] px-[14px] pt-[16px] pb-[14px] transition hover:shadow-soft max-sm:odd:last:col-span-2 lg:px-[18px] lg:pt-[20px] lg:pb-[18px] ${ART[t.slug].tone}`}>
            <span className="relative block h-[84px] w-full lg:h-[112px]">
              <Image src={`/img/mini/type-${ART[t.slug].img}.webp`} alt="" fill sizes="220px" className="type-mini object-contain" />
            </span>
            <span className="mt-[14px] flex items-baseline justify-between gap-[8px]">
              <span className="text-[15.5px] font-semibold text-ink group-hover:text-brand-700 lg:text-[17px]">{t.plural}</span>
              <span className="text-[13.5px] text-ink/65 tabular-nums">{n(t)}</span>
            </span>
          </Link>
        ))}
      </div>
      <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="mt-[14px] flex h-[42px] items-center gap-[7px] text-[14px] font-semibold text-brand-600 hover:underline">
        {all ? "Fewer types" : "Offices, warehouses, land and more"} <ChevronDown className={`size-[16px] transition-transform ${all ? "rotate-180" : ""}`} />
      </button>
      {/* Kept in the page when closed, so search engines still find these pages */}
      <div hidden={!all}>
        <div className="flex flex-wrap gap-[8px] pt-[4px]">
          {rest.map((t) => (
            <Link key={t.slug} href={href(t.slug)} className="flex h-[42px] items-center gap-[8px] rounded-full border border-line px-[16px] text-[14px] text-ink transition hover:border-brand-400 hover:text-brand-700">
              {t.plural} <span className="text-[12.5px] text-muted tabular-nums">{n(t)}</span>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
