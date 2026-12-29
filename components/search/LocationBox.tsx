"use client";

import { Search, X } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { Purpose } from "@/lib/listings";
import { countBy, findPlaces, placeAt, placeKey, type Place, type Query } from "@/lib/search";
import { townName } from "@/lib/towns";
import { CitySelect, PlaceRow } from "./Places";

type Props = {
  q: Query;
  set: (next: Partial<Query>) => void;
  purpose: Purpose;
  /** Inside a sheet the list pushes the page down instead of floating over it. */
  inSheet?: boolean;
  /** Hide the number of homes beside each society (the Wanted form has nothing to count). */
  plain?: boolean;
  className?: string;
};

/** City on the left, any place on the right: type a few letters of a city, a group like Bahria Town, or a society. */
export function LocationBox({ q, set, purpose, inSheet, plain, className = "" }: Props) {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const area = placeAt(q.city, q.area);
  const counts = useMemo(() => (open && !plain ? countBy(purpose, { ...q, city: "" }, "area") : null), [open, plain, purpose, q]);
  const here = useMemo(() => (open ? findPlaces(text, q.city, q.city && !text ? 60 : 8) : []), [open, text, q.city]);
  // Nothing by that name in this city: look everywhere before giving up.
  const list = here.length || !text ? here : findPlaces(text, "", 8);
  const pick = (p: Place) => {
    set({ city: p.city, area: p.value, block: "" });
    setText("");
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const off = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && (setOpen(false), setText(""));
    document.addEventListener("pointerdown", off);
    return () => document.removeEventListener("pointerdown", off);
  }, [open]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      const next = Math.max(0, Math.min(list.length - 1, hi + (e.key === "ArrowDown" ? 1 : -1)));
      setHi(next);
      document.getElementById(`${id}-${next}`)?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (open && list[hi]) pick(list[hi]);
    } else if (e.key === "Escape" && open) {
      e.stopPropagation();
      setOpen(false);
      setText("");
    } else if (e.key === "Backspace" && !text && area) set({ area: "", block: "" });
  };

  return (
    <div ref={ref} className={`relative min-w-0 ${className}`}>
      <div className={`flex h-[44px] items-center rounded-[10px] border bg-white transition lg:h-[42px] ${open ? "border-brand-400 ring-4 ring-brand-400/15" : "border-[#d9e1ec] hover:border-brand-400"}`}>
        <span onFocus={() => (setOpen(false), setText(""))} className="flex h-full shrink-0 items-center">
          <CitySelect
            value={q.city}
            onChange={(city) => set({ city, area: "", block: "" })}
            className="h-full"
            buttonClass="flex h-full max-w-[150px] cursor-pointer items-center gap-[7px] rounded-l-[10px] pr-[9px] pl-[13px] text-left text-[16px] font-medium text-ink sm:text-[13.5px]"
            menuClass="-ml-px"
          />
        </span>
        <span aria-hidden className="h-[20px] w-px shrink-0 bg-line" />
        <div className="flex min-w-0 flex-1 items-center gap-[8px] pl-[11px]" onClick={() => input.current?.focus()}>
          <Search aria-hidden className="size-[16px] shrink-0 text-ink/65" strokeWidth={1.9} />
          {area && !text && (
            <span className="flex h-[28px] max-w-full min-w-0 items-center gap-[4px] rounded-[7px] bg-brand-50 pr-[4px] pl-[9px] text-[13px] font-medium text-brand-700">
              <span className="truncate">{area.name}</span>
              <button type="button" onClick={(e) => (e.stopPropagation(), set({ area: "", block: "" }))} aria-label={`Remove ${area.name}`} className="grid size-[20px] shrink-0 place-items-center rounded-full hover:bg-brand-100">
                <X className="size-[13px]" />
              </button>
            </span>
          )}
          <input
            ref={input}
            value={text}
            onChange={(e) => (setText(e.target.value), setHi(0), setOpen(true))}
            onFocus={() => (setHi(0), setOpen(true))}
            onKeyDown={onKey}
            role="combobox"
            aria-expanded={open && list.length > 0}
            aria-controls={id}
            aria-activedescendant={open && list[hi] ? `${id}-${hi}` : undefined}
            aria-autocomplete="list"
            aria-label="City, society or area"
            autoComplete="off"
            placeholder={area ? "" : "City, society or area"}
            className={`h-[40px] min-w-[30px] flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-muted sm:text-[13.5px] ${area && !text ? "max-w-[60px]" : ""}`}
          />
        </div>
      </div>
      {open && (
        <ul id={id} role="listbox" aria-label="Places" className={`${inSheet ? "mt-[8px] max-h-[240px]" : "pop-in absolute inset-x-0 top-[calc(100%+8px)] z-50 max-h-[min(340px,54dvh)] shadow-float"} overflow-y-auto overscroll-contain rounded-[14px] border border-line bg-white p-[6px] text-left`}>
          {!text && <li className="px-[11px] pt-[6px] pb-[5px] text-[12px] text-muted">{q.city ? (list.length ? `Societies in ${townName(q.city)}` : `No societies listed in ${townName(q.city)} yet`) : "Popular places. Type any city in Pakistan."}</li>}
          {list.map((p, i) => (
            <li key={placeKey(p)} id={`${id}-${i}`} role="option" aria-selected={hi === i} onPointerMove={() => setHi(i)} onClick={() => pick(p)} className={`flex cursor-pointer items-center gap-[10px] rounded-[9px] px-[11px] py-[9px] text-[14px] ${hi === i ? "bg-brand-50" : ""}`}>
              <PlaceRow p={p} right={counts ? String(counts.get(placeKey(p)) ?? "None yet") : undefined} />
            </li>
          ))}
          {!list.length && text && <li className="px-[11px] py-[12px] text-[13.5px] text-muted">We don’t know a place called “{text}”.</li>}
        </ul>
      )}
    </div>
  );
}
