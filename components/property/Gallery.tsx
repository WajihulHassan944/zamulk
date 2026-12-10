"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, Images, RotateCw, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { FreshBadge } from "../search/ResultCard";

/** Bento gallery with a keyboard-friendly lightbox. */
export function Gallery({ photos, title, hours, total, tour }: { photos: string[]; title: string; hours: number; total: number; tour?: boolean }) {
  const [open, setOpen] = useState<number | null>(null);
  const n = photos.length;
  const go = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + n) % n)), [n]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, go]);

  return (
    <div className="relative">
      <div className="hero-rise grid h-[270px] grid-cols-1 gap-[8px] overflow-hidden rounded-[16px] sm:h-[340px] sm:grid-cols-[1.62fr_1fr] sm:grid-rows-2 lg:h-[400px] lg:grid-cols-[1.62fr_1fr_1fr] lg:gap-[10px] lg:rounded-[18px]">
        {photos.slice(0, 5).map((src, i) => (
          <button
            key={src}
            onClick={() => setOpen(i)}
            className={`gallery-tile img-zoom relative overflow-hidden ${i === 0 ? "sm:row-span-2" : i > 2 ? "hidden lg:block" : "hidden sm:block"}`}
            aria-label={`Open photo ${i + 1} of ${total}`}
          >
            <Image src={src} alt={i === 0 ? title : ""} fill sizes={i === 0 ? "640px" : "300px"} className="object-cover" priority={i === 0} />
            {i === 0 && <span className="absolute inset-x-0 bottom-0 h-[110px] bg-gradient-to-t from-black/35 to-transparent" />}
          </button>
        ))}
      </div>
      <div className="hero-rise pointer-events-none absolute inset-0">
        <FreshBadge hours={hours} className="absolute top-[16px] left-[16px] !h-[30px] !px-[13px] !text-[13px]" />
        <div className="pointer-events-auto absolute bottom-[12px] left-[12px] flex gap-[8px] lg:bottom-[16px] lg:left-[16px] lg:gap-[10px]">
          <button onClick={() => setOpen(0)} className="gallery-pill">
            <Images className="size-[16px]" /> View all {total} photos
          </button>
          {tour && (
            <button className="gallery-pill">
              <RotateCw className="size-[15px] text-brand-600" strokeWidth={2.5} /> 360° Tour
            </button>
          )}
        </div>
      </div>

      {open !== null && (
        <div role="dialog" aria-modal="true" aria-label="Photo gallery" className="lightbox fixed inset-0 z-[100] flex flex-col bg-[#070f1d]/95 backdrop-blur-sm">
          <div className="flex h-[64px] items-center px-[16px] text-white lg:px-[28px]">
            <span className="text-[14px] font-semibold tabular-nums">
              {open + 1} / {n}
            </span>
            <span className="ml-[14px] truncate text-[14px] text-white/70">{title}</span>
            <button onClick={() => setOpen(null)} aria-label="Close gallery" autoFocus className="ml-auto grid size-[40px] place-items-center rounded-full bg-white/10 transition hover:bg-white/20">
              <X className="size-[20px]" />
            </button>
          </div>
          <div className="relative flex-1">
            <Image key={photos[open]} src={photos[open]} alt="" fill sizes="100vw" className="lightbox-img object-contain" />
            <button onClick={() => go(-1)} aria-label="Previous photo" className="lightbox-nav left-[10px] lg:left-[24px]">
              <ChevronLeft className="size-[24px]" />
            </button>
            <button onClick={() => go(1)} aria-label="Next photo" className="lightbox-nav right-[10px] lg:right-[24px]">
              <ChevronRight className="size-[24px]" />
            </button>
          </div>
          <div className="swipe-row flex gap-[8px] overflow-x-auto px-[16px] py-[14px] sm:justify-center lg:gap-[10px] lg:py-[18px]">
            {photos.map((src, i) => (
              <button
                key={src}
                onClick={() => setOpen(i)}
                aria-label={`Photo ${i + 1}`}
                className={`relative h-[48px] w-[72px] shrink-0 overflow-hidden lg:h-[56px] lg:w-[84px] rounded-[8px] transition ${i === open ? "opacity-100 ring-2 ring-white" : "opacity-50 hover:opacity-80"}`}
              >
                <Image src={src} alt="" fill sizes="84px" className="object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
