"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useState } from "react";

type CardData = { slug: string; name: string; full: string; kind: string; cities: string[]; societies: number; projects: number };
const SHOW = ["All", "Societies", "New projects"] as const;
const many = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`;
export const mark = (name: string) => (/^[A-Z]{2,4}$/.test(name) ? name : name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase());

export function Developers({ cards }: { cards: CardData[] }) {
  const [show, setShow] = useState<(typeof SHOW)[number]>("All");
  const [text, setText] = useState("");
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const list = cards.filter((c) => (show === "All" || (show === "Societies" ? c.societies : c.projects)) && words.every((w) => `${c.name} ${c.full} ${c.cities.join(" ")}`.toLowerCase().includes(w)));
  return (
    <>
      <div className="flex flex-wrap items-center gap-[10px]">
        <label className="flex h-[42px] w-full items-center gap-[10px] rounded-[10px] border border-line px-[14px] focus-within:border-brand-500 sm:w-[320px]">
          <Search className="size-[17px] text-muted" />
          <input value={text} onChange={(e) => setText(e.target.value)} aria-label="Developer or city" placeholder="Developer or city" className="w-full min-w-0 bg-transparent text-[14px] text-ink outline-none placeholder:text-muted" />
        </label>
        <div role="group" aria-label="Show" className="flex gap-[7px]">
          {SHOW.map((s) => (
            <button key={s} type="button" aria-pressed={show === s} onClick={() => setShow(s)} className={`h-[38px] rounded-full border px-[15px] text-[13.5px] transition ${show === s ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-line text-ink hover:border-brand-400"}`}>
              {s}
            </button>
          ))}
        </div>
      </div>
      <ul className="mt-[18px] grid grid-cols-1 gap-[12px] sm:grid-cols-2 xl:grid-cols-3">
        {list.map((c) => (
          <li key={c.slug}>
            <Link href={`/developers/${c.slug}`} className="group flex h-full items-start gap-[14px] rounded-[16px] border border-line p-[16px] transition hover:border-brand-400 hover:bg-[#f7fbff]">
              <span aria-hidden className="font-display grid size-[50px] shrink-0 place-items-center rounded-[13px] bg-brand-50 text-[15px] font-bold text-brand-700">
                {mark(c.name)}
              </span>
              <span className="min-w-0">
                <span className="block text-[15.5px] font-semibold text-ink group-hover:text-brand-700">{c.name}</span>
                <span className="block text-[13px] text-muted">{c.kind}</span>
                <span className="mt-[8px] block text-[13.5px] text-ink">{[c.societies && many(c.societies, "society", "societies and phases"), c.projects && many(c.projects, "new project", "new projects")].filter(Boolean).join(", ")}</span>
                <span className="mt-[2px] block text-[13px] text-muted">{c.cities.slice(0, 4).join(", ")}{c.cities.length > 4 && ` and ${c.cities.length - 4} more`}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {!list.length && <p className="py-[26px] text-center text-[14px] text-muted">No developer matches that. Try a city name.</p>}
    </>
  );
}
