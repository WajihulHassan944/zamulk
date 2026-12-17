"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, BadgeCheck, ChevronLeft, ChevronRight, Clock, Heart, LocateFixed, MapPin, Scale, Send, Tag, Zap } from "lucide-react";
import { HomeHead, SEC } from "./Discover";
import { brokers } from "@/lib/agents";
import { byPurpose, formatPKR, freshness, type Listing } from "@/lib/listings";
import { CITIES, SOCIETIES, societyPath } from "@/lib/places";
import { BUY } from "@/lib/routes";
import { shortlist, useShortlist } from "@/lib/shortlist";

type Card = { l: Listing; href: string; place: string; compare: boolean };

const agentFor = (l: Listing, i: number) => brokers.find((b) => b.agency === l.agency) ?? brokers[i % brokers.length];

function HomeCard({ c, i }: { c: Card; i: number }) {
  const { l } = c;
  const { compare } = useShortlist();
  const [saved, setSaved] = useState(false);
  const on = compare.includes(l.id);
  const a = agentFor(l, i);
  const badge = l.tour ? "360° tour" : (l.tags[0] ?? l.type);
  const specs = [l.beds > 0 ? `${l.beds} bed · ${l.baths} bath` : null, l.area, badge === l.type ? null : l.type].filter(Boolean).join(" · ");
  return (
    <article className="list-card group relative flex w-[78%] max-w-[330px] shrink-0 snap-start flex-col overflow-hidden rounded-[18px] bg-white ring-1 ring-line sm:w-[44%] lg:w-[calc((100%-4*20px)/4.3)] lg:max-w-none">
      <div className="relative h-[184px] overflow-hidden lg:h-[196px]">
        <Image src={l.img} alt={`${l.title}, ${c.place}`} fill sizes="(min-width: 1024px) 330px, 80vw" className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]" />
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-[56px] bg-[linear-gradient(180deg,transparent,rgb(14_23_38/0.38))]" />
        <span className="absolute top-[12px] left-[12px] rounded-[7px] bg-brand-600 px-[8px] py-[4px] text-[11px] font-semibold tracking-[0.06em] text-white uppercase">{badge}</span>
        {c.compare && (
          <button onClick={() => shortlist.toggleCompare(l.id)} aria-pressed={on} aria-label={on ? "Remove from compare" : "Add to compare"} title={on ? "Comparing" : "Compare"} className={`absolute top-[10px] right-[10px] z-[2] grid size-[32px] place-items-center rounded-full shadow-soft transition ${on ? "bg-brand-600 text-white" : "bg-white/95 text-ink hover:text-brand-600"}`}>
            <Scale className="size-[15px]" strokeWidth={2.1} />
          </button>
        )}
        <button onClick={() => setSaved((s) => !s)} aria-pressed={saved} aria-label={saved ? "Remove from saved" : "Save listing"} className="absolute right-[10px] bottom-[10px] z-[2] grid size-[34px] place-items-center text-white drop-shadow-[0_1px_3px_rgb(0_0_0/0.45)] transition hover:scale-110">
          <Heart key={String(saved)} className={`size-[22px] ${saved ? "heart-pop fill-[#ff4d6d] text-[#ff4d6d]" : ""}`} strokeWidth={2} />
        </button>
        <span className="absolute bottom-[12px] left-[12px] inline-flex items-center gap-[5px] text-[12px] font-medium text-white">
          <BadgeCheck className="size-[15px] fill-verified text-white" strokeWidth={2} /> Verified · {freshness(l.confirmedHours).replace("Confirmed ", "")}
        </span>
      </div>
      <div className="flex flex-1 flex-col px-[15px] pt-[13px] pb-[14px]">
        <Link href={c.href} className="line-clamp-2 min-h-[42px] text-[15px] leading-[1.4] font-semibold text-ink after:absolute after:inset-0 after:content-[''] group-hover:text-brand-700">
          {l.title}
        </Link>
        <div className="mt-[7px] truncate text-[13px] text-muted">{c.place}</div>
        <div className="mt-[4px] truncate text-[12.5px] text-[#3d4b60]">{specs}</div>
        <div className="mt-auto flex items-center justify-between gap-[10px] pt-[14px]">
          <span className="font-display text-[19px] leading-none font-bold tracking-[-0.02em] whitespace-nowrap text-ink lg:text-[20px]">
            {formatPKR(l.price)}
            {l.purpose === "rent" && <span className="ml-[3px] text-[12px] font-medium text-muted">/mo</span>}
          </span>
          {/* agent */}
          <span className="relative z-[2] flex min-w-0 items-center gap-[7px] rounded-full bg-[linear-gradient(90deg,#f1f6ff,#f6fbf8)] py-[4px] pr-[10px] pl-[4px]" title={`${a.name}, ${l.agency}`}>
            <span className="relative size-[26px] shrink-0">
              <Image src={a.photo} alt={a.name} fill sizes="26px" className="rounded-full object-cover" />
              <BadgeCheck className="absolute -right-[3px] -bottom-[3px] size-[13px] fill-brand-600 text-white" />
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

function Rail({ cards }: { cards: Card[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const by = (d: number) => ref.current?.scrollBy({ left: d * (ref.current.clientWidth * 0.9), behavior: "smooth" });
  return (
    <div className="relative">
      <div ref={ref} className="swipe-row -mx-[16px] flex snap-x gap-[14px] overflow-x-auto scroll-smooth px-[16px] pt-[2px] pb-[14px] sm:-mx-[24px] sm:px-[24px] lg:mx-0 lg:gap-[20px] lg:px-[2px]">
        {cards.map((c, i) => (
          <HomeCard key={`${c.l.id}-${c.place}`} c={c} i={i} />
        ))}
      </div>
      {cards.length > 4 && (
        <>
          <button onClick={() => by(-1)} aria-label="Previous listings" className="absolute top-[98px] -left-[16px] hidden size-[42px] place-items-center rounded-full border border-line bg-white shadow-float transition hover:text-brand-600 lg:grid">
            <ChevronLeft className="size-[20px]" />
          </button>
          <button onClick={() => by(1)} aria-label="More listings" className="absolute top-[98px] -right-[16px] hidden size-[42px] place-items-center rounded-full border border-line bg-white shadow-float transition hover:text-brand-600 lg:grid">
            <ChevronRight className="size-[20px]" />
          </button>
        </>
      )}
    </div>
  );
}

const real = (l: Listing): Card => ({ l, href: l.path, place: `${l.block}, ${l.society}`, compare: true });

/** 1 · Verified listings */
const SORTS = [
  { k: "fresh", label: "Fresh this week", icon: Clock, by: (a: Listing, b: Listing) => a.confirmedHours - b.confirmedHours },
  { k: "value", label: "Best value per marla", icon: Tag, by: (a: Listing, b: Listing) => a.price / a.marla - b.price / b.marla },
  { k: "reply", label: "Quickest reply", icon: Zap, by: (a: Listing, b: Listing) => a.replyMins - b.replyMins },
] as const;

const chip = (on: boolean) => `flex h-[40px] shrink-0 items-center gap-[7px] rounded-[11px] px-[15px] text-[14px] font-medium transition ${on ? "bg-brand-600 text-white shadow-[0_6px_16px_-8px_rgb(24_117_229/0.7)]" : "bg-white text-ink ring-1 ring-line hover:ring-brand-600/40"}`;

/** Homes for sale and for rent in one block. Sale sorts three ways; rent goes city by city, then area by area. */
export function HomeListings() {
  const [mode, setMode] = useState<"buy" | "rent">("buy");
  const [sort, setSort] = useState<(typeof SORTS)[number]["k"]>("fresh");
  const [city, setCity] = useState("rawalpindi");
  const buy = mode === "buy";
  const list = byPurpose("buy").slice().sort(SORTS.find((x) => x.k === sort)!.by);
  const c = CITIES.find((x) => x.slug === city)!;
  const socs = SOCIETIES.filter((s) => s.city === city);
  const rentals: Card[] = byPurpose("rent").map((l, i) => {
    if (city === "rawalpindi") return real(l);
    const s = socs[i % Math.max(1, socs.length)];
    return { l, href: `/${city}/${l.type === "Apartment" ? "flat" : l.type === "Commercial" ? "shop" : "house"}-for-rent`, place: `${s ? s.name : c.name}, ${c.name}`, compare: false };
  });
  return (
    <section id="buy" className={`${SEC} sec-gap`}>
      <HomeHead
        eyebrow="New & verified"
        title={buy ? "Verified homes for sale" : <>Property for rent in <span className="text-brand-600">{c.name}</span></>}
        href={buy ? BUY : `/${city}/house-for-rent`}
        cta={buy ? "Browse all" : "All rentals"}
      />
      <div className="mt-[14px] flex flex-col gap-[10px] sm:flex-row sm:items-center sm:gap-[18px] lg:mt-[18px]">
        <div className="flex shrink-0 rounded-full bg-white p-[4px] ring-1 ring-line sm:w-[210px]" role="group" aria-label="For sale or for rent">
          {([["buy", "For sale"], ["rent", "For rent"]] as const).map(([m, l]) => (
            <button key={m} onClick={() => setMode(m)} aria-pressed={mode === m} className={`flex-1 rounded-full py-[7px] text-[13.5px] font-medium transition ${mode === m ? "bg-ink text-white" : "text-ink/65 hover:text-ink"}`}>
              {l}
            </button>
          ))}
        </div>
        <div className="swipe-row -mx-[16px] flex gap-[8px] overflow-x-auto px-[16px] py-[2px] sm:mx-0 sm:px-[2px]">
          {buy
            ? SORTS.map((t) => (
                <button key={t.k} onClick={() => setSort(t.k)} aria-pressed={sort === t.k} className={chip(sort === t.k)}>
                  <t.icon className={`size-[15px] ${sort === t.k ? "text-white" : "text-brand-600"}`} strokeWidth={2} /> {t.label}
                </button>
              ))
            : CITIES.slice(0, 5).map((t) => (
                <button key={t.slug} onClick={() => setCity(t.slug)} aria-pressed={city === t.slug} className={chip(city === t.slug)}>
                  {t.name}
                </button>
              ))}
        </div>
      </div>
      {/* Both lists stay in the page so search engines can read them */}
      <div key={sort} hidden={!buy} className="pop-in mt-[16px] lg:mt-[18px]">
        <Rail cards={list.map(real)} />
      </div>
      <div key={city} hidden={buy} className="pop-in mt-[16px] lg:mt-[18px]">
        <Rail cards={rentals} />
        {socs.length > 0 && (
          <div className="mt-[4px] flex flex-wrap items-center gap-[8px] text-[13px]">
            <span className="font-semibold text-muted">Rent by area:</span>
            {socs.map((s) => (
              <Link key={s.slug} href={societyPath(s)} className="rounded-full border border-line bg-white px-[12px] py-[5px] font-medium text-ink hover:border-brand-300 hover:text-brand-600">
                {s.name}
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

const WANTED = [
  { who: "Usman (Dubai)", need: "10 Marla house", where: "Bahria Town Phase 8", budget: "2 – 2.4 Crore", ago: "12 min ago" },
  { who: "Fatima", need: "2 bed flat for rent", where: "Bahria Heights", budget: "Up to 90K / month", ago: "40 min ago" },
  { who: "Kamran", need: "5 Marla plot, possession", where: "Sector P / Sector F", budget: "80 – 95 Lakh", ago: "1 hour ago" },
  { who: "Sana (Riyadh)", need: "1 Kanal house, basement", where: "Rafi Block", budget: "4 – 5 Crore", ago: "3 hours ago" },
];

/** 3 · Nearby listings (buy, rent and wanted) around the visitor */
export function NearbyListings() {
  const [mode, setMode] = useState<"buy" | "rent" | "wanted">("buy");
  const [near, setNear] = useState("Rawalpindi");
  const [locating, setLocating] = useState(false);
  const locate = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const pts: [string, number, number][] = [["Islamabad", 33.68, 73.05], ["Rawalpindi", 33.6, 73.04], ["Lahore", 31.52, 74.36], ["Karachi", 24.86, 67.01], ["Faisalabad", 31.42, 73.08], ["Multan", 30.2, 71.47], ["Peshawar", 34.01, 71.58]];
        const best = pts.sort((a, b) => Math.hypot(a[1] - coords.latitude, a[2] - coords.longitude) - Math.hypot(b[1] - coords.latitude, b[2] - coords.longitude))[0];
        setNear(best[0]);
        setLocating(false);
      },
      () => setLocating(false),
      { timeout: 8000 },
    );
  };
  const cards = mode === "wanted" ? [] : byPurpose(mode).slice().reverse().map(real);
  return (
    <section className={`${SEC} sec-gap`}>
      <HomeHead eyebrow="Near you" title="Nearby listings" sub={`Homes and requests close to ${near}. Use your location for the most accurate results.`} />
      <div className="mt-[14px] flex flex-wrap items-center gap-[10px]">
        <div className="seg relative grid h-[40px] w-[270px] grid-cols-3 rounded-[11px] border border-line bg-white p-[3px]">
          <span className="seg-thumb absolute top-[3px] bottom-[3px] left-[3px] w-[calc((100%-6px)/3)] rounded-[8px]" style={{ transform: `translateX(${["buy", "rent", "wanted"].indexOf(mode) * 100}%)` }} />
          {(["buy", "rent", "wanted"] as const).map((m) => (
            <button key={m} onClick={() => setMode(m)} aria-pressed={mode === m} className={`relative z-10 text-[13.5px] font-semibold capitalize transition-colors ${mode === m ? "text-white" : "text-ink/80"}`}>
              {m}
            </button>
          ))}
        </div>
        <button onClick={locate} className="flex h-[40px] items-center gap-[7px] rounded-[11px] border border-line bg-white px-[12px] text-[13.5px] font-semibold text-ink transition hover:border-brand-300 hover:text-brand-600">
          <LocateFixed className={`size-[16px] text-brand-600 ${locating ? "animate-spin" : ""}`} /> {locating ? "Finding you…" : `Near ${near}`}
        </button>
      </div>
      <div key={mode} className="pop-in mt-[14px]">
        {mode === "wanted" ? (
          <div className="grid gap-[12px] sm:grid-cols-2 lg:grid-cols-4">
            {WANTED.map((w) => (
              <div key={w.who} className="card flex flex-col p-[16px]">
                <div className="flex items-center justify-between text-[12px] text-muted">
                  <span className="rounded-full bg-[#fff4e5] px-[8px] py-[2px] font-semibold text-[#b45309]">Wanted</span>
                  {w.ago}
                </div>
                <div className="mt-[10px] text-[15.5px] font-bold text-ink">{w.need}</div>
                <div className="mt-[4px] flex items-center gap-[6px] text-[13px] text-[#3d4b60]">
                  <MapPin className="size-[14px]" /> {w.where}
                </div>
                <div className="mt-[4px] text-[13px] text-[#3d4b60]">
                  Budget: <b className="text-ink">{w.budget}</b>
                </div>
                <div className="mt-auto flex items-center justify-between pt-[12px] text-[12.5px] text-muted">
                  {w.who}
                  <Link href="/wanted" className="flex items-center gap-[5px] font-semibold text-brand-600 hover:underline">
                    I have this <ArrowRight className="size-[14px]" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <Rail cards={cards} />
        )}
      </div>
      {mode === "wanted" && (
        <Link href="/wanted#post" className="mt-[14px] inline-flex h-[42px] items-center gap-[8px] rounded-[11px] border border-brand-200 bg-white px-[16px] text-[14px] font-semibold text-brand-600 hover:bg-brand-50">
          <Send className="size-[16px]" /> Post your own Wanted request
        </Link>
      )}
    </section>
  );
}
