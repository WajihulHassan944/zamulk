"use client";

import { ChevronDown, MapPin, Search, X } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { areaOf } from "@/lib/areas";
import type { Purpose } from "@/lib/listings";
import { SEARCH_CITIES, countBy, findPlaces, type Query } from "@/lib/search";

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

/** City on the left, society on the right: type a few letters and pick it. */
export function LocationBox({ q, set, purpose, inSheet, plain, className = "" }: Props) {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const area = areaOf(q.city, q.area);
  const counts = useMemo(() => (open && !plain ? countBy(purpose, { ...q, city: "" }, "area") : null), [open, plain, purpose, q]);
  const here = useMemo(() => (open ? findPlaces(text, q.city, q.city && !text ? 60 : 8) : []), [open, text, q.city]);
  // Nothing by that name in this city: look everywhere before giving up.
  const list = here.length || !text ? here : findPlaces(text, "", 8);
  const pick = (city: string, slug: string) => {
    set({ city, area: slug, block: "" });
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
      if (open && list[hi]) pick(list[hi].city, list[hi].value);
    } else if (e.key === "Escape" && open) {
      e.stopPropagation();
      setOpen(false);
      setText("");
    } else if (e.key === "Backspace" && !text && area) set({ area: "", block: "" });
  };

  return (
    <div ref={ref} className={`relative min-w-0 ${className}`}>
      <div className={`flex h-[44px] items-center rounded-[10px] border bg-white transition lg:h-[42px] ${open ? "border-brand-400 ring-4 ring-brand-400/15" : "border-[#d9e1ec] hover:border-brand-400"}`}>
        <span className="relative flex h-full shrink-0 items-center">
          <select value={q.city} onChange={(e) => set({ city: e.target.value, area: "", block: "" })} aria-label="City" className="h-full max-w-[136px] cursor-pointer appearance-none truncate rounded-l-[10px] bg-transparent pr-[28px] pl-[13px] text-[16px] font-medium text-ink outline-none focus-visible:bg-brand-50 sm:text-[13.5px]">
            <option value="">All cities</option>
            {SEARCH_CITIES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden className="pointer-events-none absolute right-[9px] size-[15px] text-ink/65" />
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
            aria-label="Society or area"
            autoComplete="off"
            placeholder={area ? "" : "Search a society or area"}
            className={`h-[40px] min-w-[30px] flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-muted sm:text-[13.5px] ${area && !text ? "max-w-[60px]" : ""}`}
          />
        </div>
      </div>
      {open && (
        <ul id={id} role="listbox" aria-label="Societies" className={`${inSheet ? "mt-[8px] max-h-[240px]" : "pop-in absolute inset-x-0 top-[calc(100%+8px)] z-50 max-h-[min(340px,54dvh)] shadow-float"} overflow-y-auto overscroll-contain rounded-[14px] border border-line bg-white p-[6px] text-left`}>
          {!text && <li className="px-[11px] pt-[6px] pb-[5px] text-[12px] text-muted">{q.city ? `Societies in ${SEARCH_CITIES.find((c) => c.slug === q.city)?.name}` : "Popular societies"}</li>}
          {list.map((p, i) => (
            <li key={`${p.city}/${p.value}`} id={`${id}-${i}`} role="option" aria-selected={hi === i} onPointerMove={() => setHi(i)} onClick={() => pick(p.city, p.value)} className={`flex cursor-pointer items-center gap-[10px] rounded-[9px] px-[11px] py-[9px] text-[14px] ${hi === i ? "bg-brand-50" : ""}`}>
              <MapPin aria-hidden className="size-[15px] shrink-0 text-muted" strokeWidth={1.8} />
              <span className="min-w-0 flex-1 truncate text-ink">
                {p.label} <span className="text-[12.5px] text-muted">{p.cityName}</span>
              </span>
              {counts && <span className="text-[12.5px] text-muted tabular-nums">{counts.get(`${p.city}/${p.value}`) ?? 0}</span>}
            </li>
          ))}
          {!list.length && <li className="px-[11px] py-[12px] text-[13.5px] text-muted">We don’t have a society called “{text}” yet.</li>}
        </ul>
      )}
    </div>
  );
}
