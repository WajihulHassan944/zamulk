"use client";

import { Search, Signpost, X } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { Purpose } from "@/lib/listings";
import { countBy, findPlaces, placeAt, placeKey, readStreet, slugify, type Place, type Query } from "@/lib/search";
import { useLocations } from "@/lib/locations";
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
  /** Ask for the street number too, at the end of the box. */
  street?: boolean;
  className?: string;
};

/** The street number, on its own: digits only, taken off with the cross. */
function StreetNo({ q, set, className = "" }: Pick<Props, "q" | "set"> & { className?: string }) {
  return (
    <label className={`flex items-center gap-[8px] ${className}`}>
      <Signpost aria-hidden className="size-[16px] shrink-0 text-ink/65" strokeWidth={1.8} />
      <input value={q.street} onChange={(e) => set({ street: e.target.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 3) })} inputMode="numeric" aria-label="Street number" placeholder="Street no." autoComplete="off" className="h-[40px] w-full min-w-0 bg-transparent text-[16px] text-ink outline-none placeholder:text-muted sm:text-[13.5px]" />
      {q.street && (
        <button type="button" onClick={() => set({ street: "" })} aria-label="Remove street number" className="grid size-[22px] shrink-0 place-items-center rounded-full text-ink/60 hover:bg-page">
          <X className="size-[13px]" />
        </button>
      )}
    </label>
  );
}

/** City on the left, any place on the right: type a few letters of a city, a group like Bahria Town, a society, a block or "street 12". */
export function LocationBox({ q, set, purpose, inSheet, plain, street: withStreet, className = "" }: Props) {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const area = placeAt(q.city, q.area);
  const counts = useMemo(() => (open && !plain ? countBy(purpose, { ...q, city: "" }, "area") : null), [open, plain, purpose, q]);
  const block = area?.area?.blocks.find((b) => slugify(b) === q.block);
  const said = useMemo(() => readStreet(text), [text]);
  const places = useLocations();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- what it finds changes with the admin's places
  const here = useMemo(() => (open ? findPlaces(said.rest, q.city, q.city && !said.rest ? 60 : 8) : []), [open, said, q.city, places]);
  // Nothing by that name in this city: look everywhere before giving up.
  const found = here.length || !said.rest ? here : findPlaces(said.rest, "", 8);
  // "Street 12" alone means here, wherever here is.
  const alone = !!said.street && !said.rest;
  const list = alone ? [] : found;
  const pick = (p: Place) => {
    set({ city: p.city, area: p.value, block: p.block ?? "", street: said.street });
    setText("");
    setOpen(false);
  };

  const takeStreet = () => {
    set({ street: said.street });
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
      if (open && alone) takeStreet();
      else if (open && list[hi]) pick(list[hi]);
    } else if (e.key === "Escape" && open) {
      e.stopPropagation();
      setOpen(false);
      setText("");
    } else if (e.key === "Backspace" && !text && area) set(q.block ? { block: "" } : { area: "", block: "" });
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
              <span className="truncate">{block ? `${block}, ${area.name}` : area.name}</span>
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
            aria-label="City, society, block or street"
            autoComplete="off"
            placeholder={area ? "" : "Society, block or street"}
            className={`h-[40px] min-w-[30px] flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-muted sm:text-[13.5px] ${area && !text ? "max-w-[60px]" : ""}`}
          />
        </div>
        {withStreet && !inSheet && (
          <>
            <span aria-hidden className="h-[20px] w-px shrink-0 bg-line max-lg:hidden" />
            <span className="shrink-0 max-lg:hidden" onFocus={() => (setOpen(false), setText(""))}>
              <StreetNo q={q} set={set} className="w-[136px] pr-[8px] pl-[12px]" />
            </span>
          </>
        )}
      </div>
      {withStreet && inSheet && <StreetNo q={q} set={set} className="mt-[8px] h-[44px] rounded-[10px] border border-[#d9e1ec] px-[13px] focus-within:border-brand-400" />}
      {open && (
        <ul id={id} role="listbox" aria-label="Places" className={`${inSheet ? "mt-[8px] max-h-[240px]" : "pop-in absolute inset-x-0 top-[calc(100%+8px)] z-50 max-h-[min(340px,54dvh)] shadow-float"} overflow-y-auto overscroll-contain rounded-[14px] border border-line bg-white p-[6px] text-left`}>
          {!text && <li className="px-[11px] pt-[6px] pb-[5px] text-[12px] text-muted">{q.city ? (list.length ? `Societies in ${townName(q.city)}` : `No societies listed in ${townName(q.city)} yet`) : "Popular places. Type any city in Pakistan."}</li>}
          {list.map((p, i) => (
            <li key={placeKey(p)} id={`${id}-${i}`} role="option" aria-selected={hi === i} onPointerMove={() => setHi(i)} onClick={() => pick(p)} className={`flex cursor-pointer items-center gap-[10px] rounded-[9px] px-[11px] py-[9px] text-[14px] ${hi === i ? "bg-brand-50" : ""}`}>
              <PlaceRow p={p} right={counts ? String(counts.get(placeKey(p)) ?? "None yet") : undefined} />
            </li>
          ))}
          {alone && (
            <li id={`${id}-0`} role="option" aria-selected onClick={takeStreet} className="flex cursor-pointer items-center gap-[10px] rounded-[9px] bg-brand-50 px-[11px] py-[9px] text-[14px] text-ink">
              <Signpost aria-hidden className="size-[16px] shrink-0 text-brand-600" strokeWidth={1.8} />
              <span className="min-w-0 flex-1 truncate">
                <span className="font-medium">Street {said.street}</span> <span className="text-[12.5px] text-muted">in {area?.name ?? townName(q.city) ?? "every city"}</span>
              </span>
            </li>
          )}
          {!list.length && !alone && text && <li className="px-[11px] py-[12px] text-[13.5px] text-muted">We don’t know a place called “{text}”.</li>}
        </ul>
      )}
    </div>
  );
}
