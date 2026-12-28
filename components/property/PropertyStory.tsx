"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-react";
import { WhatsAppIcon } from "../icons";
import { requestContact } from "../LeadGate";
import { formatPKR, type Listing } from "@/lib/listings";

type Room = { img: string; label: string };
const DUR = 4200;

/** A room-by-room walkthrough of this property. Tap any room; it moves on by itself like a phone story. */
export function PropertyStory({ l, rooms }: { l: Listing; rooms: Room[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section>
      <div className="flex items-center justify-between gap-[10px]">
        <h2 className="text-[18px] font-semibold text-ink">Walk through it</h2>
        <button onClick={() => setOpen(0)} className="flex items-center gap-[6px] text-[14px] font-semibold text-brand-600 hover:underline">
          <Play className="size-[14px] fill-brand-600" /> Play all
        </button>
      </div>
      <div className="swipe-row -mx-[14px] mt-[12px] flex gap-[10px] overflow-x-auto px-[14px] sm:mx-0 sm:px-0">
        {rooms.map((r, i) => (
          <button key={r.label} onClick={() => setOpen(i)} className="img-zoom group relative h-[190px] w-[128px] shrink-0 overflow-hidden rounded-[14px] sm:w-auto sm:min-w-0 sm:flex-1 lg:h-[210px]">
            <Image src={r.img} alt="" fill sizes="180px" className="object-cover" />
            <span className="absolute inset-0 bg-[linear-gradient(180deg,transparent_60%,rgba(0,0,0,0.7)_100%)]" />
            <span className="absolute bottom-[10px] left-[12px] text-[13.5px] font-medium text-white">{r.label}</span>
          </button>
        ))}
      </div>
      {open !== null && createPortal(<StoryViewer l={l} rooms={rooms} start={open} onClose={() => setOpen(null)} />, document.body)}
    </section>
  );
}

function StoryViewer({ l, rooms, start, onClose }: { l: Listing; rooms: Room[]; start: number; onClose: () => void }) {
  const [i, setI] = useState(start);
  const [paused, setPaused] = useState(false);
  const next = useCallback(() => (i < rooms.length - 1 ? setI(i + 1) : onClose()), [i, rooms.length, onClose]);
  const prev = () => setI(Math.max(0, i - 1));

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(next, DUR);
    return () => clearTimeout(t);
  }, [next, paused]);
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

  return (
    <div className="fixed inset-0 z-[90] grid place-items-center bg-[#050b17]/92 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={`Walkthrough: ${l.title}`}>
      <button onClick={onClose} aria-label="Close walkthrough" className="absolute top-[14px] right-[14px] z-20 grid size-[40px] place-items-center rounded-full bg-white/12 text-white hover:bg-white/20">
        <X className="size-[20px]" />
      </button>
      <button onClick={prev} aria-label="Previous" className="absolute left-[calc(50%-260px)] z-20 hidden size-[42px] place-items-center rounded-full bg-white/12 text-white hover:bg-white/20 md:grid">
        <ChevronLeft className="size-[22px]" />
      </button>
      <button onClick={next} aria-label="Next" className="absolute right-[calc(50%-260px)] z-20 hidden size-[42px] place-items-center rounded-full bg-white/12 text-white hover:bg-white/20 md:grid">
        <ChevronRight className="size-[22px]" />
      </button>

      <div className="relative h-[min(86vh,720px)] w-[min(94vw,405px)] overflow-hidden rounded-[20px] bg-black">
        <Image key={i} src={rooms[i].img} alt="" fill sizes="405px" className={`story-kb object-cover ${paused ? "[animation-play-state:paused]" : ""}`} />
        <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.55)_0%,transparent_22%,transparent_55%,rgba(0,0,0,0.85)_100%)]" />
        {/* progress */}
        <div className="absolute inset-x-[10px] top-[10px] flex gap-[4px]">
          {rooms.map((_, k) => (
            <span key={k} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/30">
              <span
                key={`${i}-${k}`}
                className={`block h-full bg-white ${k === i ? "story-bar" : ""}`}
                style={{ width: k < i ? "100%" : k > i ? "0%" : undefined, animationDuration: `${DUR}ms`, animationPlayState: paused ? "paused" : "running" }}
              />
            </span>
          ))}
        </div>
        <div className="absolute inset-x-[12px] top-[22px] flex items-center gap-[9px] text-white">
          <span className="grid size-[34px] place-items-center rounded-full bg-white p-[2px]">
            {l.agencyLogo ? <Image src={l.agencyLogo} alt="" width={22} height={22} className="h-[20px] w-auto object-contain" /> : <span aria-hidden className="text-[13px] font-semibold text-ink">{l.agency[0]}</span>}
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-[13.5px] font-semibold">{l.agency}</span>
            <span className="block text-[11.5px] text-white/75">{rooms[i].label}</span>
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
          <div className="mt-[2px] text-[14px] font-medium">{l.title}</div>
          <div className="text-[12.5px] text-white/80">
            {l.block}, {l.society}
          </div>
          <button onClick={() => requestContact({ id: l.id, agency: l.agency, title: l.title, via: "whatsapp" })} className="mt-[12px] flex h-[42px] w-full items-center justify-center gap-[8px] rounded-[11px] bg-[#1faa53] text-[14px] font-semibold">
            <WhatsAppIcon className="size-[18px]" /> WhatsApp the agent
          </button>
        </div>
      </div>
    </div>
  );
}
