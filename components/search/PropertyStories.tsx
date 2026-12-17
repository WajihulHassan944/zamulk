"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-react";
import { YouTubeIcon } from "../icons";
import { requestContact } from "../LeadGate";
import { byPurpose, formatPKR, type Purpose } from "@/lib/listings";
import { CONTACT } from "@/lib/site";

/**
 * Property Stories: short vertical walkthroughs from agencies (sold as an ad slot) that link to the
 * agency's YouTube Short. Tap a story to watch; it auto-advances like a phone story.
 */
const DUR = 5200;
const EXTRA = ["/img/interior-1.jpg", "/img/gallery-kitchen.jpg", "/img/gallery-bedroom.jpg", "/img/gallery-terrace.jpg"];

export function PropertyStories({ purpose }: { purpose: Purpose }) {
  const items = byPurpose(purpose).slice(0, 7);
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="mb-[14px]" aria-label="Property stories">
      <div className="flex items-end justify-between gap-[10px]">
        <div>
          <h2 className="font-display text-[17px] font-extrabold text-ink lg:text-[19px]">Property stories</h2>
          <p className="mt-[2px] text-[13px] text-muted">Short walkthroughs from verified agents. Tap to watch.</p>
        </div>
        <span className="rounded-full bg-page px-[8px] py-[3px] text-[11px] font-semibold text-muted">Sponsored</span>
      </div>
      <div className="swipe-row -mx-[4px] mt-[10px] flex gap-[10px] overflow-x-auto px-[4px] pb-[6px]">
        {items.map((l, i) => (
          <button key={l.id} onClick={() => setOpen(i)} className="story-card group relative h-[210px] w-[124px] shrink-0 overflow-hidden rounded-[16px] text-left shadow-soft lg:h-[250px] lg:w-auto lg:min-w-[138px] lg:flex-1">
            <Image src={l.img} alt={l.title} fill sizes="(min-width: 1024px) 190px, 140px" className="object-cover transition duration-700 group-hover:scale-[1.06]" />
            <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.25)_0%,transparent_30%,transparent_50%,rgba(0,0,0,0.78)_100%)]" />
            <span className="story-ring absolute top-[8px] left-[8px] grid size-[34px] place-items-center rounded-full bg-white p-[2px]">
              <Image src={l.agencyLogo} alt="" width={22} height={22} className="h-[20px] w-auto object-contain" />
            </span>
            <span className="absolute top-[12px] right-[9px] grid size-[24px] place-items-center rounded-full bg-black/40 text-white backdrop-blur-sm">
              <Play className="size-[11px] fill-white" />
            </span>
            <span className="absolute inset-x-[9px] bottom-[9px] text-white">
              <span className="block text-[13.5px] leading-tight font-bold drop-shadow">{formatPKR(l.price, { short: true }).replace("Cr", "Crore")}</span>
              <span className="mt-[1px] block truncate text-[11.5px] text-white/90">
                {l.area} · {l.type}
              </span>
            </span>
          </button>
        ))}
      </div>
      {open !== null && createPortal(<StoryViewer items={items} start={open} onClose={() => setOpen(null)} />, document.body)}
    </section>
  );
}

