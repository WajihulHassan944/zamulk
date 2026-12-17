"use client";

import { useEffect, useState } from "react";

export type Chapter = { id: string; label: string };

/**
 * A slim "you are here" guide for the long homepage: one dot per chapter, the current one
 * stretched and labelled. Wide screens only, appears after the hero.
 */
export function ChapterRail({ chapters }: { chapters: Chapter[] }) {
  const [active, setActive] = useState(chapters[0]?.id);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const els = chapters.map((c) => document.getElementById(c.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((e) => io.observe(e));
    const onScroll = () => {
      const last = els[els.length - 1];
      const end = last ? last.getBoundingClientRect().bottom < window.innerHeight * 0.4 : false;
      setShow(window.scrollY > 560 && !end);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [chapters]);

  return (
    <nav
      aria-label="Page chapters"
      data-show={show}
      className="chapter-rail fixed top-1/2 right-[14px] z-40 hidden min-[1480px]:block"
    >
      <ol className="flex flex-col items-end gap-[6px] rounded-full bg-white/90 px-[7px] py-[10px] shadow-soft ring-1 ring-line backdrop-blur">
        {chapters.map((c) => {
          const on = c.id === active;
          return (
            <li key={c.id}>
              <a href={`#${c.id}`} aria-current={on} className="group relative flex h-[18px] items-center justify-end">
                <span className="chapter-label pointer-events-none absolute right-[22px] rounded-full bg-white px-[10px] py-[3px] text-[11.5px] font-medium whitespace-nowrap text-ink shadow-soft ring-1 ring-line">
                  {c.label}
                </span>
                <span className={`block w-[6px] rounded-full transition-all duration-300 ${on ? "h-[18px] bg-brand-600" : "h-[6px] bg-ink/20 group-hover:bg-ink/45"}`} />
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
