"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { HomeHead, SEC } from "./Discover";
import { CITY_RATES, RATES_NOTE, areaHref, cityRate, pkr, type Deal } from "@/lib/rates";
import { searchHref } from "@/lib/search";

/* ---------- the painted map ----------
 * public/img/pakistan-relief.webp is cut to the official outline (Natural Earth, Pakistan view), 1176 × 980.
 * x = (lng − 60.844379) × 60.376 + 21.2 and y = (37.054484 − lat) × 70 + 24.4 turn a place into picture units.
 */
const ART = { src: "/img/pakistan-relief.webp", w: 1176, h: 980 };

type Spot = {
  /** where the city sits on the picture (Islamabad and Rawalpindi are nudged apart so both dots show) */
  pin: [number, number];
  /** price label on wide screens: which edge is held, and where its middle is */
  label: ["l" | "r", number, number];
  /** the same on phones, where labels take up far more of the map */
  small: ["l" | "r", number, number];
  /** painted landmark: centre and radii */
  mark?: [number, number, number, number];
};

const SPOTS: Record<string, Spot> = {
  islamabad: { pin: [764, 256], label: ["l", 912, 262], small: ["r", 1176, 262], mark: [795, 226, 116, 66] },
  rawalpindi: { pin: [750, 275], label: ["r", 520, 92], small: ["r", 440, 60] },
  lahore: { pin: [837, 412], label: ["l", 908, 530], small: ["r", 1176, 580], mark: [822, 383, 52, 66] },
  faisalabad: { pin: [763, 417], label: ["r", 470, 322], small: ["r", 440, 246] },
  karachi: { pin: [393, 878], label: ["l", 690, 902], small: ["l", 690, 902], mark: [440, 812, 78, 52] },
};

const pct = (n: number, of: number) => `${((n / of) * 100).toFixed(3)}%`;

const DEALS: [Deal, string][] = [["homes", "Homes for sale"], ["plots", "Plots for sale"], ["rent", "Homes for rent"]];
const SIZES: [string, number][] = [["5 Marla", 5], ["10 Marla", 10], ["1 Kanal", 20]];
const AREAS = 6;

