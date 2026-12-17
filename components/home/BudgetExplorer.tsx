"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { MARKET, pkrLong } from "@/lib/marketMap";
import { SEC } from "./Discover";

type Kind = "homes" | "plots";
type Area = { key: string; name: string; cityName: string; city: string; href: string; chg: number; price: number };

/** Budget steps, PKR: 10 Lakh steps up to 2 Crore, 25 Lakh up to 5 Crore, then 1 Crore. */
const steps = (from: number, to: number, by: number) => Array.from({ length: Math.round((to - from) / by) }, (_, i) => from + i * by);
const STOPS = [...steps(5e6, 2e7, 1e6), ...steps(2e7, 5e7, 2.5e6), ...steps(5e7, 15e7, 1e7), 15e7];
const START = STOPS.indexOf(2.5e7);

/** The five houses on the street. w and h are the artwork's own pixels, so every house shares one scale. */
const STREET = [
  { marla: 3, w: 192, h: 367 },
  { marla: 5, w: 281, h: 383 },
  { marla: 8, w: 366, h: 406 },
  { marla: 10, w: 472, h: 424 },
  { marla: 20, w: 669, h: 446 },
];
const COLUMNS = STREET.map((s) => `minmax(0,${s.w}fr)`).join(" ");
const SQYD: Record<number, string> = { 3: "80 sq yd", 5: "120 sq yd", 8: "200 sq yd", 10: "240 sq yd", 20: "500 sq yd" };
const CITY_OPTIONS = ["all", "lahore", "islamabad", "rawalpindi", "karachi", "faisalabad", "multan", "peshawar"];
const cityName = (slug: string) => (slug === "all" ? "all cities" : (MARKET.find((c) => c.slug === slug)?.name ?? slug));

function sizeLabel(marla: number, city: string) {
  if (city === "karachi") return SQYD[marla];
  return marla === 20 ? "1 kanal" : `${marla} marla`;
}

/** An empty plot seen from the street: a lawn with its boundary marked out. */
function Lawn({ w, on }: { w: number; on: boolean }) {
  const inset = w * 0.07;
  const shape = `${inset},3 ${w - inset},3 ${w - 3},87 3,87`;
  return (
    <svg viewBox={`0 0 ${w} 90`} className="absolute inset-x-0 bottom-0 w-full" aria-hidden>
      <polygon points={shape} className="transition-[fill] duration-500" fill={on ? "#cfeccf" : "#f3f7fc"} />
      <polygon points={shape} fill="none" stroke={on ? "#3f9d5d" : "#a9c1df"} strokeWidth="2.5" strokeDasharray="9 7" strokeLinejoin="round" />
      {[[inset, 3], [w - inset, 3], [w - 3, 87], [3, 87]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="3.4" fill={on ? "#2c7a45" : "#a9c1df"} />
      ))}
    </svg>
  );
}

