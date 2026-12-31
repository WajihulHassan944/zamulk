"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Mic, Search, Square, X } from "lucide-react";
import { DrawOnMap } from "./home/DrawOnMap";
import { FilterButtons, FiltersButton } from "./search/Filters";
import { useTypewriter } from "./ui/Typewriter";
import { CitySelect, PlaceRow } from "./search/Places";
import { EMPTY, carry, countBy, findPlaces, mapHref, parse, placeAt, placeKey, plain, readStreet, searchHref, slugify, type Place, type Query } from "@/lib/search";
import { useLocations } from "@/lib/locations";
import { townName } from "@/lib/towns";

/**
 * The homepage search. Type a society and pick it, or say the whole thing ("5 marla house in DHA Phase 6 under 3 crore"):
 * either way it fills the same filters as the row underneath, and the results page opens with them on.
 */
const TABS = ["Buy", "Rent", "Projects", "Wanted"] as const;
type Tab = (typeof TABS)[number];

const EXAMPLES: Record<Tab, string[]> = {
  Buy: ["5 marla house in Johar Town", "Houses in Sialkot", "Plot on instalments in Bahria Town"],
  Rent: ["2 bed flat in E-11", "10 marla house in DHA Phase 2", "Shop in Gulshan-e-Iqbal"],
  Projects: ["Apartments on instalments in Islamabad"],
  Wanted: ["Need a 5 marla house in Bahria, under 2 crore"],
};

type SR = { start: () => void; stop: () => void; abort: () => void; lang: string; interimResults: boolean; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null };

