"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, TrendingDown, TrendingUp } from "lucide-react";
import type { Purpose } from "@/lib/listings";

/**
 * Shown beside the results in List view (the map is hidden there): price trends for the area, then
 * one paid poster. The area's popular blocks are listed under the results.
 */
const SIZES = [
  { k: "5 Marla", buy: [96, 98, 99, 101, 104, 103, 106, 108, 109, 112, 114, 116], rent: [52, 52, 54, 55, 55, 56, 58, 58, 60, 61, 63, 65] },
  { k: "10 Marla", buy: [168, 170, 174, 176, 181, 180, 186, 192, 196, 199, 204, 210], rent: [82, 84, 85, 86, 88, 90, 90, 92, 93, 95, 96, 98] },
  { k: "1 Kanal", buy: [302, 300, 305, 310, 312, 318, 316, 322, 330, 336, 340, 348], rent: [190, 192, 195, 196, 200, 205, 206, 210, 214, 220, 224, 230] },
];
export const BLOCKS = [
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
    <div className="h-full space-y-[14px]">
      {/* Trending prices */}
      <div className="card p-[16px]">
        <div className="flex items-center justify-between gap-[8px]">
          <h3 className="text-[15px] font-bold text-ink">Trending prices</h3>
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

      {/* Paid poster */}
      <Link href="/projects" className="card img-zoom group block overflow-hidden lg:sticky lg:top-[104px]">
        <span className="relative block h-[150px] overflow-hidden">
          <Image src="/img/projects/skyline.webp" alt="Skyline Heights tower" fill sizes="340px" className="object-cover" />
        </span>
        <span className="block p-[16px]">
          <span className="block text-[12px] text-muted">Sponsored</span>
          <span className="mt-[3px] block text-[15px] font-semibold text-ink">Skyline Heights, Gulberg Greens</span>
          <span className="mt-[3px] block text-[13px] text-muted">20% down, then a 3-year plan</span>
          <span className="mt-[10px] flex items-center gap-[6px] text-[13.5px] font-semibold text-brand-600">
            Register interest <ArrowRight className="size-[15px] transition-transform group-hover:translate-x-[3px]" />
          </span>
        </span>
      </Link>
    </div>
  );
}
