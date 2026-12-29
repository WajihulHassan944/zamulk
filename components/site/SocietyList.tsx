"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Building2, HardHat, MapPin, Maximize2, Search, Wallet, X } from "lucide-react";
import { Dropdown } from "../ui/Dropdown";
import type { Row } from "@/lib/browse";
import { NONE, linkOf, matching, type F } from "@/lib/societyFilter";
import { pkr } from "@/lib/rates";
import { SIZES } from "@/lib/sizes";
import { TOWN_OPTIONS, kmBetween, townName, townOf } from "@/lib/towns";
import { Collage, Locator } from "./PlaceCard";

const LAKH = 100_000;
const TYPES = [{ value: "", label: "Any property" }, { value: "homes", label: "Homes" }, { value: "plots", label: "Plots" }, { value: "commercial", label: "Commercial" }];
const BUDGET = {
  "": [50, 100, 200, 300, 500, 1000].map((l) => ({ value: String(l * LAKH), label: `Up to ${pkr(l * LAKH).replace("PKR ", "")}` })),
  "1": [50_000, 100_000, 200_000, 400_000].map((n) => ({ value: String(n), label: `Up to ${pkr(n).replace("PKR ", "")} a month` })),
};
const AREA = [{ value: "", label: "Any size" }, ...SIZES.map((s) => ({ value: s.value, label: s.label }))];
const SORT = [{ value: "", label: "Most homes" }, { value: "price", label: "Lowest price" }, { value: "name", label: "A to Z" }];
const EXTRA: [keyof F, string][] = [["pay", "On instalments"], ["verified", "Verified homes"], ["phases", "More than one phase"], ["guide", "With a full guide"]];

/** A city's societies as cards, for a page that shows a few of them. */
export function SocietyCards({ rows, city, dots }: { rows: Row[]; city: { slug: string; name: string }; dots: [number, number][] }) {
  return (
    <ul className="grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-3 lg:gap-[18px]">
      {rows.map((r) => (
        <SocietyTile key={r.name} r={r} {...matching(r, NONE)} href={r.href} city={city.name} dots={dots} />
      ))}
    </ul>
  );
}