export function SmartSearch() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("Buy");
  const [q, setQ] = useState<Query>(EMPTY);
  const [text, setText] = useState("");
  const [focus, setFocus] = useState(false);
  const [hi, setHi] = useState(-1);
  const [listening, setListening] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const rec = useRef<SR | null>(null);
  const bar = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const homes = tab === "Buy" || tab === "Rent";
  const purpose = tab === "Rent" ? "rent" : "buy";
  const area = placeAt(q.city, q.area);
  const block = area?.area?.blocks.find((b) => slugify(b) === q.block);
  // Phones have no city list beside the box, so a chosen city shows as a label there.
  const cityOnly = !area && homes ? townName(q.city) : undefined;
  const placeholder = useTypewriter(EXAMPLES[tab], { paused: focus || !!text || !!area });
  const places = useLocations();
  const list = useMemo(() => {
    if (!homes || !focus) return [];
    const { rest } = readStreet(text);
    const here = findPlaces(rest, q.city, 7);
    return here.length ? here : findPlaces(rest, "", 7);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- what it finds changes with the admin's places
  }, [text, homes, focus, q.city, places]);
  const counts = useMemo(() => (homes && focus ? countBy(purpose, { ...q, city: "" }, "area") : null), [homes, focus, purpose, q]);
  const set = (next: Partial<Query>) => setQ((was) => ({ ...was, ...next }));
  /** Buy to Rent or back. What does not exist there, like a plot to rent, comes off; the rest stays. */
  const open = (t: Tab) => {
    setTab(t);
    setHi(-1);
    if (t !== tab && (t === "Buy" || t === "Rent")) setQ((was) => carry(t === "Rent" ? "rent" : "buy", was));
  };

  useEffect(() => {
    const off = (e: PointerEvent) => !bar.current?.contains(e.target as Node) && setFocus(false);
    document.addEventListener("pointerdown", off);
    return () => {
      document.removeEventListener("pointerdown", off);
      rec.current?.abort();
    };
  }, []);
  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(null), 4000);
    return () => clearTimeout(t);
  }, [note]);

  /** What the words add to the filters. A city named aloud also drops a society picked in another one. */
  const heard = (words: string) => {
    const { rent, ...said } = parse(words);
    const place = said.city ? { area: "", block: "", street: "", ...said } : said;
    // Words we could not read as a filter still count, as a keyword.
    const known = Object.keys(said).length > 0 || !words.trim();
    return { rent, next: { ...q, ...place, ...(known ? {} : { q: words.trim() }) } };
  };
  const go = (words = text) => {
    if (tab === "Wanted") return router.push("/wanted#post");
    if (tab === "Projects") return router.push("/projects");
    const { rent, next } = heard(words);
    // "House for rent" said on the Buy tab
    router.push(rent && purpose === "buy" ? searchHref("rent", { ...carry("rent", next), min: next.min, max: next.max }) : searchHref(purpose, next));
  };
  const pick = (p: Place) => {
    const { rent, ...said } = parse(text);
    set({ ...said, city: p.city, area: p.value, block: p.block ?? "" });
    if (rent) open("Rent");
    setText("");
    setHi(-1);
    setFocus(false);
    input.current?.blur();
  };

  const voice = () => {
    if (listening) return rec.current?.stop();
    const W = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
    const Ctor = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!Ctor) return setNote("Voice search works in Chrome and Edge. Please type your search here.");
    const r = new Ctor();
    r.lang = "en-PK";
    r.interimResults = true;
    r.onresult = (e) => {
      setText(Array.from(e.results).map((x) => x[0].transcript).join(""));
      setFocus(true);
    };
    r.onend = () => setListening(false);
    r.onerror = () => {
      setListening(false);
      setNote("We couldn’t hear you. Check the microphone permission and try again.");
    };
    rec.current = r;
    setListening(true);
    r.start();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setFocus(true);
      setHi((h) => Math.max(-1, Math.min(list.length - 1, h + (e.key === "ArrowDown" ? 1 : -1))));
    } else if (e.key === "Escape") setFocus(false);
    else if (e.key === "Backspace" && !text) set(area ? { area: "", block: "", street: "" } : { city: "" });
  };

  return (
    <div className="relative">
      <div role="tablist" aria-label="What are you looking for?" className="mx-auto grid max-w-[360px] grid-cols-4 sm:flex sm:max-w-none sm:justify-center sm:gap-[14px]">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => open(t)} className={`relative h-[44px] text-[15px] transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:origin-center after:rounded-full after:bg-brand-600 after:transition-transform after:duration-300 sm:px-[20px] lg:text-[16.5px] ${tab === t ? "font-semibold text-brand-600 after:scale-x-100" : "text-navy-900 after:scale-x-0 hover:text-brand-600"}`}>
            {t}
          </button>
        ))}
      </div>

      <form
        ref={bar}
        className="relative z-10 mt-[18px] text-left lg:mt-[22px]"
        onSubmit={(e) => {
          e.preventDefault();
          if (hi >= 0 && list[hi]) pick(list[hi]);
          else go();
        }}
      >
        <div className={`search-bar flex h-[56px] items-center gap-[8px] rounded-[13px] border bg-white pr-[6px] pl-[14px] max-sm:gap-[4px] lg:h-[64px] lg:pr-[8px] lg:pl-[18px] transition ${focus ? "border-brand-400 ring-4 ring-brand-400/15" : "border-[#9db8dc]"} ${listening ? "is-listening" : ""}`}>
          {homes ? (
            <span onFocus={() => setFocus(false)} className="flex h-full shrink-0 items-center max-sm:hidden">
              <CitySelect
                value={q.city}
                onChange={(city) => set({ city, area: "", block: "", street: "" })}
                className="flex h-full items-center"
                buttonClass="flex h-[44px] max-w-[170px] cursor-pointer items-center gap-[8px] rounded-[8px] text-left text-[15px] font-medium text-ink lg:text-[15.5px]"
                menuClass="-ml-[15px] lg:-ml-[19px]"
              />
              <span aria-hidden className="ml-[14px] h-[24px] w-px bg-line" />
            </span>
          ) : null}
          <Search aria-hidden className="size-[20px] shrink-0 text-navy-900 max-sm:hidden lg:ml-[4px] lg:size-[21px]" strokeWidth={2} />
          {area && homes && (
            <span className="flex h-[34px] max-w-[58%] min-w-0 shrink-0 items-center gap-[4px] rounded-[8px] bg-brand-50 pr-[5px] pl-[10px] text-[14px] font-medium text-brand-700">
              <span className="truncate">
                {block ? `${block}, ${area.name}` : area.name}
                <span className="font-normal sm:hidden">, {area.cityName}</span>
              </span>
              <button type="button" onClick={() => set({ area: "", block: "", street: "" })} aria-label={`Remove ${area.name}`} className="grid size-[24px] shrink-0 place-items-center rounded-full hover:bg-brand-100">
                <X className="size-[14px]" />
              </button>
            </span>
          )}
          {cityOnly && (
            <span className="flex h-[34px] max-w-[58%] min-w-0 shrink-0 items-center gap-[4px] rounded-[8px] bg-brand-50 pr-[5px] pl-[10px] text-[14px] font-medium text-brand-700 sm:hidden">
              <span className="truncate">{cityOnly}</span>
              <button type="button" onClick={() => set({ city: "" })} aria-label={`Remove ${cityOnly}`} className="grid size-[24px] shrink-0 place-items-center rounded-full hover:bg-brand-100">
                <X className="size-[14px]" />
              </button>
            </span>
          )}
          <div className="relative min-w-0 flex-1">
            <input
              ref={input}
              value={text}
              onChange={(e) => (setText(e.target.value), setHi(-1), setFocus(true))}
              onFocus={() => setFocus(true)}
              onKeyDown={onKey}
              role="combobox"
              aria-expanded={focus && list.length > 0}
              aria-controls="search-suggest"
              aria-activedescendant={hi >= 0 ? `suggest-${hi}` : undefined}
              aria-autocomplete="list"
              aria-label="Search by city, society, size or type"
              autoComplete="off"
              className="h-[44px] w-full bg-transparent text-[16px] text-ink outline-none sm:text-[15px] lg:text-[16px]"
            />
            {!text && !area && (
              <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 flex w-full items-center text-[15px] text-muted lg:text-[16px]">
                <span className="truncate">{listening ? "Listening…" : <>{placeholder}<span className="type-caret" /></>}</span>
              </span>
            )}
          </div>
          {text && (
            <button type="button" onClick={() => (setText(""), input.current?.focus())} aria-label="Clear search" className="grid size-[32px] shrink-0 place-items-center rounded-full text-muted hover:bg-page">
              <X className="size-[16px]" />
            </button>
          )}
          <button type="button" onClick={voice} aria-label={listening ? "Stop voice search" : "Search by voice"} aria-pressed={listening} title="Search by voice" className={`relative grid size-[40px] shrink-0 place-items-center rounded-full transition ${listening ? "bg-[#ef4444] text-white" : "text-ink/70 hover:bg-page hover:text-brand-600"}`}>
            {listening ? <Square className="size-[13px] fill-white" /> : <Mic className="size-[18px]" strokeWidth={1.9} />}
            {listening && <span className="mic-ring" aria-hidden />}
          </button>
          <button type="submit" className="btn-primary flex h-[44px] shrink-0 items-center gap-[8px] rounded-[9px] px-[16px] text-[15px] font-semibold lg:h-[48px] lg:px-[32px] lg:text-[16px]">
            Search
          </button>
        </div>

        {focus && list.length > 0 && (
          <ul id="search-suggest" role="listbox" aria-label="Places" className="pop-in absolute inset-x-0 top-[calc(100%+6px)] z-50 max-h-[min(380px,56dvh)] overflow-y-auto overscroll-contain rounded-[14px] border border-line bg-white p-[6px] shadow-float">
            {!plain(text).trim() && <li className="px-[11px] pt-[6px] pb-[5px] text-[12px] text-muted">{!q.city ? "Popular places. Type any city in Pakistan." : list.some((p) => p.city === q.city) ? `Societies in ${townName(q.city)}` : `No societies listed in ${townName(q.city)} yet. Popular places:`}</li>}
            {list.map((p, i) => (
              <li key={placeKey(p)} id={`suggest-${i}`} role="option" aria-selected={hi === i} onPointerMove={() => setHi(i)} onClick={() => pick(p)} className={`flex cursor-pointer items-center gap-[10px] rounded-[9px] px-[11px] py-[10px] text-[14.5px] ${hi === i ? "bg-brand-50" : ""}`}>
                <PlaceRow p={p} right={counts?.get(placeKey(p)) ? `${counts.get(placeKey(p))} ${purpose === "rent" ? "to rent" : "for sale"}` : "None yet"} />
              </li>
            ))}
          </ul>
        )}
      </form>

      {homes && (
        <div className="relative z-[5] mt-[10px] hidden gap-[8px] lg:flex">
          <FilterButtons purpose={purpose} q={q} set={set} className="flex-1" />
        </div>
      )}

      <div className="mx-auto mt-[12px] max-w-[560px] space-y-[10px] lg:mt-[14px]">
        {homes && <FiltersButton purpose={purpose} q={q} set={set} onDone={() => go()} className="w-full lg:hidden" />}
        <DrawOnMap href={mapHref(purpose, homes ? q : {}, true)} />
      </div>

      {note && (
        <p role="status" className="pop-in absolute inset-x-[12px] top-[calc(100%+8px)] z-50 rounded-[12px] bg-ink px-[14px] py-[9px] text-[13px] text-white shadow-float">
          {note}
        </p>
      )}
    </div>
  );
}