/** What property costs in each city, from Zamulk's own listings. Pick a city on the map or by name. */
export function MarketMap() {
  const [deal, setDeal] = useState<Deal>("homes");
  const [slug, setSlug] = useState("islamabad");
  const city = cityRate(slug)!;
  const { v, n } = city[deal];
  const per = deal === "rent" ? "a month, per marla" : "per marla";
  const areas = city.areas.flatMap((a) => (a[deal] ? [{ name: a.name, v: a[deal].v, href: areaHref(slug, a.name) }] : [])).sort((a, b) => b.v - a.v).slice(0, AREAS);

  return (
    <section id="market" className={`${SEC} sec-gap scroll-mt-[60px]`}>
      <div className="flex flex-wrap items-end justify-between gap-[14px]">
        <HomeHead title="Property prices by city" />
        <div className="flex w-full rounded-full bg-page p-[4px] sm:w-auto" role="group" aria-label="Show prices for">
          {DEALS.map(([d, l]) => (
            <button key={d} onClick={() => setDeal(d)} aria-pressed={deal === d} className={`h-[34px] flex-1 rounded-full px-[10px] text-[12.5px] font-medium whitespace-nowrap transition sm:px-[18px] sm:text-[13.5px] ${deal === d ? "bg-white text-ink shadow-soft" : "text-ink/60 hover:text-ink"}`}>
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-[18px] grid items-center gap-[22px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-[48px]">
        <ReliefMap deal={deal} selected={slug} onPick={setSlug} />

        <div key={`${slug}-${deal}`} className="pop-in rounded-[18px] border border-line p-[18px] lg:p-[26px]" aria-live="polite">
          <h3 className="text-[15px] font-medium text-ink">{city.name}</h3>
          <div className="mt-[4px] flex flex-wrap items-baseline gap-x-[8px]">
            <span className="font-display text-[28px] leading-tight font-bold text-ink tabular-nums">{pkr(v)}</span>
            <span className="text-[14px] text-muted">{per}</span>
          </div>

          <dl className="mt-[16px] grid grid-cols-3 gap-[8px]">
            {SIZES.map(([l, m]) => (
              <div key={l} className="rounded-[12px] bg-page px-[9px] py-[10px] lg:px-[12px]">
                <dt className="text-[12.5px] text-muted">{l}</dt>
                <dd className="mt-[2px] text-[13px] font-semibold whitespace-nowrap text-ink tabular-nums lg:text-[15px]">{pkr(v * m).replace("PKR ", "")}</dd>
              </div>
            ))}
          </dl>

          {areas.length > 0 && (
            <table className="mt-[18px] w-full text-[14px]">
              <thead>
                <tr className="text-left text-[12.5px] text-muted">
                  <th className="pb-[6px] font-medium">Area</th>
                  <th className="pb-[6px] text-right font-medium">{deal === "rent" ? "Rent per marla" : "Per marla"}</th>
                </tr>
              </thead>
              <tbody>
                {areas.map((a) => (
                  <tr key={a.name} className="border-t border-line">
                    <td className="py-[9px] text-ink">{a.href ? <Link href={a.href} className="hover:text-brand-600 hover:underline">{a.name}</Link> : a.name}</td>
                    <td className="py-[9px] text-right font-medium text-ink tabular-nums">{pkr(a.v).replace("PKR ", "")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <Link href={searchHref(deal === "rent" ? "rent" : "buy", { city: slug, type: deal === "plots" ? "plot" : "house" })} className="mt-[16px] inline-flex items-center gap-[6px] text-[14px] font-semibold text-brand-600 hover:underline">
            {deal === "plots" ? "Plots" : "Houses"} for {deal === "rent" ? "rent" : "sale"} in {city.name} <ArrowRight className="size-[16px]" />
          </Link>
          <p className="mt-[10px] text-[12px] leading-relaxed text-muted">{RATES_NOTE} {city.name}: {n} listings.</p>
        </div>
      </div>
    </section>
  );
}

/* ---------- painted map of Pakistan ---------- */

function ReliefMap({ deal, selected, onPick }: { deal: Deal; selected: string; onPick: (slug: string) => void }) {
  const at = ([x, y]: [number, number]) => ({ left: pct(x, ART.w), top: pct(y, ART.h) });
  return (
    <div
      role="group"
      aria-label="Map of Pakistan with the price per marla in each city"
      className="relative mx-auto aspect-[1176/980] w-full max-w-[640px]"
    >
      <Image src={ART.src} alt="" width={ART.w} height={ART.h} unoptimized className="rm-art absolute inset-0 size-full select-none" draggable={false} />

      {/* landmarks: the same picture again, lifted a little when its city is chosen */}
      {CITY_RATES.map((c) => {
        const m = SPOTS[c.slug]?.mark;
        if (!m) return null;
        const [cx, cy, rx, ry] = m;
        const [w, h, x, y] = [rx * 2, ry * 2, cx - rx, cy - ry];
        return (
          <span
            key={c.slug}
            aria-hidden
            onClick={() => onPick(c.slug)}
            className={`rm-mark ${selected === c.slug ? "is-sel" : ""}`}
            style={{
              ...at([x, y]), width: pct(w, ART.w), height: pct(h, ART.h),
              backgroundImage: `url(${ART.src})`,
              backgroundSize: `${(ART.w / w) * 100}% ${(ART.h / h) * 100}%`,
              backgroundPosition: `${(x / (ART.w - w)) * 100}% ${(y / (ART.h - h)) * 100}%`,
            }}
          />
        );
      })}

      {(["label", "small"] as const).map((size) => (
        <svg key={size} viewBox={`0 0 ${ART.w} ${ART.h}`} aria-hidden className={`pointer-events-none absolute inset-0 size-full ${size === "label" ? "hidden sm:block" : "sm:hidden"}`}>
          {CITY_RATES.map((c) => {
            const s = SPOTS[c.slug];
            if (!s) return null;
            const [, x, y] = s[size];
            /* phone labels on the right are held by their right edge, so the line meets them at the left */
            const x1 = size === "small" && s.small[0] === "r" && x > 1000 ? 900 : x;
            const line = { x1, y1: y, x2: s.pin[0], y2: s.pin[1], vectorEffect: "non-scaling-stroke" as const };
            return (
              <g key={c.slug}>
                <line {...line} stroke="#fff" strokeOpacity={0.6} strokeWidth={2.5} />
                <line {...line} stroke={selected === c.slug ? "#1875e5" : "#6d7f97"} strokeWidth={selected === c.slug ? 1.6 : 1} className="transition-[stroke] duration-300" />
              </g>
            );
          })}
        </svg>
      ))}

      {CITY_RATES.map((c) => {
        const s = SPOTS[c.slug];
        if (!s) return null;
        const on = selected === c.slug;
        const v = c[deal].v;
        const pos = {
          "--x": pct(s.label[1], ART.w), "--y": pct(s.label[2], ART.h), "--dx": s.label[0] === "r" ? "-100%" : "0%",
          "--sx": pct(s.small[1], ART.w), "--sy": pct(s.small[2], ART.h), "--sdx": s.small[0] === "r" ? "-100%" : "0%",
        } as CSSProperties;
        return (
          <span key={c.slug} className="contents">
            <span aria-hidden className={`rm-dot ${on ? "is-sel" : ""}`} style={at(s.pin)} />
            <button
              type="button"
              onClick={() => onPick(c.slug)}
              aria-pressed={on}
              aria-label={`${c.name}: ${pkr(v)} per marla${deal === "rent" ? " a month" : ""}`}
              className={`rm-pill ${on ? "is-sel" : ""}`}
              style={pos}
            >
              <span className="text-ink">{c.name}</span>
              <span className="text-brand-600 tabular-nums">{pkr(v).replace("PKR ", "")}</span>
            </button>
          </span>
        );
      })}
    </div>
  );
}
