"use client";

import { useState } from "react";
import { BadgeCheck, Camera, Check, Heart, Share2, ShieldCheck } from "lucide-react";
import { HomeCard } from "../home/HomeListings";
import { HomeHead } from "../home/Discover";
import { freshness, type Listing } from "@/lib/listings";
import { RATES_NOTE, pkr, rateFor } from "@/lib/rates";
import { slugify } from "@/lib/search";
import { shortlist, useShortlist } from "@/lib/shortlist";

export function TopActions({ id }: { id: string }) {
  const saved = useShortlist().saved.includes(id);
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-wrap gap-[8px] lg:gap-[10px]">
      <button onClick={() => shortlist.toggleSaved(id)} aria-pressed={saved} className="action-btn">
        <Heart key={String(saved)} className={`size-[16px] ${saved ? "heart-pop fill-[#ff4d6d] text-[#ff4d6d]" : ""}`} /> {saved ? "Saved" : "Save"}
      </button>
      <button
        onClick={() => {
          navigator.clipboard?.writeText(window.location.href).catch(() => {});
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1800);
        }}
        className="action-btn relative"
      >
        {copied ? <Check className="size-[16px] text-verified" strokeWidth={2.6} /> : <Share2 className="size-[16px]" />} {copied ? "Link copied" : "Share"}
      </button>
    </div>
  );
}

/** What Zamulk has checked, in one line each. */
export function Verified({ hours, agency }: { hours: number; agency: string }) {
  const rows = [
    [ShieldCheck, "Available", freshness(hours)],
    [Camera, "Photos checked", "Taken at this property"],
    [BadgeCheck, "Verified agent", agency],
  ] as const;
  return (
    <ul className="grid gap-[14px] rounded-[16px] bg-[#EFFAF4] p-[16px] sm:grid-cols-3 lg:px-[22px]">
      {rows.map(([I, t, sub]) => (
        <li key={t} className="flex items-center gap-[11px]">
          <I className="size-[22px] shrink-0 text-verified-dark" strokeWidth={1.8} />
          <span className="min-w-0 leading-snug">
            <span className="block text-[14px] font-semibold text-ink">{t}</span>
            <span className="block truncate text-[12.5px] text-muted">{sub}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** This property's price per marla beside the usual one for its society or city, from Zamulk's rates. */
export function PriceCheck({ l }: { l: Listing }) {
  const deal = l.purpose === "rent" ? "rent" : l.type === "Plot" ? "plots" : "homes";
  const r = l.type === "House" || (l.type === "Plot" && deal === "plots") ? rateFor(slugify(l.city), l.society, deal) : null;
  if (!r) return null;
  const mine = l.price / l.marla;
  const max = Math.max(mine, r.v);
  const gap = Math.round((mine / r.v - 1) * 100);
  const rows = [["This property", mine, "#1875e5"], [r.of, r.v, "#a9bfdb"]] as const;
  return (
    <section>
      <h2 className="text-[18px] font-semibold text-ink">Is the price fair?</h2>
      <p className="mt-[6px] text-[14.5px] text-ink">
        {Math.abs(gap) < 5 ? <>About the usual price for {r.of}.</> : <><b className="font-semibold">{Math.abs(gap)}% {gap < 0 ? "below" : "above"}</b> the usual price for {r.of}.</>}
      </p>
      <dl className="mt-[14px] max-w-[560px] space-y-[10px]">
        {rows.map(([name, v, fill]) => (
          <div key={name} className="grid grid-cols-[minmax(96px,150px)_minmax(0,1fr)_auto] items-center gap-[12px] text-[13.5px]">
            <dt className="truncate text-ink">{name}</dt>
            <dd className="h-[14px]"><span className="block h-full rounded-r-[4px]" style={{ width: `${(v / max) * 100}%`, background: fill }} /></dd>
            <dd className="font-semibold text-ink tabular-nums">{pkr(v)}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-[10px] text-[12px] text-muted">{deal === "rent" ? "Rent" : "Price"} per marla. {RATES_NOTE}</p>
    </section>
  );
}

export function SimilarHomes({ items, href }: { items: Listing[]; href: string }) {
  return (
    <section className="mt-[40px] lg:mt-[56px]">
      <HomeHead title="Similar properties" href={href} cta="See more" />
      <div className="mt-[16px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 lg:grid-cols-4 lg:gap-[18px]">
        {items.map((l, i) => (
          <HomeCard key={l.id} l={l} i={i} />
        ))}
      </div>
    </section>
  );
}
