"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, BadgeCheck, CalendarClock, HardHat, Info, MapPin, Plus, Route, Scale, School, ShieldCheck, Sparkles, Zap } from "lucide-react";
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
export function InvestmentAdvisor({ embedded = false }: { embedded?: boolean }) {
  const picks = projects.slice(0, 3);
  return (
    <section id="research-desk" className={embedded ? "mt-[34px] scroll-mt-[96px]" : `${SEC} sec-gap`}>
      <HomeHead eyebrow="Zamulk research desk" title="Where Zamulk would invest right now" sub="We score projects on approvals, construction pace, location and resale history. Here are this month’s top picks." {...(embedded ? {} : { href: "/projects", cta: "All projects" })} />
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

/** A slim two-line trend: hovering scrubs through the months and drives the price figures. */
function Sparkline({ lines, hover, onHover }: { lines: number[][]; hover: number | null; onHover: (i: number | null) => void }) {
  const W = 400;
  const H = 64;
  const n = lines[0].length;
  const all = lines.flat();
  const lo = Math.min(...all);
  const hi = Math.max(...all);
  const pad = (hi - lo) * 0.12 || 0.1;
  const x = (i: number) => (i / (n - 1)) * W;
  const y = (v: number) => H - ((v - (lo - pad)) / (hi - lo + pad * 2)) * H;
  const path = (pts: number[]) => pts.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const h = hover ?? n - 1;
  const months = MONTHS.slice(12 - n);
  const marks = n <= 4 ? months.map((_, i) => i) : [0, Math.round((n - 1) / 3), Math.round(((n - 1) * 2) / 3), n - 1];
  return (
    <div
      className="relative h-[92px] cursor-crosshair touch-none select-none"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        onHover(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left) / r.width) * (n - 1)))));
      }}
      onPointerLeave={() => onHover(null)}
      aria-hidden
    >
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-x-0 top-[4px] h-[64px] w-full overflow-visible">
        <line x1="0" x2={W} y1={H} y2={H} stroke="#e3eaf3" vectorEffect="non-scaling-stroke" />
        {lines.map((pts, li) => (
          <path key={li} d={path(pts)} fill="none" stroke={COLORS[li]} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        ))}
        {hover !== null && <line x1={x(h)} x2={x(h)} y1="0" y2={H} stroke="#b8c7da" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />}
      </svg>
      {lines.map((pts, li) => (
        <span
          key={li}
          className="pointer-events-none absolute size-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_1px_3px_rgb(14_23_38/0.25)] transition-[left,top] duration-150"
          style={{ background: COLORS[li], left: `${(h / (n - 1)) * 100}%`, top: `${4 + (y(pts[h]) / H) * 64}px` }}
        />
      ))}
      <div className="absolute inset-x-0 bottom-0 flex justify-between text-[11px] text-muted">
        {marks.map((m) => (
          <span key={m} className={m === h && hover !== null ? "font-medium text-ink" : ""}>
            {months[m]}
          </span>
        ))}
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

