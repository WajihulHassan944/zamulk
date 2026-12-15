"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, BadgeCheck, BedDouble, ChevronLeft, ChevronRight, Heart, LocateFixed, MapPin, RotateCw, Ruler, Scale, Send } from "lucide-react";
import { ContactButtons } from "../LeadGate";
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
  return (
    <article className="card hover-lift img-zoom relative flex w-[80%] max-w-[320px] shrink-0 snap-start flex-col overflow-hidden sm:w-[46%] lg:w-[calc((100%-66px)/4)] lg:max-w-none">
      <div className="relative h-[180px] overflow-hidden lg:h-[200px]">
        <Image src={l.img} alt={`${l.title}, ${c.place}`} fill sizes="(min-width: 1024px) 330px, 80vw" className="object-cover" />
        {l.tour && (
          <span className="absolute top-[12px] left-[12px] inline-flex h-[28px] items-center gap-[5px] rounded-full bg-white px-[10px] text-[12.5px] font-semibold text-ink shadow-soft">
            <RotateCw className="size-[13px] text-brand-600" strokeWidth={2.6} /> 360° Tour
          </span>
        )}
        <div className="absolute top-[10px] right-[10px] z-[2] flex gap-[6px]">
          {c.compare && (
            <button onClick={() => shortlist.toggleCompare(l.id)} aria-pressed={on} aria-label={on ? "Remove from compare" : "Add to compare"} title={on ? "Comparing" : "Compare"} className={`grid size-[34px] place-items-center rounded-full backdrop-blur transition ${on ? "bg-brand-600 text-white" : "bg-black/30 text-white hover:bg-black/45"}`}>
              <Scale className="size-[16px]" strokeWidth={2.2} />
            </button>
          )}
          <button onClick={() => setSaved((s) => !s)} aria-pressed={saved} aria-label={saved ? "Remove from saved" : "Save listing"} className="grid size-[34px] place-items-center rounded-full bg-black/30 text-white backdrop-blur transition hover:bg-black/45">
            <Heart key={String(saved)} className={`size-[17px] ${saved ? "heart-pop fill-[#ff4d6d] text-[#ff4d6d]" : ""}`} strokeWidth={2} />
          </button>
        </div>
        <span className="absolute bottom-[10px] left-[10px] inline-flex h-[26px] items-center rounded-full bg-verified-dark/95 px-[10px] text-[12px] font-medium text-white shadow-soft">
          Verified · {freshness(l.confirmedHours).replace("Confirmed ", "")}
        </span>
      </div>
      <div className="flex flex-1 flex-col px-[14px] pt-[12px] pb-[14px]">
        <Link href={c.href} className="font-display text-[18px] font-bold tracking-[-0.02em] text-ink after:absolute after:inset-0 after:content-[''] lg:text-[19px]">
          {formatPKR(l.price)}
          {l.purpose === "rent" && <span className="ml-1 text-[13px] font-semibold text-muted">/ month</span>}
        </Link>
        <div className="mt-[6px] flex items-center gap-[6px] text-[13.5px] text-[#3d4b60]">
          <MapPin className="size-[15px] shrink-0" strokeWidth={2} />
          <span className="truncate">{c.place}</span>
        </div>
        <div className="mt-[6px] flex items-center gap-[12px] text-[13px] text-[#3d4b60]">
          {l.beds > 0 && (
            <span className="flex items-center gap-[5px]">
              <BedDouble className="size-[15px]" strokeWidth={1.8} /> {l.beds} Bed · {l.baths} Bath
            </span>
          )}
          <span className="flex items-center gap-[5px]">
            <Ruler className="size-[14px]" strokeWidth={1.8} /> {l.area}
          </span>
        </div>
        {/* agent profile */}
        <div className="relative z-[2] mt-[12px] flex items-center gap-[10px] border-t border-line pt-[10px]">
          <span className="relative size-[36px] shrink-0">
            <Image src={a.photo} alt={a.name} fill sizes="36px" className="rounded-full object-cover" />
            <BadgeCheck className="absolute -right-[3px] -bottom-[3px] size-[16px] fill-brand-600 text-white" />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-[13px] font-semibold text-ink">{a.name}</span>
            <span className="block truncate text-[12px] text-muted">
              {l.agency} · replies ~{l.replyMins} min
            </span>
          </span>
        </div>
        <ContactButtons id={l.id} agency={l.agency} title={l.title} size="sm" className="mt-[10px]" />
      </div>
    </article>
  );
}

