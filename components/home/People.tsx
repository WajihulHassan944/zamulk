"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BadgeCheck, ChevronRight, Medal, Pause, Play, Star, Volume2, X } from "lucide-react";
import { HomeHead, SEC } from "./Discover";
import { delay } from "../motion-utils";
import { agencies, brokers } from "@/lib/agents";
import { CONTACT } from "@/lib/site";

const SINCE = [2009, 2013, 2006, 2016, 2011, 2008];
const SERVED = ["5,500+", "2,500+", "21,000+", "1,500+", "3,200+", "8,400+"];

/** Verified agents near the visitor, styled as recognised "Zamulk Preferred" partners. */
export function FeaturedAgents() {
  const row = useRef<HTMLDivElement>(null);
  return (
    <section id="agents" className={`${SEC} pt-[40px] lg:pt-[54px]`}>
      <HomeHead eyebrow="Verified agents" title="Zamulk Preferred agents near you" sub="Agents with verified offices, real reviews and the fastest WhatsApp replies in their area." href="/agents" cta="See all agents" />
      <div className="relative mt-[16px] lg:mt-[22px]">
        <div ref={row} className="swipe-row -mx-[16px] flex snap-x gap-[14px] overflow-x-auto px-[16px] pb-[12px] sm:-mx-[24px] sm:px-[24px] lg:mx-0 lg:gap-[20px] lg:px-[2px]">
          {brokers.map((b, i) => {
            const ag = agencies.find((a) => a.name === b.agency) ?? agencies[i % agencies.length];
            const sale = Math.round(ag.listings * 0.72);
            return (
              <Link key={b.id} href="/agents" data-reveal="soft" style={delay(i * 50)} className="card hover-lift flex w-[84%] max-w-[330px] shrink-0 snap-start flex-col overflow-hidden sm:w-[46%] lg:w-[calc((100%-60px)/4)] lg:max-w-none">
                <div className="flex items-center gap-[12px] bg-[linear-gradient(100deg,#e6f1fe,#eef7ff)] px-[14px] py-[12px]">
                  <span className="relative size-[54px] shrink-0 overflow-hidden rounded-[12px] ring-2 ring-white">
                    <Image src={b.photo} alt={b.name} fill sizes="54px" className="object-cover" />
                  </span>
                  <span className="min-w-0 flex-1 leading-tight">
                    <span className="block text-[12.5px] font-semibold text-brand-600">Zamulk Preferred</span>
                    <span className="mt-[2px] block truncate text-[16px] font-bold text-ink">{b.name}</span>
                  </span>
                  <span className="grid size-[40px] shrink-0 place-items-center rounded-full bg-[linear-gradient(160deg,#1875e5,#43b3f3)] text-white shadow-[0_6px_14px_-6px_rgb(24_117_229/0.8)]" title="Preferred agent">
                    <Medal className="size-[20px]" />
                  </span>
                </div>
                <div className="flex items-center gap-[12px] border-b border-line px-[14px] py-[12px]">
                  <span className="grid size-[44px] shrink-0 place-items-center rounded-[10px] border border-line bg-white">
                    <Image src={ag.logo} alt="" width={30} height={30} className="h-[28px] w-auto object-contain" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-[5px] truncate text-[14px] font-bold text-ink">
                      {ag.name} <BadgeCheck className="size-[15px] shrink-0 fill-brand-500 text-white" />
                    </span>
                    <span className="mt-[3px] grid grid-cols-2 gap-[8px] text-[12px] leading-tight text-muted">
                      <span>
                        Operating since <b className="block font-semibold text-ink">{SINCE[i % SINCE.length]}</b>
                      </span>
                      <span className="border-l border-line pl-[8px]">
                        Buyers served <b className="block font-semibold text-ink">{SERVED[i % SERVED.length]}</b>
                      </span>
                    </span>
                  </span>
                </div>
                <div className="grid grid-cols-2 px-[14px] py-[12px]">
                  <span>
                    <b className="font-display block text-[20px] font-extrabold text-ink">{sale}</b>
                    <span className="text-[12.5px] text-muted">Properties for sale</span>
                  </span>
                  <span>
                    <b className="font-display block text-[20px] font-extrabold text-ink">{ag.listings - sale}</b>
                    <span className="text-[12.5px] text-muted">Properties for rent</span>
                  </span>
                </div>
                <div className="mt-auto flex items-center gap-[6px] border-t border-line px-[14px] py-[9px] text-[12.5px] text-muted">
                  <Star className="size-[14px] fill-[#f5a623] text-[#f5a623]" /> <b className="text-ink">{b.rating}</b> ({b.reviews}) · replies ~{b.replyMins} min
                </div>
              </Link>
            );
          })}
        </div>
        <button onClick={() => row.current?.scrollBy({ left: row.current.clientWidth * 0.9, behavior: "smooth" })} aria-label="More agents" className="absolute top-[110px] -right-[16px] hidden size-[42px] place-items-center rounded-full border border-line bg-white shadow-float transition hover:text-brand-600 lg:grid">
          <ChevronRight className="size-[20px]" />
        </button>
      </div>
    </section>
  );
}

