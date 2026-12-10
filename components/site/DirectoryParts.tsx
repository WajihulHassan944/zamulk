"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, MapPin, Search } from "lucide-react";
import { BusinessCard } from "./Market";
import { WhatsAppIcon } from "../icons";
import { CONTACT } from "@/lib/site";
import type { Business } from "@/lib/market";

export type Dest = { label: string; href: string; words: string };

/**
 * Search box for the directories. It sends you to the category that best matches what you typed;
 * when nothing matches, it offers to find a provider for you on WhatsApp.
 */
export function DirectorySearch({ dests, placeholder, popular }: { dests: Dest[]; placeholder: string; popular: string[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [miss, setMiss] = useState(false);

  const find = (text: string) => {
    const t = text.trim().toLowerCase();
    if (!t) return;
    const words = t.split(/\s+/);
    let best: Dest | undefined;
    let score = 0;
    for (const d of dests) {
      const hay = `${d.label} ${d.words}`.toLowerCase().split(/[^a-z0-9]+/);
      // whole-word match; longer words may also match as a prefix ("solar" → "solar-ready", "loan" → "loans")
      const s = words.filter((w) => {
        const stem = w.replace(/s$/, "");
        return w.length > 1 && hay.some((h) => h === w || h === stem || (stem.length >= 3 && h.startsWith(stem)));
      }).length;
      if (s > score) {
        score = s;
        best = d;
      }
    }
    if (best) router.push(best.href);
    else setMiss(true);
  };

  return (
    <div className="max-w-[600px]">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          find(q);
        }}
        className="flex h-[54px] items-center gap-[10px] rounded-[16px] bg-white pr-[6px] pl-[16px] shadow-[0_14px_34px_-20px_rgb(15_27_45/0.45)] ring-1 ring-line focus-within:ring-2 focus-within:ring-brand-400"
      >
        <Search className="size-[18px] shrink-0 text-muted" />
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setMiss(false);
          }}
          placeholder={placeholder}
          aria-label={placeholder}
          className="h-full min-w-0 flex-1 bg-transparent text-[14.5px] text-ink outline-none placeholder:text-muted"
        />
        <button type="submit" className="flex h-[42px] shrink-0 items-center gap-[6px] rounded-[12px] bg-brand-600 px-[16px] text-[14px] font-semibold text-white transition hover:bg-brand-700">
          Search
        </button>
      </form>
      {miss ? (
        <p className="pop-in mt-[10px] flex flex-wrap items-center gap-[8px] text-[13px] text-muted">
          No category matches “{q}” yet.
          <a href={`${CONTACT.whatsapp}?text=${encodeURIComponent(`Hi Zamulk, can you recommend: ${q}`)}`} target="_blank" rel="noreferrer" className="flex items-center gap-[5px] font-semibold text-brand-600 hover:underline">
            <WhatsAppIcon className="size-[14px]" /> Ask us to find one
          </a>
        </p>
      ) : (
        <div className="mt-[10px] flex flex-wrap items-center gap-[7px]">
          <span className="text-[12.5px] font-semibold text-muted">Popular:</span>
          {popular.map((p) => (
            <button key={p} type="button" onClick={() => find(p)} className="rounded-full border border-brand-200 bg-white/80 px-[11px] py-[3px] text-[12.5px] font-semibold text-ink backdrop-blur transition hover:border-brand-400 hover:text-brand-700">
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Hotel / hostel / hall grid with a city filter. */
export function BizGrid({ items }: { items: Business[] }) {
  const cities = ["All cities", ...new Set(items.map((b) => b.city))];
  const [city, setCity] = useState(cities[0]);
  const shown = items.filter((b) => city === cities[0] || b.city === city);
  return (
    <>
      <div className="flex flex-wrap items-center gap-[8px]">
        {cities.map((c) => (
          <button key={c} onClick={() => setCity(c)} aria-pressed={city === c} className={`flex h-[38px] items-center gap-[6px] rounded-full border px-[14px] text-[13.5px] font-semibold transition ${city === c ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-white text-ink hover:border-brand-300"}`}>
            {c !== cities[0] && <MapPin className="size-[14px]" />} {c}
          </button>
        ))}
        <span className="ml-auto text-[13px] text-muted">
          {shown.length} {shown.length === 1 ? "place" : "places"}
        </span>
      </div>
      <div className="mt-[16px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((b, i) => (
          <BusinessCard key={b.id} b={b} i={i} />
        ))}
      </div>
      <a href={`${CONTACT.whatsapp}?text=${encodeURIComponent("Hi Zamulk, can you suggest a place near the society I’m visiting?")}`} target="_blank" rel="noreferrer" className="mt-[14px] flex items-center justify-center gap-[6px] text-[13.5px] font-semibold text-brand-600 hover:underline">
        Not finding the right place? We’ll suggest one <ArrowRight className="size-[14px]" />
      </a>
    </>
  );
}
