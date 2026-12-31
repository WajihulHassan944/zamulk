"use client";

import { Dropdown } from "./Dropdown";
import { FIELD } from "./Field";
import { useLocations } from "@/lib/locations";
import { TOWN_OPTIONS } from "@/lib/towns";

/** Any city or town of Pakistan, with a box to type in. */
export function TownSelect({ value, onChange, first = "Choose a city", label = "City", className = "", buttonClass, only }: { value: string; onChange: (v: string) => void; first?: string; label?: string; className?: string; buttonClass?: string; only?: string[] }) {
  useLocations();
  const towns = only ? TOWN_OPTIONS.filter((t) => only.includes(t.value)) : TOWN_OPTIONS;
  return <Dropdown label={label} className={className} buttonClass={buttonClass ?? `${FIELD} flex items-center gap-[8px] text-left`} value={value} onChange={onChange} find="Type a city or town" options={[{ value: "", label: first }, ...towns]} />;
}
