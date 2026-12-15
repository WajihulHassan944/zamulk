"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, BadgeCheck, CalendarClock, MapPin, ShieldCheck, Sparkles, TrendingDown, TrendingUp } from "lucide-react";
import { HomeHead, SEC } from "./Discover";
import { WhatsAppIcon } from "../icons";
import { requestContact } from "../LeadGate";
import { delay } from "../motion-utils";
import { formatPKR } from "@/lib/listings";
import { projects } from "@/lib/projects";
import { CITIES } from "@/lib/places";

const WHY: Record<string, { score: number; ret: string; reasons: string[] }> = {};
const REASONS = [
  ["Expressway frontage", "NOC approved", "Possession in 2027"],
  ["Motorway access", "Low entry price", "Fast construction pace"],
  ["Ready to move", "Strong rental demand", "Resale above launch"],
  ["Gated, developed blocks", "3-year easy plan", "Schools & hospital nearby"],
];
projects.forEach((p, i) => (WHY[p.id] = { score: [8.8, 8.4, 8.1, 7.9, 7.7, 7.5, 7.3][i % 7], ret: ["18–22%", "15–19%", "12–15%", "14–18%"][i % 4], reasons: REASONS[i % REASONS.length] }));

/** 4 · Investment advisor: the projects and areas Zamulk itself rates as good investments. */
export function InvestmentAdvisor() {
  const picks = projects.slice(0, 3);
  return (
    <section id="projects" className={`${SEC} pt-[40px] lg:pt-[54px]`}>
      <HomeHead eyebrow="Investment advisor" title="Where Zamulk would invest right now" sub="Our research desk scores projects on approvals, construction pace, location and resale history. Here are this month’s top picks." href="/projects" cta="All projects" />
      <div className="mt-[16px] grid gap-[14px] lg:mt-[22px] lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-[22px]">
        {/* advisor card */}
        <div data-reveal className="relative overflow-hidden rounded-[18px] bg-[linear-gradient(160deg,#0b1f44,#14407e)] p-[18px] text-white shadow-float lg:p-[22px]">
          <div className="flex items-center gap-[12px]">
            <span className="relative size-[54px] overflow-hidden rounded-full ring-2 ring-white/40">
              <Image src="/img/broker-5.jpg" alt="Ayesha Tariq" fill sizes="54px" className="object-cover" />
            </span>
            <span className="leading-tight">
              <b className="block text-[15.5px]">Ayesha Tariq</b>
              <span className="text-[12.5px] text-white/75">Investment advisor, Zamulk</span>
            </span>
          </div>
          <p className="mt-[14px] text-[14px] leading-relaxed text-white/90">“Tell me your budget and how long you can wait. I’ll shortlist projects that fit, with the real payment plan, not the brochure one.”</p>
          <ul className="mt-[14px] space-y-[8px] text-[13px] text-white/85">
            {["Free, no obligation", "Reply on WhatsApp in 15 min", "Only NOC-approved projects"].map((t) => (
              <li key={t} className="flex items-center gap-[8px]">
                <BadgeCheck className="size-[15px] text-[#7cc0ff]" /> {t}
              </li>
            ))}
          </ul>
          <Link href="/projects/plan-your-investment" className="mt-[18px] flex h-[44px] items-center justify-center gap-[8px] rounded-[12px] bg-white text-[14px] font-semibold text-brand-700 transition hover:bg-brand-50">
            Plan my investment <ArrowRight className="size-[16px]" />
          </Link>
          <button onClick={() => requestContact({ id: "advisor", agency: "Zamulk investment desk", title: "Investment advice", via: "whatsapp" })} className="mt-[8px] flex h-[44px] w-full items-center justify-center gap-[8px] rounded-[12px] bg-[#1faa53] text-[14px] font-semibold transition hover:bg-[#178f45]">
            <WhatsAppIcon className="size-[18px]" /> Ask Ayesha on WhatsApp
          </button>
        </div>
        {/* picks */}
        <div className="swipe-row -mx-[16px] flex gap-[14px] overflow-x-auto px-[16px] pb-[10px] sm:-mx-[24px] sm:px-[24px] lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-[20px] lg:overflow-visible lg:p-0">
          {picks.map((p, i) => {
            const w = WHY[p.id];
            return (
              <article key={p.id} data-reveal style={delay(i * 80)} className="card hover-lift img-zoom flex w-[82%] max-w-[330px] shrink-0 flex-col overflow-hidden lg:w-auto lg:max-w-none">
                <div className="relative h-[150px] overflow-hidden">
                  <Image src={p.img} alt={p.name} fill sizes="(min-width:1024px) 330px, 82vw" className="object-cover" />
                  <span className="absolute top-[10px] left-[10px] flex items-center gap-[5px] rounded-full bg-white/95 px-[9px] py-[4px] text-[12px] font-bold text-ink">
                    <Sparkles className="size-[13px] text-brand-600" /> Zamulk score {w.score}
                  </span>
                  <span className="absolute right-[10px] bottom-[10px] rounded-[8px] bg-verified-dark/95 px-[9px] py-[4px] text-[12px] font-semibold text-white">Est. {w.ret} in 3 yrs</span>
                </div>
                <div className="flex flex-1 flex-col p-[14px]">
                  <div className="text-[15.5px] font-bold text-ink">{p.name}</div>
                  <div className="mt-[3px] flex items-center gap-[5px] text-[13px] text-muted">
                    <MapPin className="size-[14px]" /> {p.location}
                  </div>
                  <ul className="mt-[10px] space-y-[5px] text-[13px] text-[#3d4b60]">
                    {w.reasons.map((r) => (
                      <li key={r} className="flex items-center gap-[7px]">
                        <ShieldCheck className="size-[14px] text-verified-dark" /> {r}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto flex items-end justify-between border-t border-line pt-[10px]">
                    <span className="text-[12.5px] text-muted">
                      From <b className="block text-[15px] text-brand-600">{formatPKR(p.from)}</b>
                    </span>
                    <span className="flex items-center gap-[5px] text-[12.5px] text-ink/80">
                      <CalendarClock className="size-[14px]" /> {p.downPct}% down · {p.years} yrs
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ───────── Market insights with an area picker + compact area guides ───────── */

const AREAS = [
  { k: "Bahria Town Phase 8", city: "rawalpindi", base: 1.62, slope: 0.055 },
  { k: "DHA Phase 2, Islamabad", city: "islamabad", base: 2.6, slope: 0.07 },
  { k: "DHA Phase 6, Lahore", city: "lahore", base: 2.2, slope: 0.045 },
  { k: "Gulberg Greens", city: "islamabad", base: 3.1, slope: 0.03 },
  { k: "DHA City, Karachi", city: "karachi", base: 0.62, slope: -0.004 },
  { k: "B-17, Islamabad", city: "islamabad", base: 0.95, slope: 0.035 },
];
const SIZES = [
  { k: "5 Marla", m: 0.55 },
  { k: "10 Marla", m: 1 },
  { k: "1 Kanal", m: 1.85 },
];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WOBBLE = [0, 0.4, 0.2, 0.7, 0.5, 1.1, 0.9, 1.4, 1.6, 1.5, 1.9, 2.2];

function series(a: (typeof AREAS)[number], m: number) {
  return WOBBLE.map((w, i) => +(a.base * m * (1 + (a.slope * i) / 3 + (w - 1) * 0.012 * Math.sign(a.slope || 1))).toFixed(2));
}

function AreaChart({ pts }: { pts: number[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 560;
  const H = 150;
  const lo = Math.min(...pts) * 0.97;
  const hi = Math.max(...pts) * 1.02;
  const x = (i: number) => (i / (pts.length - 1)) * W;
  const y = (v: number) => H - ((v - lo) / (hi - lo)) * H;
  const line = pts.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const h = hover ?? pts.length - 1;
  return (
    <div
      className="relative"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setHover(Math.max(0, Math.min(pts.length - 1, Math.round(((e.clientX - r.left) / r.width) * (pts.length - 1)))));
      }}
      onPointerLeave={() => setHover(null)}
    >
      <svg viewBox={`0 -12 ${W} ${H + 24}`} className="h-[170px] w-full overflow-visible" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="aig" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#1875e5" stopOpacity="0.25" />
            <stop offset="1" stopColor="#1875e5" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 0.5, 1].map((g) => (
          <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} stroke="#e3eaf3" strokeDasharray="4 5" vectorEffect="non-scaling-stroke" />
        ))}
        <path d={`${line} L${W},${H} L0,${H} Z`} fill="url(#aig)" />
        <path d={line} fill="none" stroke="#1875e5" strokeWidth="2.4" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        <line x1={x(h)} x2={x(h)} y1={y(pts[h])} y2={H} stroke="#1875e5" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="pointer-events-none absolute size-[12px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-brand-600 shadow" style={{ left: `${(h / (pts.length - 1)) * 100}%`, top: `${((y(pts[h]) + 12) / (H + 24)) * 170}px` }} />
      <span className="pointer-events-none absolute -translate-x-1/2 rounded-[8px] bg-brand-600 px-[8px] py-[3px] text-[12px] font-bold whitespace-nowrap text-white" style={{ left: `clamp(40px, ${(h / (pts.length - 1)) * 100}%, calc(100% - 40px))`, top: `${Math.max(0, ((y(pts[h]) + 12) / (H + 24)) * 170 - 34)}px` }}>
        {MONTHS[h]} · PKR {pts[h] >= 1 ? `${pts[h].toFixed(2)} Cr` : `${Math.round(pts[h] * 100)} Lac`}
      </span>
      <div className="mt-[4px] flex justify-between text-[11.5px] text-muted">
        {MONTHS.map((m) => (
          <span key={m}>{m}</span>
        ))}
      </div>
    </div>
  );
}

export function AreaInsights() {
  const [area, setArea] = useState(0);
  const [size, setSize] = useState(1);
  const a = AREAS[area];
  const pts = series(a, SIZES[size].m);
  const chg = ((pts[pts.length - 1] - pts[0]) / pts[0]) * 100;
  const guides = CITIES.slice(0, 6);
  return (
    <section className={`${SEC} pt-[40px] lg:pt-[54px]`}>
      <HomeHead eyebrow="Market insights" title="Check prices in any area" sub="Average asking prices from live listings. Refreshed every 3 days, so you always see where an area is heading." href="/real-estate-reports" cta="Market reports" />
      <div className="mt-[16px] grid gap-[18px] lg:mt-[22px] lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-[24px]">
        <div data-reveal className="card min-w-0 p-[16px] lg:p-[22px]">
          <div className="swipe-row -mx-[4px] flex gap-[6px] overflow-x-auto px-[4px] pb-[4px]">
            {AREAS.map((x, i) => (
              <button key={x.k} onClick={() => setArea(i)} aria-pressed={area === i} className={`h-[32px] shrink-0 rounded-full border px-[12px] text-[12.5px] font-semibold transition ${area === i ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-white text-ink hover:border-brand-300"}`}>
                {x.k}
              </button>
            ))}
          </div>
          <div className="mt-[14px] flex flex-wrap items-end justify-between gap-[10px]">
            <div>
              <div className="text-[13px] text-muted">
                <b className="text-ink">{a.k}</b> · {SIZES[size].k} plot, average price
              </div>
              <div key={`${area}-${size}`} className="pop-in mt-[4px] flex items-center gap-[10px]">
                <span className="font-display text-[24px] font-extrabold text-ink tabular-nums">PKR {pts[11] >= 1 ? `${pts[11].toFixed(2)} Cr` : `${Math.round(pts[11] * 100)} Lac`}</span>
                <span className={`flex items-center gap-[4px] rounded-full px-[8px] py-[3px] text-[12.5px] font-bold ${chg >= 0 ? "bg-[#e7f7ee] text-verified-dark" : "bg-[#fdecec] text-[#b91c1c]"}`}>
                  {chg >= 0 ? <TrendingUp className="size-[14px]" /> : <TrendingDown className="size-[14px]" />}
                  {chg >= 0 ? "+" : ""}
                  {chg.toFixed(1)}% this year
                </span>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-[3px] rounded-[10px] bg-page p-[3px]">
              {SIZES.map((s, i) => (
                <button key={s.k} onClick={() => setSize(i)} aria-pressed={size === i} className={`h-[30px] rounded-[8px] px-[10px] text-[12.5px] font-semibold transition ${size === i ? "bg-white text-brand-700 shadow-soft" : "text-ink/75"}`}>
                  {s.k}
                </button>
              ))}
            </div>
          </div>
          <div key={`${area}-${size}-c`} className="mt-[10px]">
            <AreaChart pts={pts} />
          </div>
          <div className="mt-[12px] flex flex-wrap items-center justify-between gap-[8px] text-[12.5px] text-muted">
            <span>Source: Zamulk listings, re-checked every 3 days</span>
            <Link href="/property-assessment" className="font-semibold text-brand-600 hover:underline">
              Get a free valuation for your property →
            </Link>
          </div>
        </div>

        {/* compact area guides */}
        <div data-reveal style={delay(100)}>
          <div className="flex items-center justify-between">
            <h3 className="text-[16px] font-bold text-ink lg:text-[17px]">Area guides</h3>
            <Link href="/all-cities" className="text-[13px] font-semibold text-brand-600 hover:underline">
              All guides
            </Link>
          </div>
          <div className="mt-[12px] grid grid-cols-2 gap-[10px]">
            {guides.map((c) => (
              <Link key={c.slug} href={`/${c.slug}`} className="card hover-lift img-zoom group flex items-center gap-[10px] p-[8px]">
                <span className="relative size-[56px] shrink-0 overflow-hidden rounded-[10px]">
                  <Image src={c.img} alt="" fill sizes="56px" className="object-cover" />
                </span>
                <span className="min-w-0 leading-tight">
                  <span className="block truncate text-[14px] font-bold text-ink group-hover:text-brand-600">{c.name}</span>
                  <span className="block text-[12px] text-muted">{c.societies} societies</span>
                  <span className="block text-[12px] font-semibold text-verified-dark">+{c.trend}%</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
