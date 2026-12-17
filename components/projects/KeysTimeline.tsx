"use client";

/**
 * "When do you want your keys?": every project stands above the year it is handed over.
 * Pick a year (tap, drag the handle, or use the arrow keys) to see what you would move into.
 */
import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { pkr, planOf, projectPath, projects, type KeysYear, type Project } from "@/lib/projects";
import { delay } from "../motion-utils";
import { Approved } from "./ProjectCard";

const YEARS: KeysYear[] = [0, 2027, 2028, 2029];
const label = (y: KeysYear) => (y === 0 ? "Ready now" : String(y));
const GROUPS = YEARS.map((y) => ({ y, list: projects.filter((p) => p.keys.year === y) }));
const TOTAL = projects.length;
/** Where each year sits along the line, under the middle of its own photos. */
const STOPS = GROUPS.map((g, i) => ((GROUPS.slice(0, i).reduce((n, x) => n + x.list.length, 0) + g.list.length / 2) / TOTAL) * 100);

export function KeysTimeline({ matches, search, filtered, onClear }: { matches: (p: Project) => boolean; search: string; filtered: boolean; onClear: () => void }) {
  const [pick, setPick] = useState({ at: YEARS.length - 1, search });
  const setAt = (i: number) => setPick({ at: i, search });
  // A new search that leaves the chosen year empty moves to the first year that has something.
  const found = GROUPS.findIndex((g) => g.list.some(matches));
  const at = pick.search !== search && found >= 0 && !GROUPS[pick.at].list.some(matches) ? found : pick.at;
  const [dragging, setDragging] = useState(false);
  const line = useRef<HTMLDivElement>(null);
  const { y, list } = GROUPS[at];
  const shown = list.filter(matches);

  const follow = (e: PointerEvent) => {
    const r = line.current!.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    // On phones the stops are evenly spread, so read their real positions.
    const dots = [...line.current!.querySelectorAll<HTMLElement>("[data-stop]")].map((d) => {
      const b = d.getBoundingClientRect();
      return ((b.left + b.width / 2 - r.left) / r.width) * 100;
    });
    setAt(dots.reduce((best, d, i) => (Math.abs(d - x) < Math.abs(dots[best] - x) ? i : best), 0));
  };
  const keys = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = Math.min(YEARS.length - 1, Math.max(0, at + step));
    setAt(next);
    line.current?.querySelectorAll<HTMLElement>("[data-stop]")[next].focus();
  };

  return (
    <div>
      <h2 className="text-center text-[19px] font-semibold text-ink lg:text-[21px]">When do you want your keys?</h2>

      {/* the street of projects, each above its year */}
      <div className="mt-[20px] hidden gap-[12px] md:grid" style={{ gridTemplateColumns: `repeat(${TOTAL}, minmax(0, 1fr))` }}>
        {GROUPS.flatMap((g, gi) =>
          g.list.map((p) => {
            const on = gi === at;
            const ok = matches(p);
            return (
              <button key={p.id} type="button" onClick={() => setAt(gi)} tabIndex={-1} className={`group text-center transition-opacity duration-500 ${ok ? (on ? "" : "opacity-75 hover:opacity-100") : "opacity-25"}`}>
                <span className={`relative block aspect-[4/3] overflow-hidden rounded-[12px] bg-page transition-shadow duration-300 ${on ? "shadow-[0_0_0_2px_#fff,0_0_0_4px_#1875e5]" : ""}`}>
                  <Image src={p.img} alt="" fill sizes="220px" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                </span>
                <span className={`mt-[9px] block truncate text-[13px] ${on ? "font-medium text-ink" : "text-muted"}`}>{p.name}</span>
              </button>
            );
          }),
        )}
      </div>

      {/* the line */}
      <div
        ref={line}
        role="radiogroup"
        aria-label="Year you get the keys"
        onKeyDown={keys}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setDragging(true);
          follow(e);
        }}
        onPointerMove={(e) => dragging && follow(e)}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        className={`keys-line relative mt-[14px] flex h-[66px] touch-pan-y justify-between select-none md:block ${dragging ? "cursor-grabbing" : "cursor-pointer"}`}
      >
        <span className="absolute inset-x-0 top-[17px] h-[2px] rounded-full bg-[#dbe6f3]" />
        {GROUPS.map((g, i) => (
          <button
            key={g.y}
            data-stop
            type="button"
            role="radio"
            aria-checked={i === at}
            tabIndex={i === at ? 0 : -1}
            onClick={() => setAt(i)}
            className="relative flex w-[80px] flex-col items-center outline-none md:absolute md:top-0 md:left-[var(--x)] md:-translate-x-1/2"
            style={{ "--x": `${STOPS[i]}%` } as CSSProperties}
          >
            <span className="grid size-[36px] place-items-center">
              <span className={`block rounded-full transition-all duration-300 ${i === at ? "size-[24px] border-[6px] border-brand-600 bg-white shadow-[0_2px_8px_rgb(24_117_229/0.3)]" : "size-[12px] border-2 border-[#a9c1df] bg-white"}`} />
            </span>
            <span className={`text-[14px] whitespace-nowrap ${i === at ? "font-semibold text-brand-600" : "text-ink"}`}>{label(g.y)}</span>
          </button>
        ))}
      </div>
      <p className="mt-[4px] text-center text-[12px] text-muted">Dates are estimates until the developer confirms them.</p>

      {/* what that year gives you */}
      <div className="mt-[24px] flex items-baseline justify-between gap-[12px]" aria-live="polite">
        <h3 className="text-[19px] font-semibold text-ink">{y === 0 ? "Keys you can have now" : `Keys in ${y}`}</h3>
        <span className="text-[13px] text-muted">
          {shown.length} {shown.length === 1 ? "project" : "projects"}
        </span>
      </div>
      <div key={y} className={`mt-[12px] grid grid-cols-1 gap-[14px] ${shown.length > 1 ? "lg:grid-cols-2" : ""}`}>
        {shown.map((p, i) => (
          <YearCard key={p.id} p={p} i={i} wide={shown.length === 1} />
        ))}
        {shown.length === 0 && (
          <div className="rounded-[16px] border border-line px-[20px] py-[28px] text-center text-[14px] text-muted">
            Nothing in {y === 0 ? "ready homes" : y} matches your search.{" "}
            {filtered && (
              <button type="button" onClick={onClear} className="font-medium text-brand-600 hover:underline">
                Show every project
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function YearCard({ p, i, wide }: { p: Project; i: number; wide: boolean }) {
  const plan = planOf(p);
  return (
    <article className="project-card group relative flex flex-col gap-[14px] rounded-[16px] border border-line bg-white p-[12px] transition-colors duration-300 hover:border-brand-400 sm:flex-row sm:gap-[20px]" style={delay(i * 80)}>
      <div className={`img-zoom relative aspect-[16/10] shrink-0 overflow-hidden rounded-[11px] bg-page sm:aspect-auto sm:min-h-[176px] ${wide ? "sm:w-[300px]" : "sm:w-[230px]"}`}>
        <Image src={p.img} alt="" fill sizes="(min-width: 640px) 300px, 100vw" className="object-cover" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col px-[4px] pb-[4px] sm:px-0 sm:py-[6px] sm:pr-[8px]">
        <h4 className="text-[15.5px] leading-snug font-semibold text-ink">
          <Link href={projectPath(p)} className="after:absolute after:inset-0 after:rounded-[16px]">
            {p.name}
          </Link>
        </h4>
        <div className="mt-[2px] text-[13px] text-muted">
          {p.location} · by {p.developer}
        </div>
        <div className="mt-[14px] text-[20px] leading-none font-semibold text-brand-600 tabular-nums">
          {pkr(plan.monthly)}
          <span className="text-[13.5px] font-medium">/mo*</span>
        </div>
        <div className="mt-[6px] text-[13px] text-muted">
          from {pkr(p.from)}, {p.downPct}% down
        </div>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-[12px] pt-[14px]">
          <Approved noc={p.noc} />
          <span aria-hidden className="btn-primary flex h-[38px] items-center rounded-[10px] px-[18px] text-[13.5px] font-medium">
            View project
          </span>
        </div>
      </div>
    </article>
  );
}