function Rail({ cards }: { cards: Card[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const by = (d: number) => ref.current?.scrollBy({ left: d * (ref.current.clientWidth * 0.9), behavior: "smooth" });
  return (
    <div className="relative">
      <div ref={ref} className="swipe-row -mx-[16px] flex snap-x gap-[14px] overflow-x-auto scroll-smooth px-[16px] pt-[2px] pb-[14px] sm:-mx-[24px] sm:px-[24px] lg:mx-0 lg:gap-[22px] lg:px-[2px]">
        {cards.map((c, i) => (
          <HomeCard key={`${c.l.id}-${c.place}`} c={c} i={i} />
        ))}
      </div>
      {cards.length > 4 && (
        <>
          <button onClick={() => by(-1)} aria-label="Previous listings" className="absolute top-[86px] -left-[16px] hidden size-[42px] place-items-center rounded-full border border-line bg-white shadow-float transition hover:text-brand-600 lg:grid">
            <ChevronLeft className="size-[20px]" />
          </button>
          <button onClick={() => by(1)} aria-label="More listings" className="absolute top-[86px] -right-[16px] hidden size-[42px] place-items-center rounded-full border border-line bg-white shadow-float transition hover:text-brand-600 lg:grid">
            <ChevronRight className="size-[20px]" />
          </button>
        </>
      )}
    </div>
  );
}

const real = (l: Listing): Card => ({ l, href: l.path, place: `${l.block}, ${l.society}`, compare: true });

/** 1 · Verified listings */
export function VerifiedListings() {
  return (
    <section id="buy" className={`${SEC} pt-[44px] lg:pt-[58px]`}>
      <HomeHead eyebrow="New & verified" title="Verified listings, fresh this week" sub="Every home here was re-confirmed by its agency in the last few days. Tap the scale icon to compare." href={BUY} cta="Browse all" />
      <div className="mt-[16px] lg:mt-[22px]">
        <Rail cards={byPurpose("buy").map(real)} />
      </div>
    </section>
  );
}

/** 2 · Rentals by city: "Property for rent in Lahore", then the areas inside it. */
export function RentByCity() {
  const tabs = CITIES.slice(0, 5);
  const [city, setCity] = useState("rawalpindi");
  const c = CITIES.find((x) => x.slug === city)!;
  const socs = SOCIETIES.filter((s) => s.city === city);
  const cards: Card[] = byPurpose("rent").map((l, i) => {
    if (city === "rawalpindi") return real(l);
    const s = socs[i % Math.max(1, socs.length)];
    return { l, href: `/${city}/${l.type === "Apartment" ? "flat" : l.type === "Commercial" ? "shop" : "house"}-for-rent`, place: `${s ? s.name : c.name}, ${c.name}`, compare: false };
  });
  return (
    <section className={`${SEC} pt-[40px] lg:pt-[54px]`}>
      <HomeHead eyebrow="Rental listings" title={<>Property for rent in <span className="text-brand-600">{c.name}</span></>} href={`/${city}/house-for-rent`} cta={`All rentals in ${c.name}`} />
      <div className="swipe-row mt-[14px] flex gap-[8px] overflow-x-auto pb-[2px]">
        {tabs.map((t) => (
          <button key={t.slug} onClick={() => setCity(t.slug)} aria-pressed={city === t.slug} className={`h-[36px] shrink-0 rounded-full border px-[16px] text-[13.5px] font-semibold transition ${city === t.slug ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-white text-ink hover:border-brand-300"}`}>
            {t.name}
          </button>
        ))}
      </div>
      <div key={city} className="pop-in mt-[14px]">
        <Rail cards={cards} />
      </div>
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
    <section className={`${SEC} pt-[40px] lg:pt-[54px]`}>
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
