"use client";

import Link from "next/link";
import { MapPin, Search } from "lucide-react";
import { useState } from "react";
import type { Shot } from "@/lib/photos";
import { Dropdown } from "../ui/Dropdown";
import { Collage } from "./PlaceCard";

type CardData = { slug: string; name: string; full: string; kind: string; cities: string[]; societies: number; projects: number; shots: [Shot, Shot] };
const SHOW = ["All", "Societies", "New projects"] as const;
const many = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`;
export const mark = (name: string) => (/^[A-Z]{2,4}$/.test(name) ? name : name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase());

export function Developers({ cards }: { cards: CardData[] }) {
  const [show, setShow] = useState<(typeof SHOW)[number]>("All");
  const [text, setText] = useState("");
  const [city, setCity] = useState("");
  const cities = [...new Set(cards.flatMap((c) => c.cities))].sort();
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const list = cards.filter((c) => (!city || c.cities.includes(city)) && (show === "All" || (show === "Societies" ? c.societies : c.projects)) && words.every((w) => `${c.name} ${c.full} ${c.cities.join(" ")}`.toLowerCase().includes(w)));
  return (
    <>
      <div className="flex flex-wrap items-center gap-[10px]">
        <label className="flex h-[42px] w-full items-center gap-[10px] rounded-[10px] border border-line px-[14px] focus-within:border-brand-500 sm:w-[280px]">
          <Search className="size-[17px] text-muted" />
          <input value={text} onChange={(e) => setText(e.target.value)} aria-label="Developer" placeholder="Type a developer" className="w-full min-w-0 bg-transparent text-[14px] text-ink outline-none placeholder:text-muted" />
        </label>
        <Dropdown label="City" find="Type a city" value={city} onChange={setCity} options={[{ value: "", label: "All cities" }, ...cities.map((x) => ({ value: x, label: x }))]} icon={<MapPin className="size-[16px]" strokeWidth={1.8} />} className="w-full sm:w-[190px]" />
        <div role="group" aria-label="Show" className="flex gap-[7px]">
          {SHOW.map((s) => (
            <button key={s} type="button" aria-pressed={show === s} onClick={() => setShow(s)} className={`h-[38px] rounded-full border px-[15px] text-[13.5px] transition ${show === s ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-line text-ink hover:border-brand-400"}`}>
              {s}
            </button>
          ))}
        </div>
      </div>
      <ul className="mt-[20px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 lg:gap-[18px] xl:grid-cols-3">
        {list.map((c) => (
          <li key={c.slug} className="group relative rounded-[18px] border border-line bg-white p-[8px] transition-colors duration-300 hover:border-brand-400">
            <Collage name={c.name} main={c.shots[0]} side={c.shots[1]} mark />
            <div className="px-[8px] pt-[4px] pb-[8px]">
              <p className="truncate text-[13px] text-muted">{c.full === c.name ? c.kind : `${c.full}`}</p>
              <div className="mt-[12px] flex items-end justify-between gap-[16px]">
                <p className="shrink-0 text-[13.5px] text-ink">
                  <Link href={`/developers/${c.slug}`} aria-label={`${c.name}: ${c.societies ? many(c.societies, "society", "societies and phases") : many(c.projects, "new project", "new projects")}`} className="after:absolute after:inset-0 after:rounded-[18px]">
                    <b className="font-display text-[24px] leading-none font-bold text-brand-600 tabular-nums mr-[2px]">{c.societies || c.projects}</b> {c.societies ? (c.slug === "cda" ? "sectors" : c.societies === 1 ? "society" : "societies and phases") : c.projects === 1 ? "new project" : "new projects"}
                  </Link>
                </p>
                <p className="min-w-0 text-right text-[13px] leading-[1.35] text-muted">
                  {c.cities.slice(0, 2).join(", ")}
                  {c.cities.length > 2 && ` and ${c.cities.length - 2} more`}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {!list.length && <p className="py-[26px] text-center text-[14px] text-muted">No developer matches that. Try a city name.</p>}
    </>
  );
}
