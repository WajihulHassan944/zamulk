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

const STORIES = [
  { img: "/img/avatar-1.jpg", poster: "/img/listing-1.jpg", name: "Adeel Khan", role: "Home buyer · Rawalpindi", quote: "The listing was real, and the agent replied in ten minutes.", len: "0:42", kind: "Buyer" },
  { img: "/img/avatar-2.jpg", poster: "/img/office-2.jpg", name: "Sarah Ali", role: "Agency owner · Islamabad", quote: "Broker Desk keeps my leads, deals and team on one phone.", len: "1:05", kind: "Agent" },
  { img: "/img/avatar-3.jpg", poster: "/img/insp-arrival.jpg", name: "Usman Baig", role: "Overseas Pakistani · Dubai", quote: "Their inspector sent dated photos of my plot within two days.", len: "0:58", kind: "Overseas" },
  { img: "/img/broker-3.jpg", poster: "/img/interior-2.jpg", name: "Imran Malik", role: "Agent · Bahria Town", quote: "Zamulk leads are serious buyers, not window shoppers.", len: "0:36", kind: "Agent" },
];

/** Video reviews from buyers, agents and overseas owners (text kept as a caption). */
export function VideoTestimonials() {
  const [play, setPlay] = useState<number | null>(null);
  const [filter, setFilter] = useState<"All" | "Buyer" | "Agent" | "Overseas">("All");
  const list = STORIES.filter((s) => filter === "All" || s.kind === filter);
  return (
    <section className={`${SEC} pt-[40px] lg:pt-[54px]`}>
      <div className="flex flex-wrap items-end justify-between gap-[12px]">
        <HomeHead eyebrow="Video reviews" title="Hear it from real users" />
        <div className="flex gap-[6px]">
          {(["All", "Buyer", "Agent", "Overseas"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f} className={`h-[32px] rounded-full border px-[12px] text-[12.5px] font-semibold transition ${filter === f ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-brand-300"}`}>
              {f === "All" ? "All" : `${f}s`}
            </button>
          ))}
        </div>
      </div>
      <div className="swipe-row -mx-[16px] mt-[16px] flex gap-[14px] overflow-x-auto px-[16px] pb-[12px] sm:-mx-[24px] sm:px-[24px] lg:mx-0 lg:mt-[22px] lg:grid lg:grid-cols-4 lg:gap-[20px] lg:overflow-visible lg:p-0">
        {list.map((s) => (
          <figure key={s.name} className="card w-[74%] max-w-[300px] shrink-0 overflow-hidden lg:w-auto lg:max-w-none">
            <button onClick={() => setPlay(STORIES.indexOf(s))} aria-label={`Play video review from ${s.name}`} className="group relative block aspect-[1/1] w-full overflow-hidden">
              <Image src={s.poster} alt="" fill sizes="(min-width:1024px) 330px, 74vw" className="object-cover transition duration-700 group-hover:scale-[1.05]" />
              <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,31,68,0.1)_30%,rgba(11,31,68,0.85))]" />
              <span className="absolute top-[10px] left-[10px] rounded-full bg-white/90 px-[9px] py-[3px] text-[11.5px] font-bold text-ink">{s.kind}</span>
              <span className="absolute top-[10px] right-[10px] rounded-full bg-black/45 px-[8px] py-[3px] text-[11.5px] font-semibold text-white tabular-nums">{s.len}</span>
              <span className="absolute top-1/2 left-1/2 grid size-[58px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-brand-600 shadow-float transition group-hover:scale-110">
                <Play className="ml-[3px] size-[24px] fill-brand-600" />
              </span>
              <span className="absolute inset-x-[14px] bottom-[12px] text-left text-white">
                <span className="block text-[14px] leading-snug font-semibold">“{s.quote}”</span>
              </span>
            </button>
            <figcaption className="flex items-center gap-[10px] px-[14px] py-[11px]">
              <span className="relative size-[36px] shrink-0 overflow-hidden rounded-full">
                <Image src={s.img} alt="" fill sizes="36px" className="object-cover" />
              </span>
              <span className="leading-tight">
                <span className="block text-[14px] font-bold text-ink">{s.name}</span>
                <span className="block text-[12.5px] text-muted">{s.role}</span>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="mt-[4px] text-[13px] text-muted">
        Bought, sold or rented with Zamulk?{" "}
        <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer" className="font-semibold text-brand-600 hover:underline">
          Send us a 30-second video review
        </a>
      </p>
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
              <Image src={s.img} alt="" fill sizes="40px" className="object-cover" />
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
