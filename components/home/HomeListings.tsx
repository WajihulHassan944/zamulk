"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { BadgeCheck, Heart, Scale } from "lucide-react";
import { Face } from "../agents/Face";
import { CitySelect } from "../search/Places";
import { VerifiedMark } from "../VerifiedMark";
import { HomeHead, SEC } from "./Discover";
import { agentFor } from "@/lib/agents";
import { kindOf } from "@/lib/kinds";
import { formatPKR, pickedListings, whenOf, type Listing } from "@/lib/listings";
import { useLocations } from "@/lib/locations";
import { EMPTY, closestTo, search, searchHref } from "@/lib/search";
import { CITY_RATES } from "@/lib/rates";
import { shortlist, useShortlist } from "@/lib/shortlist";
import { townName } from "@/lib/towns";

/** Photo, price, place, size and the agent. Used by the homepage and the saved list in the dashboard. */
export function HomeCard({ l }: { l: Listing; i?: number }) {
  const mine = useShortlist();
  const saved = mine.saved.includes(l.id);
  const on = mine.compare.includes(l.id);
  const a = agentFor(l);
  const place = `${l.society}, ${l.city}`;
  const specs = [l.beds > 0 ? `${l.beds} bed · ${l.baths} bath` : null, l.area, kindOf(l.kind)!.label].filter(Boolean).join(" · ");
  return (
    <article className="list-card group relative flex flex-col overflow-hidden rounded-[16px] bg-white ring-1 ring-line">
      <div className="relative aspect-[3/2] overflow-hidden">
        <Image src={l.img} alt={`${l.title}, ${place}`} fill sizes="(min-width: 1024px) 330px, (min-width: 640px) 45vw, 92vw" className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]" />
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-[56px] bg-[linear-gradient(180deg,transparent,rgb(14_23_38/0.38))]" />
        <VerifiedMark verified={l.verified} className="absolute top-[11px] left-[11px]" />
          <button onClick={() => shortlist.toggleCompare(l.id)} aria-pressed={on} aria-label={on ? "Remove from compare" : "Add to compare"} title={on ? "Comparing" : "Compare"} className={`absolute top-[10px] right-[10px] z-[2] grid size-[32px] place-items-center rounded-full shadow-soft transition ${on ? "bg-brand-600 text-white" : "bg-white/95 text-ink hover:text-brand-600"}`}>
            <Scale className="size-[15px]" strokeWidth={2.1} />
          </button>
        <button onClick={() => shortlist.toggleSaved(l.id)} aria-pressed={saved} aria-label={saved ? "Remove from saved" : "Save listing"} className="absolute right-[10px] bottom-[10px] z-[2] grid size-[34px] place-items-center text-white drop-shadow-[0_1px_3px_rgb(0_0_0/0.45)] transition hover:scale-110">
          <Heart key={String(saved)} className={`size-[22px] ${saved ? "heart-pop fill-[#ff4d6d] text-[#ff4d6d]" : ""}`} strokeWidth={2} />
        </button>
        <span className="absolute bottom-[12px] left-[12px] text-[12px] font-medium text-white">{whenOf(l)}</span>
      </div>
      <div className="flex flex-1 flex-col px-[15px] pt-[13px] pb-[14px]">
        <Link href={l.path} className="truncate text-[15px] leading-[1.4] font-medium text-ink after:absolute after:inset-0 after:content-[''] group-hover:text-brand-700">
          {l.title}
        </Link>
        <div className="mt-[7px] truncate text-[13px] text-muted">{place}</div>
        <div className="mt-[4px] truncate text-[12.5px] text-[#3d4b60]">{specs}</div>
        <div className="mt-auto flex items-center justify-between gap-[10px] pt-[14px]">
          <span className="font-display text-[19px] leading-none font-bold tracking-[-0.02em] whitespace-nowrap text-ink lg:text-[20px]">
            {formatPKR(l.price)}
            {l.purpose === "rent" && <span className="ml-[3px] text-[12px] font-medium text-muted">/mo</span>}
          </span>
          {/* agent */}
          <span className="relative z-[2] flex min-w-0 items-center gap-[7px] rounded-full bg-[linear-gradient(90deg,#f1f6ff,#f6fbf8)] py-[4px] pr-[10px] pl-[4px]" title={`${a.name}, ${l.agency}`}>
            <span className="relative size-[26px] shrink-0">
              <span className="absolute inset-0 overflow-hidden rounded-full">
                <Face name={a.name} photo={a.photo} sizes="26px" className="text-[9.5px]" />
              </span>
              {a.verified && <BadgeCheck className="absolute -right-[3px] -bottom-[3px] size-[13px] fill-brand-600 text-white" />}
            </span>
            <span className="min-w-0 leading-[1.15]">
              <span className="block truncate text-[11.5px] font-semibold text-ink">{a.name.split(" ")[0]}</span>
              <span className="block truncate text-[10.5px] text-muted">replies ~{l.replyMins}m</span>
            </span>
          </span>
        </div>
      </div>
    </article>
  );
}

