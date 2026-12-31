"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useLocations } from "@/lib/locations";
import { BUY } from "@/lib/routes";
import { ALSO_CALLED, TOWNS } from "@/lib/towns";

const FIRST = 40;
const PROVINCES = [...new Set(TOWNS.map((t) => t.province))];

/** Every town of the country, by name or province. Cities with homes open their own page. */
export function TownList({ counts }: { counts: Record<string, number> }) {
  const [text, setText] = useState("");
  const [province, setProvince] = useState("");
  const [all, setAll] = useState(false);
  const places = useLocations();
  const list = useMemo(() => {
    const q = text.toLowerCase().trim();
    return TOWNS.filter((t) => !places.hidden.includes(t.slug) && (!province || t.province === province) && (!q || t.name.toLowerCase().includes(q) || ALSO_CALLED[t.slug]?.includes(q)));
  }, [text, province, places]);
  const shown = all || text ? list : list.slice(0, FIRST);
  return (
    <>
      <div className="flex flex-wrap items-center gap-[10px]">
        <label className="flex h-[44px] w-full items-center gap-[10px] rounded-[10px] border border-line px-[14px] focus-within:border-brand-500 sm:w-[300px]">
          <Search className="size-[17px] text-muted" />
          <input value={text} onChange={(e) => setText(e.target.value)} aria-label="City or town" placeholder="Type a city or town" className="w-full min-w-0 bg-transparent text-[14.5px] text-ink outline-none placeholder:text-muted" />
        </label>
        <div role="group" aria-label="Province" className="swipe-row -mx-[18px] flex gap-[7px] overflow-x-auto px-[18px] max-sm:w-[100vw] sm:mx-0 sm:flex-wrap sm:px-0">
          {["", ...PROVINCES].map((p) => (
            <button key={p} type="button" aria-pressed={province === p} onClick={() => (setProvince(p), setAll(false))} className={`h-[36px] shrink-0 rounded-full border px-[14px] text-[13.5px] whitespace-nowrap transition ${province === p ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-line text-ink hover:border-brand-400"}`}>
              {p || "All Pakistan"}
            </button>
          ))}
        </div>
      </div>
      <ul className="mt-[16px] grid grid-cols-2 gap-x-[24px] sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {shown.map((t) => (
          <li key={t.slug} className="border-b border-line">
            <Link href={counts[t.slug] !== undefined ? `/${t.slug}` : `${BUY}?city=${t.slug}`} prefetch={false} className="flex items-baseline justify-between gap-[8px] py-[10px] text-[14px] text-ink hover:text-brand-600">
              <span className="truncate">{t.name}</span>
              {!!counts[t.slug] && <span className="shrink-0 text-[12.5px] text-muted tabular-nums">{counts[t.slug]}</span>}
            </Link>
          </li>
        ))}
      </ul>
      {!list.length && <p className="py-[20px] text-[14px] text-muted">We don’t know a town by that name. Check the spelling, or try the closest city.</p>}
      {shown.length < list.length && (
        <button type="button" onClick={() => setAll(true)} className="mt-[16px] h-[42px] rounded-[10px] border border-line px-[18px] text-[14px] font-medium text-ink transition hover:border-brand-400">
          Show all {list.length}
        </button>
      )}
    </>
  );
}
