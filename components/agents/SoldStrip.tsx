"use client";

/** Homes an agent sold this year. Slide the bar under the photos, or drag the row, to move through the months. */
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatPKR } from "@/lib/listings";
import type { Sold } from "@/lib/agents";

export function SoldStrip({ homes }: { homes: Sold[] }) {
  const row = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ left: 0, width: 0.5 });

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const read = () => setView({ left: el.scrollLeft / el.scrollWidth, width: el.clientWidth / el.scrollWidth });
    read();
    el.addEventListener("scroll", read, { passive: true });
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", read);
      ro.disconnect();
    };
  }, []);

  const room = Math.max(0.001, 1 - view.width);
  const at = Math.min(1, view.left / room);
  const step = (d: number) => row.current?.scrollBy({ left: (d * row.current.scrollWidth) / homes.length, behavior: "smooth" });
  const seen = (i: number) => (i + 0.5) / homes.length >= view.left && (i + 0.5) / homes.length <= view.left + view.width;
  const arrow = "grid size-[38px] place-items-center rounded-full border border-line bg-white text-brand-600 transition hover:border-brand-400 disabled:text-ink/25 disabled:hover:border-line";

  return (
    <div>
      <div ref={row} className="swipe-row -mx-[18px] flex scroll-px-[18px]! overflow-x-auto px-[18px] sm:mx-0 sm:scroll-px-0! sm:px-0" tabIndex={-1}>
        {homes.map((h) => (
          <figure key={h.month} className="w-[72%] shrink-0 pr-[14px] sm:w-[40%] lg:w-[27%] lg:pr-[16px]">
            <div className="relative aspect-[16/10] overflow-hidden rounded-[14px] bg-page">
              <Image src={h.img} alt={`${h.title} in ${h.place}`} fill sizes="(min-width: 1024px) 350px, 72vw" className="object-cover" />
            </div>
            <figcaption className="mt-[10px] text-[13px] text-muted">
              <span className="block truncate text-[15px] font-semibold text-ink">{h.title}</span>
              <span className="block truncate">{h.place}</span>
              {formatPKR(h.price)}, sold in {h.days} days
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="mt-[18px] flex items-center gap-[16px] lg:gap-[22px]">
        <button type="button" onClick={() => step(-1)} disabled={at < 0.01} aria-label="Earlier homes" className={`${arrow} max-sm:hidden`}>
          <ChevronLeft className="size-[18px]" />
        </button>
        <div className="sold-scrub relative flex-1 pb-[22px]">
          <div className="relative h-[4px] rounded-full bg-[#e6eef8]">
            <span className="absolute inset-y-0 rounded-full bg-brand-600" style={{ left: `${view.left * 100}%`, width: `${view.width * 100}%` }} />
          </div>
          <div aria-hidden className="absolute inset-x-0 top-[12px] flex text-[12.5px]">
            {homes.map((h, i) => (
              <span key={h.month} className={`flex-1 text-center transition-colors duration-300 ${seen(i) ? "font-medium text-ink" : "text-muted"}`}>
                {h.month}
              </span>
            ))}
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(at * 100)}
            onChange={(e) => {
              const el = row.current;
              if (el) el.scrollLeft = (+e.target.value / 100) * (el.scrollWidth - el.clientWidth);
            }}
            aria-label="Month"
            aria-valuetext={homes.filter((_, i) => seen(i)).map((h) => h.month).join(", ")}
            className="absolute inset-x-0 -top-[8px] h-[42px] w-full cursor-grab opacity-0 active:cursor-grabbing"
          />
        </div>
        <button type="button" onClick={() => step(1)} disabled={at > 0.99} aria-label="Later homes" className={`${arrow} max-sm:hidden`}>
          <ChevronRight className="size-[18px]" />
        </button>
      </div>
    </div>
  );
}