/** Every society of one city, with a city to pick and filters that look at the homes on sale in each. */
export function SocietyList({ rows, city, dots, cities }: { rows: Row[]; city: { slug: string; name: string }; dots: [number, number][]; /** the ones that have societies */ cities: string[] }) {
  const router = useRouter();
  const [f, setF] = useState<F>(NONE);
  /** A town we have no societies in yet */
  const [empty, setEmpty] = useState("");
  const set = (next: Partial<F>) => setF((was) => ({ ...was, ...next }));
  const go = (slug: string) => {
    setEmpty(cities.includes(slug) ? "" : slug);
    if (cities.includes(slug) && slug !== city.slug) router.push(`/societies/${slug}`, { scroll: false });
  };
  const makers = [...new Map(rows.flatMap((r) => (r.maker ? [[r.maker.slug, r.maker.name] as const] : []))).entries()].sort((a, b) => a[1].localeCompare(b[1]));
  const words = f.text.toLowerCase().split(/\s+/).filter(Boolean);
  const list = rows
    .map((r) => ({ r, ...matching(r, f) }))
    .filter(({ r, n }) => n > 0 && (!f.maker || r.maker?.slug === f.maker) && (!f.phases || !!r.parts) && (!f.guide || r.guide) && words.every((w) => `${r.name} ${r.maker?.name ?? ""} ${r.parts?.map((p) => p.name).join(" ") ?? ""}`.toLowerCase().includes(w)));
  if (f.sort === "price") list.sort((a, b) => a.from - b.from);
  else if (f.sort === "name") list.sort((a, b) => a.r.name.localeCompare(b.r.name));
  else list.sort((a, b) => b.n - a.n);
  const any = Object.entries(f).some(([k, v]) => k !== "sort" && k !== "rent" && v);
  const icon = "size-[16px]";
  const from = townOf(empty);
  const near = from ? cities.map((c) => ({ slug: c, name: townName(c)!, km: Math.round(kmBetween(from, townOf(c)!)) })).sort((a, b) => a.km - b.km).slice(0, 4) : [];

  return (
    <div>
      <div className="grid grid-cols-2 gap-[8px] lg:grid-cols-[230px_minmax(0,1fr)_200px] lg:gap-[10px]">
        <Dropdown label="City" find="Type a city or town" value={empty || city.slug} options={TOWN_OPTIONS} onChange={go} icon={<MapPin className={icon} strokeWidth={1.8} />} menuClass="w-[272px]" className="max-lg:col-span-2" />
        <label className="flex h-[42px] items-center gap-[9px] rounded-[10px] border border-[#d9e1ec] px-[12px] focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-400/15 max-lg:col-span-2">
          <Search className="size-[16px] shrink-0 text-ink/70" strokeWidth={1.8} />
          <input value={f.text} onChange={(e) => set({ text: e.target.value })} aria-label="Society, phase or developer" placeholder="Society, phase or developer" className="w-full min-w-0 bg-transparent text-[16px] text-ink outline-none placeholder:text-muted sm:text-[13.5px]" />
          {f.text && (
            <button type="button" aria-label="Clear" onClick={() => set({ text: "" })} className="text-ink/60 hover:text-ink">
              <X className="size-[15px]" />
            </button>
          )}
        </label>
        <div role="group" aria-label="For sale or for rent" className="grid h-[42px] grid-cols-2 rounded-[10px] bg-page p-[4px] max-lg:col-span-2">
          {([["", "For sale"], ["1", "For rent"]] as const).map(([v, l]) => (
            <button key={l} type="button" aria-pressed={f.rent === v} onClick={() => set({ rent: v, max: "", pay: "" })} className={`rounded-[7px] text-[13.5px] transition ${f.rent === v ? "bg-white font-semibold text-brand-700 shadow-sm" : "text-ink/75 hover:text-ink"}`}>
              {l}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-[8px] grid grid-cols-2 gap-[8px] lg:mt-[10px] lg:grid-cols-4 lg:gap-[10px]">
        <Dropdown label="Property" value={f.type} options={TYPES} onChange={(type) => set({ type })} icon={<Building2 className={icon} strokeWidth={1.8} />} />
        <Dropdown label="Price" value={f.max} options={[{ value: "", label: "Any price" }, ...BUDGET[f.rent as ""]]} onChange={(max) => set({ max })} icon={<Wallet className={icon} strokeWidth={1.8} />} align="right" />
        <Dropdown label="Size" value={f.size} options={AREA} onChange={(size) => set({ size })} icon={<Maximize2 className={icon} strokeWidth={1.8} />} />
        <Dropdown label="Made by" find={makers.length > 6 ? "Type a developer" : undefined} value={f.maker} options={[{ value: "", label: "Any developer" }, ...makers.map(([value, label]) => ({ value, label }))]} onChange={(maker) => set({ maker })} icon={<HardHat className={icon} strokeWidth={1.8} />} align="right" />
      </div>
      <div className="mt-[10px] flex gap-[7px] max-sm:-mx-[20px] max-sm:overflow-x-auto max-sm:px-[20px] max-sm:[scrollbar-width:none] sm:flex-wrap" role="group" aria-label="More filters">
        {EXTRA.filter(([k]) => k !== "pay" || !f.rent).map(([k, label]) => (
          <button key={k} type="button" aria-pressed={!!f[k]} onClick={() => set({ [k]: f[k] ? "" : "1" })} className={`h-[36px] shrink-0 rounded-full border px-[14px] text-[13.5px] transition ${f[k] ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-line text-ink hover:border-brand-400"}`}>
            {label}
          </button>
        ))}
      </div>

      {empty ? (
        <div className="mt-[22px] rounded-[16px] border border-line px-[20px] py-[34px] text-center">
          <p className="text-[16px] font-semibold text-ink">No societies listed in {townName(empty)} yet</p>
          <p className="mt-[4px] text-[14px] text-muted">These cities are the closest.</p>
          <div className="mt-[16px] flex flex-wrap justify-center gap-[8px]">
            {near.map((c) => (
              <button key={c.slug} type="button" onClick={() => go(c.slug)} className="h-[40px] rounded-full border border-line px-[16px] text-[14px] text-ink transition hover:border-brand-400">
                {c.name} <span className="text-[12.5px] text-muted">{c.km} km</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="mt-[24px] flex flex-wrap items-center justify-between gap-x-[18px] gap-y-[10px]">
            <h2 aria-live="polite" className="font-display text-[21px] font-bold text-ink lg:text-[25px]">
              {list.length ? `${list.length} ${list.length === 1 ? "society" : "societies"} in ${city.name}` : `No society in ${city.name} fits`}
            </h2>
            <div className="flex items-center gap-[14px]">
              {any && (
                <button type="button" onClick={() => setF({ ...NONE, rent: f.rent, sort: f.sort })} className="text-[14px] font-medium text-brand-600 hover:underline">
                  Clear all
                </button>
              )}
              <Dropdown label="Order" value={f.sort} options={SORT} onChange={(sort) => set({ sort })} align="right" className="w-[160px]" />
            </div>
          </div>
          {list.length ? (
            <ul className="mt-[16px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 lg:gap-[18px] xl:grid-cols-3">
              {list.map(({ r, n, from }) => (
                <SocietyTile key={r.name} r={r} n={n} from={from} href={linkOf(r, f, city.slug)} rent={!!f.rent} city={city.name} dots={dots} />
              ))}
            </ul>
          ) : (
            <p className="mt-[10px] text-[14.5px] text-muted">Try a higher price, another size, or take a filter off.</p>
          )}
        </>
      )}
    </div>
  );
}

const FEW = 4;
function SocietyTile({ r, n, from, href, rent, city, dots }: { r: Row; n: number; from: number; href: string; rent?: boolean; city: string; dots: [number, number][] }) {
  const [all, setAll] = useState(false);
  const parts = r.parts ?? [];
  // One left over is shown, not hidden behind "1 more"
  const shown = all || parts.length <= FEW + 1 ? parts : parts.slice(0, FEW);
  const line = [r.word, r.maker && r.maker.name !== r.name && `Made by ${r.maker.name}`].filter(Boolean).join(". ") || "Homes and plots";
  return (
    <li className="group relative flex flex-col rounded-[18px] border border-line bg-white p-[8px] transition-colors duration-300 hover:border-brand-400">
      <Collage name={r.name} main={r.shot} side={<Locator dots={dots} spots={r.spots} city={city} />} mark />
      <div className="flex flex-1 flex-col px-[8px] pt-[4px] pb-[8px]">
        <p className="truncate text-[13px] text-muted">{line}</p>
        <div className="mt-[12px] flex items-end justify-between gap-[14px]">
          <p className="text-[13.5px] text-ink">
            <Link href={href} aria-label={`${r.name}: ${n} for ${rent ? "rent" : "sale"}`} className="after:absolute after:inset-0 after:rounded-[18px]">
              <b className="font-display text-[24px] leading-none font-bold text-brand-600 tabular-nums mr-[2px]">{n}</b> for {rent ? "rent" : "sale"}
            </Link>
          </p>
          {from > 0 && (
            <p className="text-right text-[13px] text-muted">
              From <b className="text-[14.5px] font-semibold text-ink tabular-nums">{pkr(from)}</b>
              {rent && " a month"}
            </p>
          )}
        </div>
        {parts.length > 0 && (
          <ul className="relative z-10 mt-[14px] flex flex-wrap gap-[6px] border-t border-line pt-[12px]">
            {shown.map((p) => (
              <li key={p.name}>
                <Link href={p.href} className="flex h-[32px] items-center rounded-[8px] bg-page px-[11px] text-[13px] text-ink transition hover:bg-brand-50 hover:text-brand-700">
                  {p.name}
                </Link>
              </li>
            ))}
            {shown.length < parts.length && (
              <li>
                <button type="button" onClick={() => setAll(true)} className="h-[32px] px-[8px] text-[13px] font-medium text-brand-600 hover:underline">
                  {parts.length - shown.length} more
                </button>
              </li>
            )}
          </ul>
        )}
      </div>
    </li>
  );
}