const SHOWN = 8;

/** The newest verified homes, for sale or for rent, in every city or one. */
export function HomeListings() {
  const [purpose, setPurpose] = useState<"buy" | "rent">("buy");
  const [city, setCity] = useState("");
  // Checked homes only, the ones we picked by hand first.
  useLocations();
  const all = search(purpose, { ...EMPTY, city, status: "verified" });
  const list = [...all.filter((l) => pickedListings.includes(l)), ...all.filter((l) => !pickedListings.includes(l))];
  const other = !!city && !CITY_RATES.some((c) => c.slug === city);
  const chip = (on: boolean) => `h-[36px] shrink-0 rounded-full border px-[15px] text-[13.5px] transition ${on ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-line bg-white text-ink/80 hover:border-brand-400"}`;
  return (
    <section id="buy" className={`${SEC} pt-[20px] lg:pt-[28px]`}>
      <HomeHead title={purpose === "buy" ? "Verified homes for sale" : "Verified homes for rent"} href={searchHref(purpose, { city, status: "verified" })} cta="See all" />
      <div className="mt-[14px] flex flex-col gap-[10px] sm:flex-row sm:items-center sm:gap-[16px]">
        <div className="flex shrink-0 rounded-full bg-page p-[4px] sm:w-[200px]" role="group" aria-label="For sale or for rent">
          {([["buy", "For sale"], ["rent", "For rent"]] as const).map(([v, l]) => (
            <button key={v} onClick={() => setPurpose(v)} aria-pressed={purpose === v} className={`h-[34px] flex-1 rounded-full text-[13.5px] font-medium transition ${purpose === v ? "bg-white text-ink shadow-soft" : "text-ink/60 hover:text-ink"}`}>
              {l}
            </button>
          ))}
        </div>
        <div className="swipe-row -mx-[16px] flex gap-[8px] overflow-x-auto px-[16px] sm:mx-0 sm:px-0">
          {[{ slug: "", name: "All cities" }, ...CITY_RATES].map((c) => (
            <button key={c.slug} onClick={() => setCity(c.slug)} aria-pressed={city === c.slug} className={chip(city === c.slug)}>
              {c.name}
            </button>
          ))}
        </div>
        {/* Every other city, by typing its name */}
        <CitySelect value={other ? city : ""} onChange={setCity} names={{ "": "Other city" }} className="max-sm:w-full sm:w-[176px] sm:shrink-0" buttonClass={`flex h-[40px] w-full items-center gap-[8px] rounded-full border px-[15px] text-left text-[13.5px] transition sm:h-[36px] ${other ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-line bg-white text-ink/80 hover:border-brand-400"}`} menuClass="sm:right-0 sm:left-auto" />
      </div>
      {!list.length && (
        <div className="pop-in mt-[16px] rounded-[16px] bg-page px-[20px] py-[26px] text-center">
          <p className="text-[15px] font-semibold text-ink">No verified homes for {purpose === "buy" ? "sale" : "rent"} in {townName(city)} yet</p>
          <p className="mt-[4px] text-[14px] text-muted">The closest cities that have some:</p>
          <div className="mt-[12px] flex flex-wrap justify-center gap-[8px]">
            {closestTo(city).map((c) => (
              <button key={c.slug} type="button" onClick={() => setCity(c.slug)} className={chip(false)}>
                {c.name}
              </button>
            ))}
          </div>
        </div>
      )}
      <div key={`${purpose}-${city}`} className="pop-in mt-[16px] swipe-row -mx-[16px] flex gap-[12px] overflow-x-auto px-[16px] [scroll-padding-inline:16px] pb-[4px] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4 lg:gap-[18px]">
        {list.slice(0, SHOWN).map((l, i) => (
          <div key={l.id} className={`max-sm:w-[80%] max-sm:shrink-0 ${i > 3 ? "max-sm:hidden" : ""}`}>
            <HomeCard l={l} />
          </div>
        ))}
      </div>
    </section>
  );
}
