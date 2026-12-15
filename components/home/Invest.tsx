"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, BadgeCheck, CalendarClock, ChevronDown, HardHat, Info, MapPin, Plus, Route, Scale, School, ShieldCheck, Sparkles, TrendingDown, TrendingUp, Zap } from "lucide-react";
import { HomeHead, SEC } from "./Discover";
import { WhatsAppIcon } from "../icons";
import { requestContact } from "../LeadGate";
import { delay } from "../motion-utils";
import { Dropdown } from "../ui/Dropdown";
import { formatPKR } from "@/lib/listings";
import { projects } from "@/lib/projects";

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
      <HomeHead eyebrow="Zamulk research desk" title="Where Zamulk would invest right now" sub="We score projects on approvals, construction pace, location and resale history. Here are this month’s top picks." href="/projects" cta="All projects" />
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
          <Link href="/property-assessment" className="mt-[12px] block text-center text-[12.5px] font-semibold text-white/80 underline-offset-2 hover:text-white hover:underline">
            Selling first? Check your property’s price →
          </Link>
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
      <p className="mt-[10px] flex items-center gap-[6px] text-[12px] text-muted">
        <Info className="size-[13px] shrink-0" /> Returns are estimates from past resale data, not a guarantee. Scores weigh approvals (40%), construction pace (25%), location (20%) and resale history (15%).
      </p>
    </section>
  );
}

/* ───────── Property intelligence: market explorer (compare two areas) + area guide in small blocks ───────── */

type Status = "ok" | "part" | "no";
type Guide = { approvals: [string, Status][]; development: [string, Status][]; utilities: [string, Status][]; nearby: [string, Status][]; access: [string, Status][] };
const AREAS: { k: string; short: string; city: string; slug: string; base: number; slope: number; listings: number; guide: Guide }[] = [
  {
    k: "Bahria Town Phase 8", short: "Bahria Ph 8", city: "rawalpindi", slug: "bahria-town-phase-8", base: 1.62, slope: 0.055, listings: 412,
    guide: {
      approvals: [["Layout plan approved by RDA", "ok"], ["Most blocks: possession given", "ok"], ["Some files still unballoted", "part"]],
      development: [["Roads, parks and boundary wall complete", "ok"], ["Sector F-1 extension under development", "part"]],
      utilities: [["Electricity: IESCO, underground", "ok"], ["Gas: available in most sectors", "part"], ["Water: society bore + tankers", "part"]],
      nearby: [["Grand Jamia Mosque, 5 min", "ok"], ["Bahria International Hospital, 10 min", "ok"], ["Roots, Beaconhouse schools", "ok"]],
      access: [["GT Road, 8 min", "ok"], ["Islamabad Expressway, 12 min", "ok"], ["New Islamabad Airport, 30 min", "ok"]],
    },
  },
  {
    k: "DHA Phase 2, Islamabad", short: "DHA Ph 2", city: "islamabad", slug: "dha-phase-2", base: 2.6, slope: 0.07, listings: 538,
    guide: {
      approvals: [["NOC from CDA", "ok"], ["All sectors possession given", "ok"]],
      development: [["Fully developed, 20+ years", "ok"], ["Commercial avenue expanding", "part"]],
      utilities: [["Electricity: IESCO, underground", "ok"], ["Gas: SNGPL in all sectors", "ok"], ["Water: society supply", "ok"]],
      nearby: [["DHA Grand Mosque, 4 min", "ok"], ["Medical complex, 8 min", "ok"], ["Several schools inside", "ok"]],
      access: [["GT Road frontage", "ok"], ["Islamabad Expressway, 6 min", "ok"], ["Blue Area, 25 min", "ok"]],
    },
  },
  {
    k: "DHA Phase 6, Lahore", short: "DHA Ph 6", city: "lahore", slug: "dha-phase-6", base: 2.2, slope: 0.045, listings: 694,
    guide: {
      approvals: [["LDA approved", "ok"], ["Possession: all main sectors", "ok"]],
      development: [["Developed; some blocks still building", "part"]],
      utilities: [["Electricity: LESCO, underground", "ok"], ["Gas: SNGPL", "ok"], ["Water: society supply", "ok"]],
      nearby: [["Mosques in every sector", "ok"], ["National Hospital, 12 min", "ok"], ["LUMS, 15 min", "ok"]],
      access: [["Ring Road, 5 min", "ok"], ["Allama Iqbal Airport, 15 min", "ok"]],
    },
  },
  {
    k: "Gulberg Greens", short: "Gulberg Greens", city: "islamabad", slug: "gulberg-greens", base: 3.1, slope: 0.03, listings: 221,
    guide: {
      approvals: [["Approved by ICT", "ok"], ["Farmhouse blocks: possession", "ok"]],
      development: [["Main boulevards complete", "ok"], ["Residential blocks building", "part"]],
      utilities: [["Electricity: IESCO", "ok"], ["Gas: not yet in all blocks", "no"], ["Water: bore", "part"]],
      nearby: [["Mosque inside, 3 min", "ok"], ["Hospitals on Expressway, 15 min", "part"]],
      access: [["Islamabad Expressway frontage", "ok"], ["Blue Area, 20 min", "ok"]],
    },
  },
  {
    k: "B-17, Islamabad", short: "B-17", city: "islamabad", slug: "b-17", base: 0.95, slope: 0.035, listings: 307,
    guide: {
      approvals: [["CDA approved private scheme", "ok"], ["Blocks A–E possession", "ok"], ["Newer blocks on files", "part"]],
      development: [["Older blocks developed", "ok"], ["Blocks F onward in progress", "part"]],
      utilities: [["Electricity: IESCO", "ok"], ["Gas: partly", "part"], ["Water: bore", "part"]],
      nearby: [["Mosques in each block", "ok"], ["Hospital on GT Road, 10 min", "part"]],
      access: [["M-1 Motorway interchange, 5 min", "ok"], ["Srinagar Highway, 10 min", "ok"]],
    },
  },
];
const SIZES = [
  { k: "5 Marla", m: 0.55 },
  { k: "10 Marla", m: 1 },
  { k: "1 Kanal", m: 1.85 },
];
const RANGES = [
  { k: "3M", n: 3 },
  { k: "6M", n: 6 },
  { k: "1Y", n: 12 },
];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WOBBLE = [0, 0.4, 0.2, 0.7, 0.5, 1.1, 0.9, 1.4, 1.6, 1.5, 1.9, 2.2];
const COLORS = ["#1875e5", "#8b5cf6"];

