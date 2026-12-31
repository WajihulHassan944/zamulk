"use client";

import { Building2, Layers, MapPin, Milestone } from "lucide-react";
import { useMemo } from "react";
import { Dropdown } from "../ui/Dropdown";
import { useLocations } from "@/lib/locations";
import { SEARCH_CITIES, hasHomes, type Place } from "@/lib/search";
import { TOWN_OPTIONS, townName } from "@/lib/towns";

/** The cities with homes first, then the rest A to Z. */
const cityOptions = () => [
  { value: "", label: "All cities" },
  ...SEARCH_CITIES.flatMap((c) => TOWN_OPTIONS.find((t) => t.value === c.slug) ?? []),
  ...TOWN_OPTIONS.filter((t) => !hasHomes(t.value)).sort((x, y) => x.label.localeCompare(y.label)),
];

/** Every city of Pakistan, with a box to type in. Sits at the left of the search boxes. */
export function CitySelect({ value, onChange, className = "", buttonClass, menuClass = "", names }: { value: string; onChange: (city: string) => void; className?: string; buttonClass: string; menuClass?: string; /** another word for a choice: { "": "Other city" } */ names?: Record<string, string> }) {
  const places = useLocations();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the lists it reads change with the admin's places
  const all = useMemo(() => cityOptions(), [places]);
  // A city the admin hid still says its name when a link opens it
  const known = !value || all.some((o) => o.value === value) ? all : [...all, { value, label: townName(value) ?? value }];
  const options = names ? known.map((o) => (names[o.value] ? { ...o, label: names[o.value] } : o)) : known;
  return <Dropdown label="City" find="Type a city or town" value={value} onChange={onChange} options={options} className={className} buttonClass={buttonClass} menuClass={`w-[272px] text-left ${menuClass}`} />;
}

const ICON = { city: Building2, family: Layers, area: MapPin, block: Milestone };

/** One suggestion: what it is, where it is, and how much is there. */
export function PlaceRow({ p, right }: { p: Place; right?: string }) {
  const I = ICON[p.kind];
  return (
    <>
      <I aria-hidden className={`size-[16px] shrink-0 ${p.kind === "area" || p.kind === "block" ? "text-muted" : "text-brand-600"}`} strokeWidth={1.8} />
      <span className="min-w-0 flex-1 truncate text-ink">
        <span className={p.kind === "area" || p.kind === "block" ? "" : "font-medium"}>{p.label}</span> <span className="text-[12.5px] text-muted">{p.kind === "city" && p.cityName === p.label ? "City" : p.cityName}</span>
      </span>
      {(right || p.note) && <span className="shrink-0 text-[12.5px] whitespace-nowrap text-muted tabular-nums">{p.note ?? right}</span>}
    </>
  );
}
