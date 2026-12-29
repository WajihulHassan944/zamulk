"use client";

import { Building2, Layers, MapPin } from "lucide-react";
import { Dropdown } from "../ui/Dropdown";
import { SEARCH_CITIES, hasHomes, type Place } from "@/lib/search";
import { TOWN_OPTIONS } from "@/lib/towns";

const NAMED = new Map(TOWN_OPTIONS.map((t) => [t.value, t]));
/** The cities with homes first, then the rest A to Z. */
const CITY_OPTIONS = [
  { value: "", label: "All cities" },
  ...SEARCH_CITIES.map((c) => NAMED.get(c.slug) ?? { value: c.slug as string, label: c.name as string }),
  ...TOWN_OPTIONS.filter((t) => !hasHomes(t.value)).sort((x, y) => x.label.localeCompare(y.label)),
];

/** Every city of Pakistan, with a box to type in. Sits at the left of the search boxes. */
export function CitySelect({ value, onChange, className = "", buttonClass, menuClass = "" }: { value: string; onChange: (city: string) => void; className?: string; buttonClass: string; menuClass?: string }) {
  return <Dropdown label="City" find="Type a city or town" value={value} onChange={onChange} options={CITY_OPTIONS} className={className} buttonClass={buttonClass} menuClass={`w-[272px] text-left ${menuClass}`} />;
}

const ICON = { city: Building2, family: Layers, area: MapPin };

/** One suggestion: what it is, where it is, and how much is there. */
export function PlaceRow({ p, right }: { p: Place; right?: string }) {
  const I = ICON[p.kind];
  return (
    <>
      <I aria-hidden className={`size-[16px] shrink-0 ${p.kind === "area" ? "text-muted" : "text-brand-600"}`} strokeWidth={1.8} />
      <span className="min-w-0 flex-1 truncate text-ink">
        <span className={p.kind === "area" ? "" : "font-medium"}>{p.label}</span> <span className="text-[12.5px] text-muted">{p.kind === "city" && p.cityName === p.label ? "City" : p.cityName}</span>
      </span>
      {(right || p.note) && <span className="shrink-0 text-[12.5px] whitespace-nowrap text-muted tabular-nums">{p.note ?? right}</span>}
    </>
  );
}