function series(a: (typeof AREAS)[number], m: number) {
  return WOBBLE.map((w, i) => +(a.base * m * (1 + (a.slope * i) / 3 + (w - 1) * 0.012 * Math.sign(a.slope || 1))).toFixed(2));
}
const pkr = (v: number) => (v >= 1 ? `${v.toFixed(2)} Cr` : `${Math.round(v * 100)} Lac`);

function CompareChart({ lines, labels }: { lines: number[][]; labels: string[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 760;
  const H = 170;
  const n = lines[0].length;
  const all = lines.flat();
  const lo = Math.min(...all) * 0.96;
  const hi = Math.max(...all) * 1.03;
  const x = (i: number) => (i / (n - 1)) * W;
  const y = (v: number) => H - ((v - lo) / (hi - lo)) * H;
  const path = (pts: number[]) => pts.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const h = hover ?? n - 1;
  const ticks = [hi, (hi + lo) / 2, lo];
  return (
    <div className="grid grid-cols-[44px_minmax(0,1fr)] gap-[6px]">
      <div className="flex h-[190px] flex-col justify-between pt-[2px] pb-[22px] text-right text-[11px] text-muted tabular-nums">
        {ticks.map((t) => (
          <span key={t}>{pkr(t)}</span>
        ))}
      </div>
      <div
        className="relative"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setHover(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left) / r.width) * (n - 1)))));
        }}
        onPointerLeave={() => setHover(null)}
      >
        <svg viewBox={`0 -8 ${W} ${H + 16}`} className="h-[170px] w-full overflow-visible" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="mx-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#1875e5" stopOpacity="0.18" />
              <stop offset="1" stopColor="#1875e5" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 0.5, 1].map((g) => (
            <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} stroke="#e3eaf3" strokeDasharray="4 5" vectorEffect="non-scaling-stroke" />
          ))}
          <path d={`${path(lines[0])} L${W},${H} L0,${H} Z`} fill="url(#mx-fill)" />
          {lines.map((pts, li) => (
            <path key={li} d={path(pts)} fill="none" stroke={COLORS[li]} strokeWidth="2.2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          ))}
          <line x1={x(h)} x2={x(h)} y1="0" y2={H} stroke="#9fb3cc" strokeWidth="1" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
        </svg>
        {lines.map((pts, li) => (
          <span key={li} className="pointer-events-none absolute size-[11px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[2.5px] border-white shadow" style={{ background: COLORS[li], left: `${(h / (n - 1)) * 100}%`, top: `${((y(pts[h]) + 8) / (H + 16)) * 170}px` }} />
        ))}
        <div className="pointer-events-none absolute top-[-4px] rounded-[10px] border border-line bg-white/95 px-[10px] py-[6px] text-[11.5px] shadow-soft backdrop-blur" style={{ left: `clamp(0px, calc(${(h / (n - 1)) * 100}% - 70px), calc(100% - 150px))` }}>
          <b className="block text-ink">{MONTHS[12 - n + h]}</b>
          {lines.map((pts, li) => (
            <span key={li} className="flex items-center gap-[6px] whitespace-nowrap text-ink/80">
              <span className="size-[7px] rounded-full" style={{ background: COLORS[li] }} /> {labels[li]} · <b className="tabular-nums">PKR {pkr(pts[h])}</b>
            </span>
          ))}
        </div>
        <div className="mt-[4px] flex justify-between text-[11px] text-muted">
          {MONTHS.slice(12 - n).map((m) => (
            <span key={m}>{m}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

const BLOCKS = [
  { k: "approvals", label: "Legal & approvals", icon: Scale },
  { k: "development", label: "Development", icon: HardHat },
  { k: "utilities", label: "Utilities", icon: Zap },
  { k: "nearby", label: "Nearby", icon: School },
  { k: "access", label: "Access", icon: Route },
] as const;
const DOT: Record<Status, string> = { ok: "bg-verified", part: "bg-[#f59e0b]", no: "bg-[#ef4444]" };

export function AreaInsights() {
  const [area, setArea] = useState(0);
  const [vs, setVs] = useState<number | null>(1);
  const [size, setSize] = useState(1);
  const [range, setRange] = useState(2);
  const [block, setBlock] = useState<string | null>("approvals");
  const a = AREAS[area];
  const n = RANGES[range].n;
  const ids = vs === null ? [area] : [area, vs];
  const lines = ids.map((i) => series(AREAS[i], SIZES[size].m).slice(12 - n));
  const stat = (i: number, pts: number[]) => ({ now: pts[pts.length - 1], chg: ((pts[pts.length - 1] - pts[0]) / pts[0]) * 100, a: AREAS[i] });
  const g = a.guide;

  return (
    <section className={`${SEC} pt-[40px] lg:pt-[54px]`}>
      <HomeHead eyebrow="Property intelligence" title="Know the market before you make a move" sub="Asking prices from live Zamulk listings, refreshed every 3 days. Compare two areas, then open the guide for the one you like." href="/real-estate-reports" cta="Market reports" />

      <div data-reveal className="card mt-[16px] min-w-0 p-[14px] lg:mt-[22px] lg:p-[22px]">
        {/* controls */}
        <div className="flex flex-wrap items-center gap-x-[18px] gap-y-[10px]">
          <div className="flex min-w-0 flex-1 items-center gap-[8px]">
            <span className="hidden shrink-0 text-[12px] font-semibold text-muted sm:block">Area</span>
            <div className="swipe-row -mx-[4px] flex min-w-0 gap-[6px] overflow-x-auto px-[4px] pb-[2px]">
              {AREAS.map((x, i) => {
                const main = i === area;
                return (
                  <button
                    key={x.k}
                    onClick={() => (i === vs && setVs(area), setArea(i))}
                    aria-pressed={main}
                    className={`h-[32px] shrink-0 rounded-full border px-[12px] text-[12.5px] font-semibold transition ${main ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-white text-ink hover:border-brand-300"}`}
                  >
                    {x.short}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-[8px]">
            <Dropdown
              value={vs === null ? "none" : String(vs)}
              onChange={(v) => setVs(v === "none" ? null : +v)}
              prefix="Compare"
              icon={<span className="size-[8px] rounded-full" style={{ background: COLORS[1] }} />}
              options={[{ value: "none", label: "Off" }, ...AREAS.map((x, i) => ({ value: String(i), label: x.short })).filter((o) => +o.value !== area)]}
            />
            <div className="grid grid-cols-3 gap-[3px] rounded-[10px] bg-page p-[3px]">
              {SIZES.map((s, i) => (
                <button key={s.k} onClick={() => setSize(i)} aria-pressed={size === i} className={`h-[28px] rounded-[8px] px-[9px] text-[12px] font-semibold transition ${size === i ? "bg-white text-brand-700 shadow-soft" : "text-ink/75"}`}>
                  {s.k}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-[3px] rounded-[10px] bg-page p-[3px]">
              {RANGES.map((r, i) => (
                <button key={r.k} onClick={() => setRange(i)} aria-pressed={range === i} className={`h-[28px] rounded-[8px] px-[9px] text-[12px] font-semibold transition ${range === i ? "bg-white text-brand-700 shadow-soft" : "text-ink/75"}`}>
                  {r.k}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-[16px] grid gap-[16px] lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-[24px]">
          {/* stats */}
          <div className="grid grid-cols-2 gap-[10px] lg:grid-cols-1 lg:content-start">
            {ids.map((i, li) => {
              const s = stat(i, lines[li]);
              return (
                <div key={`${i}-${size}-${range}`} className="pop-in rounded-[12px] border border-line p-[12px]">
                  <div className="flex items-center gap-[6px] text-[12px] font-semibold text-ink">
                    <span className="size-[8px] rounded-full" style={{ background: COLORS[li] }} /> {s.a.k}
                  </div>
                  <div className="mt-[2px] text-[11.5px] text-muted">{SIZES[size].k} plot · average asking</div>
                  <div className="mt-[6px] flex flex-wrap items-center gap-[8px]">
                    <span className="font-display text-[20px] font-extrabold text-ink tabular-nums">PKR {pkr(s.now)}</span>
                    <span className={`flex items-center gap-[3px] rounded-full px-[7px] py-[2px] text-[11.5px] font-bold ${s.chg >= 0 ? "bg-[#e7f7ee] text-verified-dark" : "bg-[#fdecec] text-[#b91c1c]"}`}>
                      {s.chg >= 0 ? <TrendingUp className="size-[12px]" /> : <TrendingDown className="size-[12px]" />}
                      {s.chg >= 0 ? "+" : ""}
                      {s.chg.toFixed(1)}% ({RANGES[range].k})
                    </span>
                  </div>
                </div>
              );
            })}
            {vs === null && (
              <button onClick={() => setVs(area === 1 ? 0 : 1)} className="flex items-center justify-center gap-[6px] rounded-[12px] border border-dashed border-[#c9d6e6] p-[12px] text-[12.5px] font-semibold text-brand-700 hover:border-brand-300 hover:bg-brand-50/50">
                <Plus className="size-[14px]" /> Compare with another area
              </button>
            )}
          </div>
          <div key={`${area}-${vs}-${size}-${range}`} className="min-w-0">
            <CompareChart lines={lines} labels={ids.map((i) => AREAS[i].short)} />
          </div>
        </div>

        <div className="mt-[12px] flex flex-wrap items-center justify-between gap-[8px] border-t border-line pt-[12px] text-[12px] text-muted">
          <span className="flex items-center gap-[6px]">
            <Info className="size-[14px]" /> Based on {a.listings} listings · refreshed 2 days ago · asking prices, not sale prices
          </span>
          <span className="flex gap-[16px]">
            <Link href="/property-assessment" className="font-semibold text-brand-600 hover:underline">
              Value my property →
            </Link>
            <Link href={`/society/${a.city}/${a.slug}`} className="font-semibold text-brand-600 hover:underline">
              Listings in {a.short} →
            </Link>
          </span>
        </div>
      </div>

      {/* area guide: small blocks, open only what you need */}
      <div data-reveal style={delay(80)} className="mt-[18px]">
        <div className="flex items-end justify-between gap-[10px]">
          <h3 className="text-[15.5px] font-bold text-ink lg:text-[16.5px]">
            {a.k} <span className="font-normal text-muted">· at a glance</span>
          </h3>
          <Link href={`/society/${a.city}/${a.slug}`} className="text-[13px] font-semibold whitespace-nowrap text-brand-600 hover:underline">
            Full area guide →
          </Link>
        </div>
        <div className="mt-[10px] grid grid-cols-2 gap-[8px] sm:grid-cols-3 lg:grid-cols-5 lg:gap-[12px]">
          {BLOCKS.map(({ k, label, icon: Icon }) => {
            const items = g[k];
            const on = block === k;
            const worst: Status = items.some((x) => x[1] === "no") ? "no" : items.some((x) => x[1] === "part") ? "part" : "ok";
            return (
              <div key={k} className={`card self-start overflow-hidden transition ${on ? "border-brand-300 ring-4 ring-brand-400/10" : ""}`}>
                <button onClick={() => setBlock(on ? null : k)} aria-expanded={on} className="flex w-full items-center gap-[9px] p-[11px] text-left">
                  <span className={`grid size-[30px] shrink-0 place-items-center rounded-[9px] ${on ? "bg-brand-600 text-white" : "bg-brand-50 text-brand-600"}`}>
                    <Icon className="size-[15px]" />
                  </span>
                  <span className="min-w-0 flex-1 leading-tight">
                    <b className="block truncate text-[13px] text-ink">{label}</b>
                    <span className="flex items-center gap-[5px] text-[11.5px] text-muted">
                      <span className={`size-[6px] rounded-full ${DOT[worst]}`} /> {worst === "ok" ? "All clear" : worst === "part" ? "Check details" : "Missing"}
                    </span>
                  </span>
                  <ChevronDown className={`size-[15px] shrink-0 text-ink/50 transition-transform ${on ? "rotate-180" : ""}`} />
                </button>
                {on && (
                  <ul className="pop-in space-y-[6px] border-t border-line px-[11px] py-[10px]">
                    {items.map(([t, st]) => (
                      <li key={t} className="flex items-start gap-[7px] text-[12px] leading-snug text-ink/85">
                        <span className={`mt-[5px] size-[6px] shrink-0 rounded-full ${DOT[st]}`} /> {t}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