function StoryViewer({ items, start, onClose }: { items: ReturnType<typeof byPurpose>; start: number; onClose: () => void }) {
  const [i, setI] = useState(start);
  const [frame, setFrame] = useState(0); // two frames per story: listing photo, then an interior
  const [paused, setPaused] = useState(false);
  const l = items[i];
  const next = useCallback(() => {
    if (frame === 0) return setFrame(1);
    if (i < items.length - 1) {
      setI(i + 1);
      setFrame(0);
    } else onClose();
  }, [frame, i, items.length, onClose]);
  const prev = () => {
    if (frame === 1) return setFrame(0);
    if (i > 0) {
      setI(i - 1);
      setFrame(0);
    }
  };

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(next, DUR);
    return () => clearTimeout(t);
  }, [next, paused, i, frame]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", k);
    document.documentElement.classList.add("menu-open");
    return () => {
      window.removeEventListener("keydown", k);
      document.documentElement.classList.remove("menu-open");
    };
  });

  const img = frame === 0 ? l.img : EXTRA[i % EXTRA.length];

  return (
    <div className="fixed inset-0 z-[90] grid place-items-center bg-[#050b17]/92 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={`Story: ${l.title}`}>
      <button onClick={onClose} aria-label="Close stories" className="absolute top-[14px] right-[14px] z-20 grid size-[40px] place-items-center rounded-full bg-white/12 text-white hover:bg-white/20">
        <X className="size-[20px]" />
      </button>
      <button onClick={prev} aria-label="Previous" className="absolute left-[calc(50%-260px)] z-20 hidden size-[42px] place-items-center rounded-full bg-white/12 text-white hover:bg-white/20 md:grid">
        <ChevronLeft className="size-[22px]" />
      </button>
      <button onClick={next} aria-label="Next" className="absolute right-[calc(50%-260px)] z-20 hidden size-[42px] place-items-center rounded-full bg-white/12 text-white hover:bg-white/20 md:grid">
        <ChevronRight className="size-[22px]" />
      </button>

      <div className="relative h-[min(86vh,720px)] w-[min(94vw,405px)] overflow-hidden rounded-[20px] bg-black">
        <Image key={`${i}-${frame}`} src={img} alt="" fill sizes="405px" className={`story-kb object-cover ${paused ? "[animation-play-state:paused]" : ""}`} />
        <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.55)_0%,transparent_22%,transparent_55%,rgba(0,0,0,0.85)_100%)]" />
        {/* progress */}
        <div className="absolute inset-x-[10px] top-[10px] flex gap-[4px]">
          {items.map((_, k) => (
            <span key={k} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/30">
              <span
                key={`${i}-${frame}-${k}`}
                className={`block h-full bg-white ${k === i ? "story-bar" : ""}`}
                style={{ width: k < i ? "100%" : k > i ? "0%" : undefined, animationDuration: `${DUR * 2}ms`, animationDelay: k === i && frame === 1 ? `-${DUR}ms` : undefined, animationPlayState: paused ? "paused" : "running" }}
              />
            </span>
          ))}
        </div>
        <div className="absolute inset-x-[12px] top-[22px] flex items-center gap-[9px] text-white">
          <span className="grid size-[34px] place-items-center rounded-full bg-white p-[2px]">
            <Image src={l.agencyLogo} alt="" width={22} height={22} className="h-[20px] w-auto object-contain" />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-[13.5px] font-semibold">{l.agency}</span>
            <span className="block text-[11.5px] text-white/75">Sponsored · {l.society}</span>
          </span>
          <button onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play" : "Pause"} className="ml-auto grid size-[32px] place-items-center rounded-full bg-black/30">
            {paused ? <Play className="size-[14px] fill-white" /> : <Pause className="size-[14px] fill-white" />}
          </button>
        </div>
        {/* tap zones (mobile) */}
        <button aria-label="Previous" onClick={prev} className="absolute top-[70px] bottom-[170px] left-0 w-[35%]" />
        <button aria-label="Next" onClick={next} className="absolute top-[70px] right-0 bottom-[170px] w-[35%]" />

        <div className="absolute inset-x-[14px] bottom-[14px] text-white">
          <div className="text-[22px] font-extrabold tracking-[-0.02em]">
            {formatPKR(l.price)}
            {l.purpose === "rent" && <span className="text-[13px] font-semibold text-white/80"> / month</span>}
          </div>
          <div className="mt-[2px] text-[14px] font-semibold">{l.title}</div>
          <div className="text-[12.5px] text-white/80">
            {l.block}, {l.society}
          </div>
          <div className="mt-[12px] grid grid-cols-2 gap-[8px]">
            <Link href={l.path} className="flex h-[42px] items-center justify-center rounded-[11px] bg-white text-[13.5px] font-semibold text-ink">
              View property
            </Link>
            <button onClick={() => requestContact({ id: l.id, agency: l.agency, title: l.title, via: "whatsapp" })} className="flex h-[42px] items-center justify-center rounded-[11px] bg-[#1faa53] text-[13.5px] font-semibold">
              WhatsApp agent
            </button>
          </div>
          <a href={CONTACT.social.youtube} target="_blank" rel="noreferrer" className="mt-[8px] flex items-center justify-center gap-[7px] text-[12.5px] font-semibold text-white/85 hover:text-white">
            <YouTubeIcon className="size-[16px]" /> Watch the full walkthrough on YouTube
          </a>
        </div>
      </div>
    </div>
  );
}
