"use client";

import { Dropdown } from "./Dropdown";
import { COUNTRIES } from "@/lib/account";

const PLACES = [...new Set(COUNTRIES.map((c) => c.hint).filter((c) => c !== "Pakistan")), "Another country"];

/** Where someone lives: Pakistan, or which country. `null` until they answer, "" for Pakistan. */
export function Abroad({ value, onChange, buttonClass }: { value: string | null; onChange: (country: string) => void; buttonClass: string }) {
  const abroad = !!value;
  const one = (on: boolean) => `h-[48px] rounded-[12px] border text-[14.5px] transition ${on ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-[#d6e0ec] text-ink hover:border-brand-400"}`;
  return (
    <div role="group" aria-label="Where do you live?">
      <div className="text-[13.5px] font-medium text-ink">Where do you live?</div>
      <div className="mt-[6px] grid grid-cols-2 gap-[10px]">
        <button type="button" aria-pressed={value === ""} onClick={() => onChange("")} className={one(value === "")}>
          In Pakistan
        </button>
        <button type="button" aria-pressed={abroad} onClick={() => !abroad && onChange(PLACES[0])} className={one(abroad)}>
          Overseas
        </button>
      </div>
      {abroad && <Dropdown label="Country" className="mt-[10px]" value={value} onChange={onChange} buttonClass={buttonClass} options={PLACES.map((p) => ({ value: p, label: p }))} />}
    </div>
  );
}
