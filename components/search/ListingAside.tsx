"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, BadgeCheck, MapPin, TrendingDown, TrendingUp } from "lucide-react";
import { WhatsAppIcon } from "../icons";
import { requestContact } from "../LeadGate";
import type { Purpose } from "@/lib/listings";

/**
 * Shown beside the results in List view (the map is hidden there): a paid poster slot, live price
 * trends for the area and the most searched blocks with their counts.
 */
const SIZES = [
  { k: "5 Marla", buy: [96, 98, 99, 101, 104, 103, 106, 108, 109, 112, 114, 116], rent: [52, 52, 54, 55, 55, 56, 58, 58, 60, 61, 63, 65] },
  { k: "10 Marla", buy: [168, 170, 174, 176, 181, 180, 186, 192, 196, 199, 204, 210], rent: [82, 84, 85, 86, 88, 90, 90, 92, 93, 95, 96, 98] },
  { k: "1 Kanal", buy: [302, 300, 305, 310, 312, 318, 316, 322, 330, 336, 340, 348], rent: [190, 192, 195, 196, 200, 205, 206, 210, 214, 220, 224, 230] },
];
const BLOCKS = [
  { name: "Overseas A", n: 1987, d: 4.2 },
  { name: "Sector F", n: 1177, d: 2.8 },
  { name: "Usman Block", n: 881, d: -1.1 },
  { name: "Ali Block", n: 464, d: 3.4 },
  { name: "Rafi Block", n: 460, d: 1.9 },
  { name: "Sector E", n: 448, d: 5.1 },
  { name: "Sector P", n: 329, d: -0.6 },
  { name: "Bahria Heights", n: 298, d: 2.2 },
];