type Kind = "Buyer" | "Seller" | "Agent" | "Overseas";
const STORIES: { img: string; poster: string; name: string; role: string; quote: string; len: string; kind: Kind }[] = [
  { img: "/img/review-buyer.jpg", poster: "/img/review-buyer.jpg", name: "Adeel Khan", role: "Home buyer · Rawalpindi", quote: "The listing was real, and the agent replied in ten minutes.", len: "0:42", kind: "Buyer" },
  { img: "/img/review-agency.jpg", poster: "/img/review-agency.jpg", name: "Sarah Ali", role: "Agency owner · Islamabad", quote: "Broker Desk keeps my leads, deals and team on one phone.", len: "1:05", kind: "Agent" },
  { img: "/img/review-overseas.jpg", poster: "/img/review-overseas.jpg", name: "Usman Baig", role: "Overseas Pakistani · Dubai", quote: "Their inspector sent dated photos of my plot within two days.", len: "0:58", kind: "Overseas" },
  { img: "/img/review-agent.jpg", poster: "/img/review-agent.jpg", name: "Imran Malik", role: "Agent · Bahria Town", quote: "Zamulk leads are serious buyers, not window shoppers.", len: "0:36", kind: "Agent" },
];
/** Not everyone wants to record a video: written reviews sit in the same row. */
const WRITTEN = { name: "Fahad Rehman", role: "Sold a plot · DHA Phase 2", quote: "I listed my 10 marla plot on Zamulk and had genuine enquiries within a few days. The team was helpful all the way to transfer.", img: "/img/avatar-2.jpg", kind: "Seller" as Kind };
const FILTERS = ["All", "Buyer", "Seller", "Agent", "Overseas"] as const;
const NEXT: Record<(typeof FILTERS)[number], { text: string; cta: string; href: string }> = {
  All: { text: "Bought, sold or rented with Zamulk? Tell others how it went.", cta: "Send a 30-second video", href: CONTACT.whatsapp },
  Buyer: { text: "Real listings, agents who reply. Start where they did.", cta: "Find a property", href: "/properties/buy" },
  Seller: { text: "List free and hear from serious buyers, not window shoppers.", cta: "List for free", href: "/add-property" },
  Agent: { text: "Leads, listings, deals and your team on one phone.", cta: "Book a Broker Desk demo", href: "/broker-desk" },
  Overseas: { text: "We visit, photograph and report, so you don’t have to fly home.", cta: "Get overseas support", href: "/overseas" },
};

