"use client";

import Image from "next/image";
import Link from "next/link";
import { Camera, Check, ChevronLeft, ChevronRight, ClipboardCheck, Flag, Heart, Info, Share2, ShieldCheck, Tag } from "lucide-react";
import { useRef, useState } from "react";
import { delay } from "../motion-utils";
import { formatPKR, type Listing } from "@/lib/listings";
import { FreshBadge } from "../search/ResultCard";

export function TopActions() {
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-wrap gap-[8px] lg:gap-[10px]">
      <button onClick={() => setSaved((s) => !s)} aria-pressed={saved} className="action-btn">
        <Heart key={String(saved)} className={`size-[16px] ${saved ? "heart-pop fill-[#ff4d6d] text-[#ff4d6d]" : ""}`} /> {saved ? "Saved" : "Save"}
      </button>
      <button
        onClick={() => {
          navigator.clipboard?.writeText(window.location.href).catch(() => {});
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1800);
        }}
        className="action-btn relative"
      >
        {copied ? <Check className="size-[16px] text-verified" strokeWidth={2.6} /> : <Share2 className="size-[16px]" />} {copied ? "Link copied" : "Share"}
      </button>
      <button className="action-btn">
        <Flag className="size-[16px]" /> Report
      </button>
    </div>
  );
}

const STEPS = [
  { icon: ClipboardCheck, title: "Listed on Zamulk", sub: "21 days ago", tone: "blue" },
  { icon: Camera, title: "Photos verified by Zamulk", sub: "High-quality, recent photos · 18 days ago", tone: "blue" },
  { icon: ShieldCheck, title: "Owner re-confirmed availability", sub: "9 hours ago", tone: "green" },
  { icon: Tag, title: "Price unchanged", sub: "For the last 21 days", tone: "green" },
] as const;

/** Trust timeline: the rail draws down and each step lands in sequence on reveal. */
export function TrustTimeline({ hours }: { hours: number }) {
  return (
    <section data-reveal className="card flex flex-col gap-[20px] px-[16px] py-[18px] md:flex-row md:gap-[26px] md:px-[24px] md:py-[22px]">
      <div className="shrink-0 md:w-[220px] md:border-r md:border-line md:pr-[22px]">
        <ShieldCheck className="size-[32px] text-brand-600 md:size-[38px]" strokeWidth={1.6} />
        <h2 className="font-display mt-[10px] text-[18px] md:text-[20px] leading-tight font-bold text-ink">Why this listing is trustworthy</h2>
        <p className="mt-[8px] text-[13px] leading-snug text-muted">Zamulk verifies key details, photos and availability so you can buy with confidence.</p>
      </div>
      <ol className="trust-rail relative flex-1 space-y-[14px] pl-[2px]">
        <span className="grow-y absolute top-[14px] bottom-[14px] left-[15px] w-[2px] rounded bg-[linear-gradient(180deg,#1875e5,#16a34a)]" aria-hidden="true" />
        {STEPS.map((s, i) => (
          <li key={s.title} className="child-up relative flex items-center gap-[14px]" style={delay(220 + i * 160)}>
            <span className={`relative z-10 grid size-[30px] shrink-0 place-items-center rounded-full text-white ring-4 ring-white ${s.tone === "green" ? "bg-verified" : "bg-brand-600"}`}>
              <s.icon className="size-[15px]" strokeWidth={2.2} />
            </span>
            <div>
              <div className="text-[14px] font-semibold text-ink">{s.title}</div>
              <div className="text-[12.5px] text-muted">{i === 2 ? `${hours} hours ago` : s.sub}</div>
            </div>
          </li>
        ))}
      </ol>
      <div className="flex shrink-0 flex-col items-center justify-center border-t border-line pt-[16px] text-center md:w-[190px] md:border-t-0 md:border-l md:pt-0 md:pl-[22px]">
        <div className="relative size-[112px]">
          <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden="true">
            <circle cx="60" cy="60" r="52" fill="none" stroke="#e6eef8" strokeWidth="9" />
            <circle cx="60" cy="60" r="52" fill="none" stroke="url(#trust-g)" strokeWidth="9" strokeLinecap="round" pathLength={100} className="trust-ring" />
            <defs>
              <linearGradient id="trust-g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#1875e5" />
                <stop offset="1" stopColor="#16a34a" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 grid place-items-center">
            <div>
              <div className="font-display text-[30px] leading-none font-extrabold text-ink">96</div>
              <div className="text-[11px] font-semibold text-muted">/ 100</div>
            </div>
          </div>
        </div>
        <div className="mt-[10px] text-[14px] font-bold text-ink">Zamulk Trust Score</div>
        <div className="text-[12px] text-muted">Top 5% in Bahria Town Ph 8</div>
      </div>
    </section>
  );
}

const PH = [1.66, 1.68, 1.67, 1.71, 1.72, 1.74, 1.73, 1.76, 1.78, 1.77, 1.8, 1.83];
const PM = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const W = 400;
const H = 96;
const px = (i: number) => (i / (PH.length - 1)) * W;
const py = (v: number) => H - ((v - 1.6) / 0.3) * H;
const LINE = PH.map((v, i) => `${i ? "L" : "M"}${px(i).toFixed(1)},${py(v).toFixed(1)}`).join(" ");

