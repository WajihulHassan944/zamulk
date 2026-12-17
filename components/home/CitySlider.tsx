"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, TrendingUp } from "lucide-react";
import { CITIES } from "@/lib/places";

const cities = CITIES.slice(0, 8);
const N = cities.length;
const AUTO_MS = 3200;

/** distance between two neighbouring cards, gap included */
function stepOf(el: HTMLElement | null) {
  const a = el?.children[0] as HTMLElement | undefined;
  const b = el?.children[1] as HTMLElement | undefined;
  return a && b ? b.offsetLeft - a.offsetLeft : 300;
}

/**
 * Top cities as a looping photo slider: moves on its own, drags with a mouse, swipes on touch.
 * The list is rendered twice so the loop never shows an end; we quietly jump back one set
 * whenever the strip settles in the second copy.
 */
export function CitySlider() {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef({ on: false, x: 0, left: 0, moved: false });
  const [hold, setHold] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [idx, setIdx] = useState(0);
  const step = () => stepOf(track.current);
  const setWidth = () => stepOf(track.current) * N;

  /* keep the strip inside the first copy without a visible jump */
  const normalize = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const w = stepOf(el) * N;
    if (el.scrollLeft >= w) el.scrollLeft -= w;
  }, []);

  const go = useCallback(
    (d: 1 | -1) => {
      const el = track.current;
      if (!el) return;
      normalize();
      const s = stepOf(el);
      if (d < 0 && el.scrollLeft < s / 2) el.scrollLeft += s * N;
      el.scrollBy({ left: d * s, behavior: "smooth" });
    },
    [normalize],
  );

  /* autoplay, paused while hovered, focused or dragged, and when off screen */
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (hold || dragging || !visible || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => go(1), AUTO_MS);
    return () => clearInterval(t);
  }, [hold, dragging, visible, go]);

  /* active dot + settle back into the first copy when scrolling stops */
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let t: ReturnType<typeof setTimeout>;
    const onScroll = () => {
      setIdx(Math.round(el.scrollLeft / step()) % N);
      clearTimeout(t);
      t = setTimeout(() => !drag.current.on && normalize(), 160);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      clearTimeout(t);
    };
  }, [normalize]);

  /* mouse drag (touch scrolls natively) */
  const onDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const el = track.current!;
    drag.current = { on: true, x: e.clientX, left: el.scrollLeft, moved: false };
    setDragging(true);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.on) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 4) d.moved = true;
    const el = track.current!;
    let left = d.left - dx;
    const w = setWidth();
    if (left >= w) { left -= w; d.left -= w; }
    if (left < 0) { left += w; d.left += w; }
    el.scrollLeft = left;
  };
  const onUp = () => {
    const d = drag.current;
    if (!d.on) return;
    d.on = false;
    setDragging(false);
    const el = track.current!;
    const s = step();
    el.scrollTo({ left: Math.round(el.scrollLeft / s) * s, behavior: "smooth" });
  };

  const toDot = (i: number) => {
    const el = track.current;
    if (!el) return;
    normalize();
    el.scrollTo({ left: i * step(), behavior: "smooth" });
  };

  return (
    <div className="relative" onPointerEnter={() => setHold(true)} onPointerLeave={() => { setHold(false); onUp(); }} onFocusCapture={() => setHold(true)} onBlurCapture={() => setHold(false)}>
      <div
        ref={track}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onClickCapture={(e) => {
          if (drag.current.moved) {
            e.preventDefault();
            e.stopPropagation();
            drag.current.moved = false;
          }
        }}
        className={`city-track -mx-[16px] mt-[14px] flex gap-[12px] overflow-x-auto px-[16px] pb-[6px] sm:-mx-[24px] sm:px-[24px] lg:mx-0 lg:mt-[18px] lg:gap-[16px] lg:px-0 ${dragging ? "cursor-grabbing select-none" : "cursor-grab snap-x snap-mandatory"}`}
        aria-label="Top cities"
      >
        {[...cities, ...cities].map((c, i) => (
          <Link
            key={`${c.slug}-${i}`}
            href={`/${c.slug}`}
            draggable={false}
            aria-hidden={i >= N}
            tabIndex={i >= N ? -1 : 0}
            className="city-card group relative block aspect-[5/6] w-[54%] shrink-0 snap-start overflow-hidden rounded-[18px] bg-page sm:w-[32%] lg:w-[calc((100%-5*16px)/5.6)]"
          >
            <Image src={c.img} alt={i < N ? `${c.name} property` : ""} fill draggable={false} sizes="(min-width:1024px) 22vw, 60vw" className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]" />
            <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgb(14_23_38/0)_45%,rgb(14_23_38/0.72)_100%)]" />
            <span className="absolute top-[12px] left-[12px] inline-flex items-center gap-[4px] rounded-full bg-white/92 px-[9px] py-[4px] text-[11.5px] font-semibold text-verified-dark backdrop-blur">
              <TrendingUp className="size-[13px]" /> +{c.trend}% this year
            </span>
            <span className="absolute inset-x-[16px] bottom-[16px] text-white">
              <span className="block text-[18px] leading-tight font-semibold lg:text-[19px]">{c.name}</span>
              <span className="mt-[3px] flex items-center justify-between text-[13px] text-white/85">
                {c.listings.toLocaleString("en-US")}+ properties
                <span className="grid size-[30px] place-items-center rounded-full bg-white/18 backdrop-blur transition group-hover:bg-white group-hover:text-ink">
                  <ArrowRight className="size-[15px]" />
                </span>
              </span>
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-[12px] flex justify-center">
        <div className="flex items-center gap-[6px]" role="tablist" aria-label="Choose a city">
          {cities.map((c, i) => (
            <button
              key={c.slug}
              type="button"
              role="tab"
              aria-selected={idx === i}
              aria-label={c.name}
              onClick={() => toDot(i)}
              className={`h-[6px] rounded-full transition-all duration-500 ${idx === i ? "w-[26px] bg-brand-600" : "w-[6px] bg-[#cfdcec] hover:bg-[#a9bfdb]"}`}
            />
          ))}
        </div>
      </div>
      <button type="button" aria-label="Previous cities" onClick={() => go(-1)} className="absolute top-1/2 -left-[16px] hidden size-[42px] -translate-y-1/2 place-items-center rounded-full border border-line bg-white text-ink shadow-float transition hover:text-brand-600 lg:grid">
        <ArrowLeft className="size-[18px]" />
      </button>
      <button type="button" aria-label="Next cities" onClick={() => go(1)} className="absolute top-1/2 -right-[16px] hidden size-[42px] -translate-y-1/2 place-items-center rounded-full border border-line bg-white text-ink shadow-float transition hover:text-brand-600 lg:grid">
        <ArrowRight className="size-[18px]" />
      </button>
    </div>
  );
}