/** Real people first: portrait videos where the person is the picture, plus a written review. */
export function VideoTestimonials() {
  const [play, setPlay] = useState<number | null>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const list = STORIES.filter((s) => filter === "All" || s.kind === filter);
  const showWritten = filter === "All" || filter === WRITTEN.kind;
  const next = NEXT[filter];
  return (
    <section className={`${SEC} pt-[40px] lg:pt-[54px]`}>
      <div className="flex flex-wrap items-end justify-between gap-[12px]">
        <HomeHead eyebrow="The Zamulk community" title="Real people. Real experiences." sub="Homeowners, agencies and overseas Pakistanis on what using Zamulk was actually like." />
        <div className="swipe-row -mx-[16px] flex gap-[6px] overflow-x-auto px-[16px] sm:mx-0 sm:px-0">
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f} className={`h-[32px] shrink-0 rounded-full border px-[12px] text-[12.5px] font-semibold transition ${filter === f ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-white text-ink hover:border-brand-300"}`}>
              {f === "All" || f === "Overseas" ? f : `${f}s`}
            </button>
          ))}
        </div>
      </div>
      <div key={filter} className="swipe-row -mx-[16px] mt-[16px] flex gap-[12px] overflow-x-auto px-[16px] pb-[10px] sm:-mx-[24px] sm:px-[24px] lg:mx-0 lg:mt-[22px] lg:grid lg:grid-cols-5 lg:gap-[16px] lg:overflow-visible lg:p-0">
        {list.map((s, i) => (
          <figure key={s.name} data-reveal="soft" style={delay(i * 60)} className="card pop-in w-[62%] max-w-[250px] shrink-0 overflow-hidden lg:w-auto lg:max-w-none">
            <button onClick={() => setPlay(STORIES.indexOf(s))} aria-label={`Play video review from ${s.name}`} className="group relative block aspect-[4/5] w-full overflow-hidden">
              <Image src={s.poster} alt={s.name} fill sizes="(min-width:1024px) 270px, 62vw" className="object-cover object-[50%_32%] transition duration-700 group-hover:scale-[1.04]" />
              <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,31,68,0.15),transparent_30%,transparent_45%,rgba(11,31,68,0.88))]" />
              <span className="absolute top-[9px] left-[9px] flex items-center gap-[4px] rounded-full bg-white/92 px-[8px] py-[3px] text-[11px] font-bold text-ink">
                <Play className="size-[10px] fill-brand-600 text-brand-600" /> Video
              </span>
              <span className="absolute top-[9px] right-[9px] rounded-full bg-black/45 px-[7px] py-[2px] text-[11px] font-semibold text-white tabular-nums">{s.len}</span>
              <span className="absolute top-[60%] left-1/2 grid size-[44px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-brand-600 shadow-float transition group-hover:scale-110">
                <Play className="ml-[3px] size-[20px] fill-brand-600" />
              </span>
              <span className="absolute inset-x-[12px] bottom-[10px] text-left text-[13px] leading-snug font-semibold text-white">“{s.quote}”</span>
            </button>
            <figcaption className="flex items-center gap-[9px] px-[12px] py-[10px]">
              <span className="relative size-[32px] shrink-0 overflow-hidden rounded-full">
                <Image src={s.img} alt="" fill sizes="32px" className="object-cover object-[50%_26%] scale-[1.6]" />
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-[13.5px] font-bold text-ink">{s.name}</span>
                <span className="block truncate text-[12px] text-muted">{s.role}</span>
              </span>
            </figcaption>
          </figure>
        ))}
        {showWritten && (
          <figure data-reveal="soft" className="card pop-in flex w-[62%] max-w-[250px] shrink-0 flex-col p-[16px] lg:w-auto lg:max-w-none">
            <div className="flex items-center justify-between">
              <span className="font-display text-[34px] leading-none text-brand-300">“</span>
              <span className="flex gap-[2px] text-[#f5a524]" aria-label="5 out of 5">
                {[0, 1, 2, 3, 4].map((n) => (
                  <Star key={n} className="size-[13px] fill-current" />
                ))}
              </span>
            </div>
            <blockquote className="mt-[6px] flex-1 text-[13.5px] leading-relaxed text-ink/85">{WRITTEN.quote}</blockquote>
            <figcaption className="mt-[14px] flex items-center gap-[9px] border-t border-line pt-[12px]">
              <span className="relative size-[32px] shrink-0 overflow-hidden rounded-full">
                <Image src={WRITTEN.img} alt="" fill sizes="32px" className="object-cover" />
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-[13.5px] font-bold text-ink">{WRITTEN.name}</span>
                <span className="block truncate text-[12px] text-muted">{WRITTEN.role}</span>
              </span>
            </figcaption>
            <span className="mt-[10px] self-start rounded-full bg-page px-[8px] py-[3px] text-[11px] font-semibold text-muted">Written review</span>
          </figure>
        )}
      </div>
      {/* the next step for whoever is reading this filter */}
      <div className="mt-[12px] flex flex-col gap-[10px] rounded-[14px] bg-[linear-gradient(90deg,#0b1f44,#14407e)] px-[16px] py-[12px] text-white sm:flex-row sm:items-center sm:justify-between lg:px-[20px]">
        <p className="text-[13.5px] text-white/85">{next.text}</p>
        <Link href={next.href} {...(next.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})} className="flex h-[38px] shrink-0 items-center justify-center gap-[6px] rounded-[10px] bg-white px-[14px] text-[13px] font-semibold text-brand-700 transition hover:bg-brand-50">
          {next.cta} <ChevronRight className="size-[15px]" />
        </Link>
      </div>
      {play !== null && createPortal(<VideoModal s={STORIES[play]} onClose={() => setPlay(null)} />, document.body)}
    </section>
  );
}

