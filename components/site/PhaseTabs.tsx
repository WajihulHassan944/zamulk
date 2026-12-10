"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useState } from "react";

export type Phase = { name: string; listings: number; from: string; plots: string };

/** Phases & blocks as selectable tabs with a one-line summary for the selected one. */
export function PhaseTabs({ phases, href }: { phases: Phase[]; href: string }) {
  const [i, setI] = useState(0);
  const p = phases[i];
  return (
    <div>
      <div className="swipe-row flex gap-[8px] overflow-x-auto pb-[4px] lg:grid lg:overflow-visible" style={{ gridTemplateColumns: `repeat(${phases.length}, minmax(0, 1fr))` }}>
        {phases.map((x, k) => (
          <button key={x.name} onClick={() => setI(k)} aria-pressed={i === k} className={`min-w-[120px] shrink-0 rounded-[12px] px-[12px] py-[9px] text-center transition ${i === k ? "bg-brand-600 text-white shadow-[0_8px_20px_-10px_rgb(24_117_229/0.9)]" : "card text-ink hover:border-brand-300"}`}>
            <span className="block text-[14px] font-bold">{x.name}</span>
            <span className={`block text-[12.5px] tabular-nums ${i === k ? "text-white/80" : "text-muted"}`}>({x.listings.toLocaleString("en-PK")})</span>
          </button>
        ))}
      </div>
      <div key={i} className="pop-in mt-[10px] flex flex-wrap items-center gap-x-[18px] gap-y-[6px] rounded-[12px] bg-white/70 px-[14px] py-[10px] text-[13.5px] text-[#3d4b60]">
        <span>
          <b className="text-ink">{p.name}</b>: {p.listings.toLocaleString("en-PK")} listings
        </span>
        <span>From <b className="text-ink">{p.from}</b></span>
        <span>Plot sizes {p.plots}</span>
        <Link href={href} className="ml-auto flex items-center gap-[5px] font-semibold text-brand-600 hover:underline">
          Browse {p.name} <ArrowRight className="size-[14px]" />
        </Link>
      </div>
    </div>
  );
}
