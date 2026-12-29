"use client";

import { Building2, ChevronDown, Layers, MapPin } from "lucide-react";
import { useSyncExternalStore } from "react";
import { SEARCH_CITIES, hasHomes, type Place } from "@/lib/search";
import { TOWNS, townName } from "@/lib/towns";

const never = () => () => {};
const useMounted = () => useSyncExternalStore(never, () => true, () => false);
const MORE = TOWNS.filter((t) => !hasHomes(t.slug)).sort((a, b) => a.name.localeCompare(b.name));

/** Every city of Pakistan in one list: the ones with homes first, then the rest A to Z (added once the page is up, to keep it light). */
export function CitySelect({ value, onChange, className = "", arrow = "" }: { value: string; onChange: (city: string) => void; className?: string; arrow?: string }) {
  const all = useMounted();
  return (
    <>
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label="City" className={className}>
        <option value="">All cities</option>
        {SEARCH_CITIES.map((c) => (
          <option key={c.slug} value={c.slug}>
            {c.name}
          </option>
        ))}
        {!all && value && !hasHomes(value) && <option value={value}>{townName(value)}</option>}
        {all && (
          <optgroup label="More cities">
            {MORE.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.name}
              </option>
            ))}
          </optgroup>
        )}
      </select>
      <ChevronDown aria-hidden className={`pointer-events-none absolute text-ink/65 ${arrow}`} />
    </>
  );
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