/** Plays the review (a slow Ken Burns of the poster stands in until the client's real clips are uploaded). */
function VideoModal({ s, onClose }: { s: (typeof STORIES)[number]; onClose: () => void }) {
  const [paused, setPaused] = useState(false);
  const [t, setT] = useState(0);
  const total = +s.len.split(":")[0] * 60 + +s.len.split(":")[1];
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setT((x) => (x >= total ? (clearInterval(id), x) : x + 1)), 1000);
    return () => clearInterval(id);
  }, [paused, total]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[90] grid place-items-center bg-[#050b17]/90 p-[12px] backdrop-blur-sm" onClick={onClose} role="dialog" aria-modal="true" aria-label={`Video review from ${s.name}`}>
      <div onClick={(e) => e.stopPropagation()} className="pop-in relative aspect-[9/14] h-[min(82vh,640px)] max-w-full overflow-hidden rounded-[20px] bg-black">
        <Image src={s.poster} alt="" fill sizes="420px" className={`story-kb object-cover ${paused ? "[animation-play-state:paused]" : ""}`} style={{ animationDuration: `${total}s` }} />
        <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.4),transparent_25%,transparent_60%,rgba(0,0,0,0.85))]" />
        <button onClick={onClose} aria-label="Close" className="absolute top-[12px] right-[12px] grid size-[36px] place-items-center rounded-full bg-white/15 text-white">
          <X className="size-[18px]" />
        </button>
        <div className="absolute inset-x-[16px] bottom-[16px] text-white">
          <div className="flex items-center gap-[10px]">
            <span className="relative size-[40px] overflow-hidden rounded-full ring-2 ring-white">
              <Image src={s.img} alt="" fill sizes="40px" className="object-cover object-[50%_26%] scale-[1.6]" />
            </span>
            <span className="leading-tight">
              <b className="block text-[15px]">{s.name}</b>
              <span className="text-[12.5px] text-white/80">{s.role}</span>
            </span>
          </div>
          <p className="mt-[12px] text-[17px] leading-snug font-semibold">“{s.quote}”</p>
          <div className="mt-[14px] flex items-center gap-[10px]">
            <button onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play" : "Pause"} className="grid size-[34px] place-items-center rounded-full bg-white text-ink">
              {paused ? <Play className="ml-[2px] size-[15px] fill-ink" /> : <Pause className="size-[15px] fill-ink" />}
            </button>
            <span className="h-[4px] flex-1 overflow-hidden rounded-full bg-white/25">
              <span className="block h-full bg-white transition-[width] duration-1000 ease-linear" style={{ width: `${(t / total) * 100}%` }} />
            </span>
            <span className="text-[12px] tabular-nums text-white/80">
              {Math.floor(t / 60)}:{String(t % 60).padStart(2, "0")} / {s.len}
            </span>
            <Volume2 className="size-[16px] text-white/80" />
          </div>
        </div>
      </div>
    </div>
  );
}