export function BudgetExplorer() {
  const [i, setI] = useState(START);
  const [kind, setKind] = useState<Kind>("homes");
  const [city, setCity] = useState("all");
  const [sel, setSel] = useState(3);
  /** Areas the visitor picked by hand, by position on the street. */
  const [picked, setPicked] = useState<Record<number, string>>({});
  const [seen, setSeen] = useState(false);
  const street = useRef<HTMLDivElement>(null);

  const budget = STOPS[i];
  const pct = (i / (STOPS.length - 1)) * 100;
  const noun = kind === "homes" ? "house" : "plot";

  const { lots, areas } = useMemo(() => {
    const rows = MARKET.filter((c) => city === "all" || c.slug === city).flatMap((c) =>
      c.societies.map((s) => ({ key: `${c.slug}/${s.slug}`, name: s.name, city: c.slug, cityName: c.name, href: s.href, chg: s.chg[kind], per: s[kind] })),
    );
    rows.sort((a, b) => b.per - a.per);
    const used = new Set(Object.values(picked));
    const lots = STREET.map((lot, n) => {
      const at = (r: (typeof rows)[number]): Area => ({ ...r, price: r.per * lot.marla });
      const fits = rows.filter((r) => r.per * lot.marla <= budget);
      const open = fits.length > 0;
      // The best area the budget reaches, and a different one for each house where possible.
      const show = open ? (fits.find((r) => r.key === picked[n]) ?? fits.find((r) => !used.has(r.key)) ?? fits[0]) : rows[rows.length - 1];
      if (open) used.add(show.key);
      return { ...lot, open, area: at(show), others: fits.filter((r) => r.key !== show.key).map(at) };
    });
    return { lots, areas: rows.filter((r) => r.per * 3 <= budget).length };
  }, [budget, kind, city, picked]);

  const chosen = lots[sel];
  const openCount = lots.filter((l) => l.open).length;

  // Build the houses the first time the street comes into view.
  useEffect(() => {
    const el = street.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setSeen(true), io.disconnect()), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // On phones the street scrolls sideways: keep the chosen house in the middle.
  useEffect(() => {
    const el = street.current;
    const lot = el?.querySelector<HTMLElement>(`[data-lot="${sel}"]`);
    if (!el || !lot || el.scrollWidth <= el.clientWidth) return;
    el.scrollTo({ left: lot.offsetLeft + lot.offsetWidth / 2 - el.clientWidth / 2, behavior: "smooth" });
  }, [sel]);

  const change = (next: { kind?: Kind; city?: string }) => {
    if (next.kind) setKind(next.kind);
    if (next.city) setCity(next.city);
    setPicked({});
  };
  const raise = (price: number) => setI(Math.max(0, STOPS.findIndex((s) => s >= price)));

  const word = "relative inline-flex items-center gap-[3px] border-b-[1.5px] border-brand-600/45 font-semibold text-brand-600 transition hover:border-brand-600";
  const gapText = budget - chosen.area.price >= 1e5 ? `${pkrLong(budget - chosen.area.price)} left over` : "Right on your budget";

  const details = chosen.open ? (
    <>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[14px] font-semibold text-ink">{chosen.area.name}</div>
        <div className="mt-[1px] text-[12.5px] whitespace-nowrap text-muted">
          <span className="font-medium text-verified-dark">+{chosen.area.chg}% a year</span> · {gapText}
        </div>
      </div>
      <Link href={chosen.area.href} className="btn-primary inline-flex h-[34px] shrink-0 items-center rounded-[9px] px-[13px] text-[13px] font-medium">
        {kind === "homes" ? "See homes" : "See plots"}
      </Link>
    </>
  ) : (
    <>
      <div className="min-w-0 flex-1">
        <div className="text-[14px] font-semibold whitespace-nowrap text-ink">From {pkrLong(chosen.area.price)}</div>
        <div className="mt-[1px] truncate text-[12.5px] text-muted">in {chosen.area.name}</div>
      </div>
      <button onClick={() => raise(chosen.area.price)} className="h-[34px] shrink-0 rounded-[9px] border border-brand-200 bg-white px-[13px] text-[13px] font-medium text-brand-600 transition hover:bg-brand-50">
        Raise my budget
      </button>
    </>
  );

  return (
    <section id="budget" className={`${SEC} sec-gap`}>
      <div data-reveal className="flex flex-wrap items-end justify-between gap-x-[20px] gap-y-[14px]">
        <div className="min-w-0">
          <div className="eyebrow">Budget explorer</div>
          <h2 className="font-display mt-[6px] text-[22px] leading-[1.12] font-extrabold text-ink lg:mt-[8px] lg:text-[28px]">What can my budget buy?</h2>
          <p className="mt-[9px] flex flex-wrap items-baseline gap-x-[6px] gap-y-[4px] text-[15px] text-ink/80 lg:text-[16px]">
            I have
            <label htmlFor="budget-range" className={`${word} cursor-pointer tabular-nums`}>{pkrLong(budget)}</label>
            for a
            <button onClick={() => change({ kind: kind === "homes" ? "plots" : "homes" })} className={word} aria-label={`Looking for a ${noun}. Switch to a ${kind === "homes" ? "plot" : "house"}`}>
              {noun}
            </button>
            in
            <span className={`${word} rounded-[3px] has-focus-visible:ring-4 has-focus-visible:ring-brand-400/25`}>
              {cityName(city)} <ChevronDown className="size-[14px]" />
              <select value={city} onChange={(e) => change({ city: e.target.value })} aria-label="City" className="absolute inset-0 w-full cursor-pointer text-[16px] opacity-0">
                {CITY_OPTIONS.map((c) => (
                  <option key={c} value={c}>{c === "all" ? "All cities" : cityName(c)}</option>
                ))}
              </select>
            </span>
          </p>
        </div>
        <div className="flex w-full rounded-full bg-page p-[4px] sm:w-[220px]" role="group" aria-label="Houses or plots">
          {(["homes", "plots"] as const).map((k) => (
            <button key={k} onClick={() => change({ kind: k })} aria-pressed={kind === k} className={`flex-1 rounded-full py-[7px] text-[13.5px] font-medium transition ${kind === k ? "bg-white text-ink shadow-soft" : "text-ink/60 hover:text-ink"}`}>
              {k === "homes" ? "Houses" : "Plots"}
            </button>
          ))}
        </div>
      </div>

      {/* The street */}
      <div ref={street} className="swipe-row relative -mx-[16px] mt-[14px] overflow-x-auto px-[16px] sm:-mx-[24px] sm:px-[24px] lg:mx-0 lg:mt-0 lg:overflow-visible lg:px-0">
        <div className="relative grid min-w-[1040px] items-end gap-x-[16px] lg:min-w-0 lg:gap-x-[48px] lg:px-[44px] lg:pt-[78px]" style={{ gridTemplateColumns: COLUMNS }}>
          <span aria-hidden className="absolute inset-x-0 bottom-[90px] h-[10px] rounded-[3px] bg-[linear-gradient(180deg,#dfe6ef_0%,#eef2f7_100%)]" />
          {lots.map((lot, n) => {
            const on = lot.open && seen;
            const active = n === sel;
            return (
              <div key={lot.marla} data-lot={n} className="relative">
                {active && (
                  <div key={`${kind}-${n}`} className={`pop-in absolute bottom-full z-10 mb-[9px] hidden w-max min-w-[270px] items-center gap-[16px] rounded-[14px] border border-line bg-white p-[11px] pl-[14px] shadow-card lg:flex ${n === 0 ? "left-0" : "left-1/2 -translate-x-1/2"}`}>
                    {details}
                    <span aria-hidden className={`absolute -bottom-[6px] size-[11px] rotate-45 border-r border-b border-line bg-white ${n === 0 ? "left-[52px]" : "left-[calc(50%-6px)]"}`} />
                  </div>
                )}
                <button
                  onClick={() => setSel(n)}
                  aria-pressed={active}
                  aria-label={`${sizeLabel(lot.marla, city)} ${noun}, ${lot.open ? lot.area.name : "over your budget, from"} ${pkrLong(lot.area.price)}`}
                  className="group block w-full rounded-[10px] text-center focus-visible:ring-4 focus-visible:ring-brand-400/25 focus-visible:outline-none"
                >
                  <span className="relative mb-[10px] block" style={{ aspectRatio: `${lot.w} / ${lot.h}` }}>
                    {kind === "plots" && <Lawn w={lot.w} on={on} />}
                    <Image
                      src={`/img/street/house-${lot.marla}-line.webp`}
                      alt=""
                      width={lot.w}
                      height={lot.h}
                      className={`absolute transition-opacity duration-500 ${kind === "plots" ? `inset-x-[9%] bottom-[7%] h-auto w-[82%] ${on ? "opacity-45" : "opacity-15"}` : `inset-0 size-full ${on ? "opacity-0 delay-300" : "opacity-60 group-hover:opacity-90"}`}`}
                    />
                    {kind === "homes" && (
                      <Image
                        src={`/img/street/house-${lot.marla}.webp`}
                        alt=""
                        width={lot.w}
                        height={lot.h}
                        className={`street-house absolute inset-0 size-full ${on ? "is-built" : ""}`}
                        style={{ transitionDelay: `${n * 70}ms` }}
                      />
                    )}
                  </span>
                  <span className="relative block h-[90px] pt-[10px]">
                    <span className={`flex items-center gap-[7px] text-[12.5px] font-medium whitespace-nowrap transition-colors ${active ? "text-brand-600" : "text-ink/75"}`}>
                      <span className="h-[7px] flex-1 border-l border-current bg-[linear-gradient(currentColor,currentColor)] bg-[length:100%_1px] bg-center bg-no-repeat opacity-60" />
                      {sizeLabel(lot.marla, city)}
                      <span className="h-[7px] flex-1 border-r border-current bg-[linear-gradient(currentColor,currentColor)] bg-[length:100%_1px] bg-center bg-no-repeat opacity-60" />
                    </span>
                    <span className={`mt-[6px] block truncate text-[13px] ${lot.open ? "text-ink/80" : "text-muted"}`}>{lot.area.name}</span>
                    <span className="block truncate text-[12px] text-muted">{lot.area.cityName}</span>
                    <span className={`mt-[1px] block text-[13.5px] whitespace-nowrap tabular-nums ${lot.open ? "font-semibold text-ink" : "text-muted"}`}>
                      {pkrLong(lot.area.price)}
                    </span>
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Chosen house, on phones */}
      <div className="mt-[12px] flex items-center gap-[12px] rounded-[14px] border border-line bg-white p-[12px] shadow-soft lg:hidden">{details}</div>

      {/* Budget slider */}
      <div className="mt-[18px] flex items-end gap-[14px] lg:mt-[10px] lg:gap-[22px]">
        <span className="shrink-0 text-[12.5px] leading-[12px] text-muted">50 Lakh</span>
        <div className="relative flex-1 pt-[36px]">
          <span aria-hidden className="budget-bubble tabular-nums" style={{ left: `calc(${pct}% + ${12 - pct * 0.24}px)` }}>{pkrLong(budget)}</span>
          <input
            id="budget-range"
            type="range"
            min={0}
            max={STOPS.length - 1}
            step={1}
            value={i}
            onChange={(e) => setI(+e.target.value)}
            aria-label="Your budget"
            aria-valuetext={pkrLong(budget)}
            className="budget-range block w-full"
            style={{ ["--p" as string]: `${pct}%` }}
          />
        </div>
        <span className="shrink-0 text-[12.5px] leading-[12px] text-muted">15 Crore</span>
      </div>

      {/* Other areas for the chosen size */}
      <div className="mt-[14px] flex flex-col gap-[10px] text-[13px] lg:min-h-[34px] lg:flex-row lg:items-center lg:gap-[12px]">
        <span className="shrink-0 text-muted" aria-live="polite">
          {chosen.others.length > 0
            ? `${sizeLabel(chosen.marla, city)} also fits in`
            : openCount === 0
              ? `Nothing ${city === "all" ? "" : `in ${cityName(city)} `}at this budget yet.`
              : `${openCount} of 5 sizes fit your budget, in ${areas} ${areas === 1 ? "area" : "areas"}.`}
        </span>
        {chosen.others.length > 0 && (
          <div className="swipe-row -mx-[16px] flex gap-[6px] overflow-x-auto px-[16px] sm:mx-0 sm:px-0">
            {chosen.others.slice(0, 5).map((o) => (
              <button key={o.key} onClick={() => setPicked((p) => ({ ...p, [sel]: o.key }))} className="shrink-0 rounded-full border border-line bg-white px-[12px] py-[5px] text-[12.5px] text-ink transition hover:border-brand-400 hover:text-brand-600">
                {o.name} <span className="text-muted">{pkrLong(o.price).replace("PKR ", "")}</span>
              </button>
            ))}
          </div>
        )}
        <Link href={openCount === 0 ? "/wanted#post" : "/projects/plan-your-investment"} className="inline-flex shrink-0 items-center gap-[5px] font-medium text-brand-600 hover:underline lg:ml-auto">
          {openCount === 0 ? "Post a Wanted request" : "Get a personal shortlist"} <ArrowRight className="size-[14px]" />
        </Link>
      </div>
      <p className="mt-[6px] text-[12px] text-muted">Indicative asking prices from Zamulk listings. The final price depends on block, facing and condition.</p>
    </section>
  );
}