/** Two areas side by side: price trend, then the five-part area guide. Sits in the market section's second tab. */
export function AreaCompare() {
  const [area, setArea] = useState(0);
  const [vs, setVs] = useState<number | null>(1);
  const [size, setSize] = useState(1);
  const [range, setRange] = useState(2);
  const [hover, setHover] = useState<number | null>(null);
  const [block, setBlock] = useState<string | null>(null);
  const a = AREAS[area];
  const n = RANGES[range].n;
  const ids = vs === null ? [area] : [area, vs];
  const lines = ids.map((i) => series(AREAS[i], SIZES[size].m).slice(12 - n));
  const at = hover ?? n - 1;
  const g = a.guide;
  const open = BLOCKS.find((b) => b.k === block);
  const token = "inline-flex h-[34px] items-center gap-[6px] rounded-[10px] bg-[#EAF4FF] px-[11px] text-[14px] font-medium text-brand-700 transition hover:bg-[#dcebff] [&>span]:flex-none";
  const areaOpts = AREAS.map((x, i) => ({ value: String(i), label: x.short }));

  return (
      <div className="card p-[16px] lg:p-[24px]">
        {/* the question, as a sentence */}
        <div className="flex flex-wrap items-center justify-between gap-[12px]">
          <div className="flex flex-wrap items-center gap-x-[8px] gap-y-[8px] text-[14px] text-muted">
            <Dropdown value={String(size)} onChange={(v) => setSize(+v)} options={SIZES.map((x, i) => ({ value: String(i), label: x.k }))} buttonClass={token} />
            <span>in</span>
            <Dropdown value={String(area)} onChange={(v) => (+v === vs && setVs(area), setArea(+v))} options={areaOpts} buttonClass={token} />
            <span>vs</span>
            <Dropdown
              value={vs === null ? "none" : String(vs)}
              onChange={(v) => setVs(v === "none" ? null : +v)}
              options={[...areaOpts.filter((o) => +o.value !== area), { value: "none", label: "No comparison" }]}
              buttonClass={vs === null ? token.replace("bg-[#EAF4FF] ", "bg-page ").replace("text-brand-700", "text-muted") : token.replace("text-brand-700", "text-[#6d4bd8]").replace("bg-[#EAF4FF]", "bg-[#F1EFFF]").replace("hover:bg-[#dcebff]", "hover:bg-[#e7e3ff]")}
            />
          </div>
          <div className="grid grid-cols-3 gap-[2px] rounded-[9px] bg-page p-[3px]" role="group" aria-label="Time range">
            {RANGES.map((r, i) => (
              <button key={r.k} onClick={() => setRange(i)} aria-pressed={range === i} className={`h-[26px] rounded-[7px] px-[10px] text-[12px] font-medium transition ${range === i ? "bg-white text-brand-700 shadow-soft" : "text-muted hover:text-ink"}`}>
                {r.k}
              </button>
            ))}
          </div>
        </div>

        {/* prices + trend */}
        <div className="mt-[18px] grid items-center gap-[16px] sm:grid-cols-2 lg:mt-[22px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-[28px]">
          {ids.map((i, li) => {
            const pts = lines[li];
            const chg = ((pts[at] - pts[0]) / pts[0]) * 100;
            return (
              <div key={i} className={`min-w-0 ${li ? "sm:border-l sm:border-line sm:pl-[16px] lg:pl-[28px]" : ""}`}>
                <div className="flex items-center gap-[7px] text-[13px] text-muted">
                  <span className="size-[8px] shrink-0 rounded-full" style={{ background: COLORS[li] }} />
                  <span className="truncate">{AREAS[i].short}</span>
                  {hover !== null && <span className="text-ink/60">· {MONTHS[12 - n + at]}</span>}
                </div>
                <div className="mt-[4px] flex flex-wrap items-baseline gap-x-[10px] gap-y-[4px]">
                  <span className="text-[24px] font-semibold tracking-[-0.01em] text-ink tabular-nums lg:text-[26px]">PKR {pkr(pts[at])}</span>
                  <span className={`rounded-full px-[8px] py-[2px] text-[12px] font-medium tabular-nums ${chg >= 0 ? "bg-[#E9F8F1] text-verified-dark" : "bg-[#fdecec] text-[#b91c1c]"}`}>
                    {chg >= 0 ? "+" : ""}
                    {chg.toFixed(0)}%
                  </span>
                </div>
              </div>
            );
          })}
          {vs === null && (
            <button onClick={() => setVs(area === 1 ? 0 : 1)} className="flex h-[52px] items-center justify-center gap-[6px] rounded-[12px] border border-dashed border-[#c9d6e6] text-[13px] font-medium text-brand-700 hover:border-brand-300 hover:bg-[#f5f9ff] sm:ml-[16px] lg:ml-[28px]">
              <Plus className="size-[14px]" /> Compare an area
            </button>
          )}
          <div key={`${area}-${vs}-${size}-${range}`} className="min-w-0 sm:col-span-2 lg:col-span-1 lg:border-l lg:border-line lg:pl-[28px]">
            <Sparkline lines={lines} hover={hover} onHover={setHover} />
          </div>
        </div>

        {/* area guide: the dot carries the status, a tap shows why */}
        <div className="mt-[18px] border-t border-line pt-[16px] lg:mt-[22px]">
          <div className="swipe-row -mx-[4px] flex gap-[8px] overflow-x-auto px-[4px] pb-[2px]">
            {BLOCKS.map(({ k, label, icon: Icon }) => {
              const items = g[k];
              const on = block === k;
              const worst: Status = items.some((x) => x[1] === "no") ? "no" : items.some((x) => x[1] === "part") ? "part" : "ok";
              return (
                <button
                  key={k}
                  onClick={() => setBlock(on ? null : k)}
                  aria-expanded={on}
                  aria-controls="area-guide-detail"
                  title={worst === "ok" ? "All clear" : worst === "part" ? "Check details" : "Missing"}
                  className={`flex h-[38px] shrink-0 items-center gap-[8px] rounded-full border px-[13px] text-[13px] font-medium transition ${on ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-white text-ink hover:border-brand-300"}`}
                >
                  <span className={`size-[7px] rounded-full ${DOT[worst]} ${on ? "ring-2 ring-white" : ""}`} />
                  <Icon className={`size-[14px] ${on ? "text-white/85" : "text-muted"}`} />
                  {label}
                </button>
              );
            })}
            <span className="ml-auto hidden shrink-0 items-center gap-[12px] pl-[8px] text-[12px] text-muted lg:flex">
              <span className="flex items-center gap-[5px]"><span className="size-[6px] rounded-full bg-verified" /> Clear</span>
              <span className="flex items-center gap-[5px]"><span className="size-[6px] rounded-full bg-[#f59e0b]" /> Check</span>
            </span>
          </div>
          {open && (
            <div id="area-guide-detail" className="pop-in mt-[12px] flex flex-wrap items-center gap-x-[20px] gap-y-[8px] rounded-[12px] bg-page px-[14px] py-[11px]">
              {g[open.k].map(([t, st]) => (
                <span key={t} className="flex items-center gap-[7px] text-[13px] text-ink/85">
                  <span className={`size-[6px] shrink-0 rounded-full ${DOT[st]}`} /> {t}
                </span>
              ))}
              <Link href={`/society/${a.city}/${a.slug}`} className="ml-auto text-[13px] font-medium whitespace-nowrap text-brand-600 hover:underline">
                Full {a.short} guide →
              </Link>
            </div>
          )}
        </div>

        <div className="mt-[16px] flex flex-wrap items-center justify-between gap-[10px] text-[12px] text-muted">
          <span>{a.listings} listings · asking prices, not sale prices</span>
          <span className="flex gap-[18px] text-[13px]">
            <Link href="/property-assessment" className="font-medium text-brand-600 hover:underline">
              Value my property →
            </Link>
            <Link href={`/society/${a.city}/${a.slug}`} className="font-medium text-brand-600 hover:underline">
              See listings →
            </Link>
          </span>
        </div>
      </div>
  );
}