export function PriceHistory({ size }: { size: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const i = hover ?? PH.length - 1;
  return (
    <section data-reveal className="card px-[20px] pt-[16px] pb-[14px]">
      <div className="flex items-center gap-[6px] text-[14.5px] font-bold text-ink">
        Comparable {size} houses in this block <Info className="size-[14px] text-muted" />
      </div>
      <span className="mt-[6px] inline-flex rounded-[6px] bg-[#e7f7ee] px-[7px] py-[2px] text-[12px] font-bold text-verified-dark">+10.2% in last 12 months</span>
      <div
        className="relative mt-[10px] ml-[38px]"
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setHover(Math.max(0, Math.min(PH.length - 1, Math.round(((e.clientX - r.left) / r.width) * (PH.length - 1)))));
        }}
        onMouseLeave={() => setHover(null)}
      >
        <div className="absolute top-0 -left-[38px] flex h-[96px] flex-col justify-between text-[11px] text-muted">
          {["1.9 Cr", "1.8 Cr", "1.7 Cr", "1.6 Cr"].map((t) => (
            <span key={t} className="leading-none">{t}</span>
          ))}
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="h-[96px] w-full overflow-visible" preserveAspectRatio="none" aria-hidden="true">
          {[0, 1, 2, 3].map((g) => (
            <line key={g} x1="0" x2={W} y1={(g * H) / 3} y2={(g * H) / 3} stroke="#e8eef6" strokeWidth="1" />
          ))}
          <path d={`${LINE} L${W},${H} L0,${H} Z`} fill="url(#ph-fill)" className="chart-area" />
          <path d={LINE} fill="none" stroke="#1875e5" strokeWidth="2.2" className="chart-line" vectorEffect="non-scaling-stroke" />
          <defs>
            <linearGradient id="ph-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1875e5" stopOpacity="0.18" />
              <stop offset="1" stopColor="#1875e5" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
        <span className="pointer-events-none absolute top-0 bottom-0 w-px bg-brand-400/50 transition-[left] duration-150" style={{ left: `${(i / (PH.length - 1)) * 100}%` }} />
        <span
          className="pointer-events-none absolute size-[10px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-brand-600 shadow transition-[left,top] duration-150"
          style={{ left: `${(i / (PH.length - 1)) * 100}%`, top: `${(py(PH[i]) / H) * 100}%` }}
        />
        <span
          className="pointer-events-none absolute -top-[26px] -translate-x-1/2 rounded-[6px] bg-navy-900 px-[7px] py-[2px] text-[11.5px] font-semibold whitespace-nowrap text-white transition-[left] duration-150"
          style={{ left: `${Math.min(88, Math.max(10, (i / (PH.length - 1)) * 100))}%` }}
        >
          {PM[i]} · PKR {PH[i].toFixed(2)} Cr
        </span>
        <div className="mt-[6px] flex justify-between text-[11px] text-muted">
          {PM.map((m) => (
            <span key={m}>{m}</span>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SimilarHomes({ items }: { items: Listing[] }) {
  const track = useRef<HTMLDivElement>(null);
  const scroll = (d: number) => track.current?.scrollBy({ left: d * 300, behavior: "smooth" });
  return (
    <section data-reveal>
      <div className="flex items-center justify-between">
        <h2 className="font-display text-[19px] font-bold text-ink lg:text-[22px]">Similar homes nearby</h2>
        <div className="flex gap-[8px]">
          <button onClick={() => scroll(-1)} aria-label="Previous" className="grid size-[32px] place-items-center rounded-full border border-line bg-white transition hover:border-brand-400">
            <ChevronLeft className="size-[16px]" />
          </button>
          <button onClick={() => scroll(1)} aria-label="Next" className="grid size-[32px] place-items-center rounded-full border border-line bg-white transition hover:border-brand-400">
            <ChevronRight className="size-[16px]" />
          </button>
        </div>
      </div>
      <div ref={track} className="no-scrollbar mt-[14px] flex snap-x snap-mandatory gap-[14px] overflow-x-auto pb-[6px]">
        {items.map((l) => (
          <Link key={l.id} href={`/property/${l.id}`} className="card hover-lift img-zoom w-[72%] shrink-0 snap-start overflow-hidden sm:w-[calc((100%-28px)/3)] xl:w-[calc((100%-42px)/4)]">
            <div className="relative h-[124px] overflow-hidden">
              <Image src={l.img} alt="" fill sizes="220px" className="object-cover" />
              <FreshBadge hours={l.confirmedHours} className="absolute bottom-[8px] left-[8px] !h-[22px] !text-[10.5px]" />
            </div>
            <div className="px-[12px] pt-[10px] pb-[12px]">
              <div className="text-[15px] font-bold text-ink">
                {formatPKR(l.price)}
                {l.purpose === "rent" && <span className="text-[11.5px] text-muted"> /mo</span>}
              </div>
              <div className="mt-[2px] truncate text-[13px] text-ink">{l.title}</div>
              <div className="truncate text-[12px] text-muted">{l.block}, {l.society}</div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