function Spark({ pts }: { pts: number[] }) {
  const lo = Math.min(...pts);
  const hi = Math.max(...pts);
  const d = pts.map((v, i) => `${i ? "L" : "M"}${(i / (pts.length - 1)) * 100},${30 - ((v - lo) / (hi - lo || 1)) * 26}`).join(" ");
  return (
    <svg viewBox="0 0 100 32" className="h-[34px] w-full" preserveAspectRatio="none" aria-hidden="true">
      <path d={`${d} L100,32 L0,32 Z`} fill="url(#spk)" />
      <path d={d} fill="none" stroke="#1875e5" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
      <defs>
        <linearGradient id="spk" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#1875e5" stopOpacity="0.22" />
          <stop offset="1" stopColor="#1875e5" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function ListingAside({ purpose, loc }: { purpose: Purpose; loc: string }) {
  const [size, setSize] = useState(1);
  const s = SIZES[size];
  const pts = s[purpose];
  const now = pts[pts.length - 1];
  const chg = ((now - pts[0]) / pts[0]) * 100;
  const unit = purpose === "rent" ? "K / month" : " Lac";
  const verb = purpose === "rent" ? "rent" : "sale";

  return (
    <div className="space-y-[14px]">
      {/* Paid poster */}
      <div className="relative overflow-hidden rounded-[18px] bg-[linear-gradient(160deg,#0b1f44,#103a78)] text-white shadow-float">
        <span className="absolute top-[10px] left-[12px] z-10 rounded-full bg-white/15 px-[8px] py-[2px] text-[10.5px] font-semibold tracking-wide backdrop-blur">Sponsored</span>
        <div className="relative h-[150px]">
          <Image src="/img/project-tower.jpg" alt="Skyline Heights tower" fill sizes="340px" className="object-cover" />
          <span className="absolute inset-0 bg-[linear-gradient(180deg,transparent_35%,#0b1f44)]" />
        </div>
        <div className="px-[16px] pb-[16px]">
          <div className="font-display -mt-[18px] relative text-[22px] leading-[1.05] font-extrabold">
            Blocks are <span className="text-[#5fb6ff]">selling fast.</span>
          </div>
          <div className="mt-[4px] text-[13px] text-white/80">Skyline Heights · Gulberg Greens, Islamabad</div>
          <dl className="mt-[12px] grid grid-cols-3 gap-[6px] text-center">
            {[["5.4%", "Rental yield"], ["3 yr", "Easy plan"], ["20%", "Down"]].map(([v, k]) => (
              <div key={k} className="rounded-[10px] bg-white/10 px-[4px] py-[7px]">
                <dt className="text-[15px] font-extrabold">{v}</dt>
                <dd className="text-[10.5px] text-white/70">{k}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-[12px] grid grid-cols-[1fr_auto] gap-[8px]">
            <Link href="/projects" className="flex h-[40px] items-center justify-center gap-[6px] rounded-[10px] bg-white text-[13.5px] font-semibold text-brand-700">
              Register interest <ArrowRight className="size-[15px]" />
            </Link>
            <button onClick={() => requestContact({ id: "ad-skyline-heights", agency: "Skyline Estates", title: "Skyline Heights apartments", via: "whatsapp" })} aria-label="WhatsApp Skyline Estates" className="grid size-[40px] place-items-center rounded-[10px] bg-[#1faa53]">
              <WhatsAppIcon className="size-[19px]" />
            </button>
          </div>
        </div>
      </div>

      {/* Trending prices */}
      <div className="card p-[16px]">
        <div className="flex items-center justify-between gap-[8px]">
          <h3 className="text-[15px] font-bold text-ink">Trending prices</h3>
          <span className="text-[11.5px] text-muted">Updated every 3 days</span>
        </div>
        <p className="mt-[2px] text-[12.5px] text-muted">Average asking {verb} price in {loc}</p>
        <div className="mt-[10px] grid grid-cols-3 gap-[4px] rounded-[10px] bg-page p-[3px]">
          {SIZES.map((x, i) => (
            <button key={x.k} onClick={() => setSize(i)} aria-pressed={size === i} className={`h-[30px] rounded-[8px] text-[12.5px] font-semibold transition ${size === i ? "bg-white text-brand-700 shadow-soft" : "text-ink/75 hover:text-ink"}`}>
              {x.k}
            </button>
          ))}
        </div>
        <div className="mt-[12px] flex items-end justify-between">
          <div>
            <div key={`${size}-${purpose}`} className="pop-in font-display text-[21px] font-extrabold text-ink tabular-nums">
              {purpose === "rent" ? `${now}${unit}` : now >= 100 ? `${(now / 100).toFixed(2)} Cr` : `${now}${unit}`}
            </div>
            <div className="text-[12px] text-muted">{s.k} · 12-month trend</div>
          </div>
          <span className={`flex items-center gap-[4px] rounded-full px-[8px] py-[3px] text-[12px] font-bold ${chg >= 0 ? "bg-[#e7f7ee] text-verified-dark" : "bg-[#fdecec] text-[#b91c1c]"}`}>
            {chg >= 0 ? <TrendingUp className="size-[13px]" /> : <TrendingDown className="size-[13px]" />}
            {chg >= 0 ? "+" : ""}
            {chg.toFixed(1)}%
          </span>
        </div>
        <div key={`${size}-${purpose}-s`} className="mt-[8px]">
          <Spark pts={pts} />
        </div>
        <div className="mt-[4px] flex justify-between text-[10.5px] text-muted">
          <span>Jan</span>
          <span>Jun</span>
          <span>Dec</span>
        </div>
        <Link href="/property-assessment" className="mt-[12px] flex items-center justify-between rounded-[10px] bg-brand-50 px-[12px] py-[9px] text-[13px] font-semibold text-brand-700 hover:bg-brand-100">
          What’s my property worth? <ArrowRight className="size-[15px]" />
        </Link>
      </div>

      {/* Popular areas */}
      <div className="card p-[16px]">
        <h3 className="text-[15px] font-bold text-ink">Popular blocks in {loc}</h3>
        <p className="mt-[2px] text-[12.5px] text-muted">Active listings and price move this month</p>
        <ul className="mt-[10px] divide-y divide-line">
          {BLOCKS.map((b) => (
            <li key={b.name}>
              <Link href="/society/rawalpindi/bahria-town-phase-8" className="group flex items-center gap-[8px] py-[8px] text-[13.5px]">
                <MapPin className="size-[14px] shrink-0 text-brand-600" />
                <span className="flex-1 truncate font-medium text-ink group-hover:text-brand-600">{b.name}</span>
                <span className="text-muted tabular-nums">({b.n.toLocaleString("en-US")})</span>
                <span className={`w-[46px] text-right text-[12px] font-bold tabular-nums ${b.d >= 0 ? "text-verified-dark" : "text-[#b91c1c]"}`}>
                  {b.d >= 0 ? "+" : ""}
                  {b.d}%
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* House ad: verified agent */}
      <Link href="/broker-desk" className="card hover-lift flex items-center gap-[12px] p-[14px]">
        <span className="grid size-[42px] shrink-0 place-items-center rounded-[12px] bg-brand-50 text-brand-600">
          <BadgeCheck className="size-[22px]" />
        </span>
        <span className="min-w-0">
          <span className="block text-[14px] font-bold text-ink">Are you an agent?</span>
          <span className="block text-[12.5px] text-muted">Advertise here and get verified leads on WhatsApp.</span>
        </span>
        <ArrowRight className="ml-auto size-[16px] shrink-0 text-brand-600" />
      </Link>
    </div>
  );
}
