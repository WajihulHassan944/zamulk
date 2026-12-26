"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { MapPin, Mic, Search, SlidersHorizontal, Square, X } from "lucide-react";
import { Dropdown } from "./ui/Dropdown";
import { useTypewriter } from "./ui/Typewriter";
import { BUDGETS, SEARCH_CITIES, SIZES, TYPES, areasIn, searchHref, type Query } from "@/lib/search";

/**
 * The homepage search: one bar to say it in words, with the lists behind "More filters". Whatever is typed ("5 marla house in DHA
 * Phase 6") fills the same filters as the lists, and both open the results page with those filters on.
 */
const TABS = ["Buy", "Rent", "Projects", "Wanted"] as const;
type Tab = (typeof TABS)[number];

const WORDS: Record<string, string[]> = {
  farmhouse: ["farmhouse", "farm house"],
  house: ["house", "home", "ghar", "makan", "villa", "bungalow", "portion", "kothi"],
  flat: ["flat", "apartment"],
  plot: ["plot", "zameen", "land"],
  shop: ["shop", "dukan", "office", "commercial"],
};
const EXAMPLES: Record<Tab, string[]> = {
  Buy: ["5 marla house in Johar Town", "1 kanal house in DHA Phase 6", "Plot in Bahria Town Phase 8"],
  Rent: ["2 bed flat in E-11", "10 marla house in DHA Phase 2", "Shop in Gulshan-e-Iqbal"],
  Projects: ["Apartments on instalments in Islamabad"],
  Wanted: ["Need a 5 marla house in Bahria, under 2 crore"],
};

const plain = (t: string) => ` ${t.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;
const PLACES = SEARCH_CITIES.flatMap((c) => areasIn(c.slug).map((a) => ({ ...a, city: c.slug, cityName: c.name })));

/** Turns a sentence into filters. */
export function parse(text: string): Partial<Query> & { rent?: boolean } {
  const t = plain(text);
  const out: Partial<Query> & { rent?: boolean } = {};
  const city = SEARCH_CITIES.find((c) => t.includes(plain(c.name)));
  const named = PLACES.filter((p) => t.includes(plain(p.label)));
  const place = named.filter((p) => !city || p.city === city.slug).sort((a, b) => b.label.length - a.label.length)[0];
  if (place) Object.assign(out, { city: place.city, area: place.value });
  else if (city) out.city = city.slug;
  for (const [k, ws] of Object.entries(WORDS)) if (!out.type && ws.some((w) => t.includes(` ${w}`))) out.type = k;
  const size = t.match(/(\d+) (marla|kanal)/);
  if (size) {
    const m = +size[1] * (size[2] === "kanal" ? 20 : 1);
    out.size = SIZES.find((s) => m >= s.from && m <= s.to)?.value;
  }
  const beds = t.match(/(\d) bed/);
  if (beds) out.beds = +beds[1];
  const under = text.toLowerCase().match(/(?:under|below|upto|up to|max)\s*(\d+(?:\.\d+)?)\s*(crore|cr|lakh|lac)/);
  if (under) out.max = +under[1] * (under[2].startsWith("c") ? 10_000_000 : 100_000);
  if (/ (rent|kiraya|kiraye) /.test(t)) out.rent = true;
  return out;
}

function suggest(text: string, rent: boolean) {
  const t = plain(text).trim();
  if (!t) return [];
  const last = t.split(" ").pop()!;
  const verb = rent ? "for rent" : "for sale";
  const p = parse(text);
  const type = TYPES.find((x) => x.value === (p.type ?? "house"))!.label;
  const size = SIZES.find((s) => s.value === p.size);
  const lead = `${size && p.type !== "flat" ? `${size.label} ` : ""}${type}`;
  const at = p.area ? PLACES.filter((x) => x.value === p.area && x.city === p.city) : PLACES.filter((x) => (p.city ? x.city === p.city : plain(`${x.label} ${x.cityName}`).includes(` ${last}`)));
  const list = at.length ? at : PLACES.filter((x) => ["dha-phase-6", "bahria-town-phase-8", "clifton", "e-11"].includes(x.value));
  return list.slice(0, 5).map((x) => `${lead} ${verb} in ${x.label}, ${x.cityName}`);
}

type SR = { start: () => void; stop: () => void; abort: () => void; lang: string; interimResults: boolean; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null };

export function SmartSearch() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("Buy");
  const [text, setText] = useState("");
  const [focus, setFocus] = useState(false);
  const [hi, setHi] = useState(-1);
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [type, setType] = useState("");
  const [budget, setBudget] = useState("");
  const [size, setSize] = useState("");
  const [filters, setFilters] = useState(false);
  const [listening, setListening] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const rec = useRef<SR | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const placeholder = useTypewriter(EXAMPLES[tab], { paused: focus || !!text });
  const homes = tab === "Buy" || tab === "Rent";
  const purpose = tab === "Rent" ? "rent" : "buy";
  const list = useMemo(() => (homes ? suggest(text, tab === "Rent") : []), [text, tab, homes]);

  useEffect(() => {
    const off = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setFocus(false);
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

  const go = (words = text) => {
    if (tab === "Wanted") return router.push("/wanted#post");
    if (tab === "Projects") return router.push("/projects");
    const [min, max] = budget.split("-").map(Number);
    const { rent, ...said } = parse(words);
    // Words win over the lists; a city said aloud also replaces the society picked for another city.
    const base = said.city && said.city !== city ? { type, size } : { city, area, type, size };
    router.push(searchHref(rent ? "rent" : purpose, { ...base, min: min || 0, max: max || 0, ...said }));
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
  };
  const pickCity = (c: string) => {
    setCity(c);
    setArea("");
  };
  const pickArea = (v: string) => {
    if (!v) return setArea("");
    const [c, a] = v.split("/");
    setCity(c);
    setArea(a);
  };
  const areas = PLACES.filter((p) => !city || p.city === city);
  const picked = [city, area, type, budget, size].filter(Boolean).length;
  const icon = "size-[16px]";
  const extra = "flex items-center gap-[8px] text-[14px] font-medium text-brand-600 transition-colors hover:text-brand-700 lg:text-[15px]";

  return (
    <div ref={box} className="relative">
      <div role="tablist" aria-label="What are you looking for?" className="mx-auto grid max-w-[360px] grid-cols-4 sm:flex sm:max-w-none sm:justify-center sm:gap-[14px]">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => (setTab(t), setHi(-1), setBudget(""))} className={`relative h-[44px] text-[15px] transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:origin-center after:rounded-full after:bg-brand-600 after:transition-transform after:duration-300 sm:px-[20px] lg:text-[16.5px] ${tab === t ? "font-semibold text-brand-600 after:scale-x-100" : "text-navy-900 after:scale-x-0 hover:text-brand-600"}`}>
            {t}
          </button>
        ))}
      </div>

      <form
        className="relative z-10 mt-[18px] text-left lg:mt-[22px]"
        onSubmit={(e) => {
          e.preventDefault();
          const words = hi >= 0 ? list[hi] : text;
          setText(words);
          go(words);
        }}
      >
        <div className={`search-bar flex h-[56px] items-center gap-[8px] rounded-[13px] border bg-white pr-[6px] pl-[16px] max-sm:gap-[4px] lg:h-[64px] lg:pr-[8px] lg:pl-[22px] transition ${focus ? "border-brand-400 ring-4 ring-brand-400/15" : "border-[#9db8dc]"} ${listening ? "is-listening" : ""}`}>
          <Search className="size-[20px] shrink-0 text-navy-900 max-sm:hidden lg:size-[23px]" strokeWidth={2} />
          <div className="relative min-w-0 flex-1">
            <input
              value={text}
              onChange={(e) => (setText(e.target.value), setHi(-1), setFocus(true))}
              onFocus={() => setFocus(true)}
              onKeyDown={onKey}
              role="combobox"
              aria-expanded={focus && list.length > 0}
              aria-controls="search-suggest"
              aria-autocomplete="list"
              aria-label="Search by area, size or type"
              className="h-[44px] w-full bg-transparent text-[16px] text-ink outline-none sm:text-[15px] lg:text-[16px]"
            />
            {!text && (
              <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 flex w-full items-center text-[15px] text-muted lg:text-[16px]">
                <span className="truncate">{listening ? "Listening…" : <>{placeholder}<span className="type-caret" /></>}</span>
              </span>
            )}
          </div>
          {text && (
            <button type="button" onClick={() => setText("")} aria-label="Clear search" className="grid size-[32px] place-items-center rounded-full text-muted hover:bg-page">
              <X className={icon} />
            </button>
          )}
          <button type="button" onClick={voice} aria-label={listening ? "Stop voice search" : "Search by voice"} aria-pressed={listening} title="Search by voice" className={`relative grid size-[40px] shrink-0 place-items-center rounded-full transition ${listening ? "bg-[#ef4444] text-white" : "text-ink/70 hover:bg-page hover:text-brand-600"}`}>
            {listening ? <Square className="size-[13px] fill-white" /> : <Mic className="size-[18px]" strokeWidth={1.9} />}
            {listening && <span className="mic-ring" aria-hidden />}
          </button>
          <button type="submit" className="btn-primary flex h-[44px] shrink-0 items-center gap-[8px] rounded-[9px] px-[16px] text-[15px] font-semibold lg:h-[48px] lg:px-[34px] lg:text-[16px]">
            Search
          </button>
        </div>

        {focus && list.length > 0 && (
          <ul id="search-suggest" role="listbox" className="pop-in absolute inset-x-0 top-[calc(100%+6px)] z-50 rounded-[14px] border border-line bg-white p-[6px] shadow-float">
            {list.map((s, i) => (
              <li key={s}>
                <button type="button" role="option" aria-selected={hi === i} onMouseEnter={() => setHi(i)} onClick={() => (setText(s), go(s))} className={`flex w-full items-center gap-[10px] rounded-[9px] px-[10px] py-[9px] text-left text-[14px] text-ink ${hi === i ? "bg-brand-50" : ""}`}>
                  <MapPin className="size-[15px] shrink-0 text-muted" /> {s}
                </button>
              </li>
            ))}
          </ul>
        )}
      </form>

      <div className="mt-[16px] flex items-center justify-center gap-[20px] lg:mt-[18px] lg:gap-[28px]">
        <Link href="/search-on-maps" className={extra}>
          <MapPin className="size-[18px]" strokeWidth={1.8} /> Map search
        </Link>
        {homes && (
          <>
            <span aria-hidden className="h-[20px] w-px bg-brand-200" />
            <button type="button" aria-expanded={filters} aria-controls="search-filters" onClick={() => setFilters((f) => !f)} className={extra}>
              <SlidersHorizontal className="size-[18px]" strokeWidth={1.8} /> {filters ? "Fewer filters" : "More filters"}
              {picked > 0 && <span className="grid size-[19px] place-items-center rounded-full bg-brand-600 text-[11px] font-semibold text-white">{picked}</span>}
            </button>
          </>
        )}
      </div>

      {homes && filters && (
        <div id="search-filters" className="pop-in relative z-[5] mt-[14px] grid grid-cols-2 gap-[8px] rounded-[14px] border border-line bg-white p-[10px] text-left shadow-float sm:grid-cols-3 lg:grid-cols-5">
          <Dropdown label="City" value={city} onChange={pickCity} options={[{ value: "", label: "All cities" }, ...SEARCH_CITIES.map((c) => ({ value: c.slug, label: c.name }))]} />
          <Dropdown label="Society" value={area ? `${city}/${area}` : ""} onChange={pickArea} options={[{ value: "", label: "Any society" }, ...areas.map((a) => ({ value: `${a.city}/${a.value}`, label: a.label, hint: city ? undefined : a.cityName }))]} />
          <Dropdown label="Type" value={type} onChange={setType} options={[{ value: "", label: "Any type" }, ...TYPES.map((t) => ({ value: t.value as string, label: t.plural as string }))]} />
          <Dropdown label="Budget" value={budget} onChange={setBudget} options={[{ value: "", label: tab === "Rent" ? "Any rent" : "Any budget" }, ...BUDGETS[purpose]]} />
          <Dropdown label="Size" value={size} onChange={setSize} options={[{ value: "", label: "Any size" }, ...SIZES]} className="max-sm:col-span-2" />
        </div>
      )}

      {note && (
        <p role="status" className="pop-in absolute inset-x-[12px] top-[calc(100%+8px)] z-50 rounded-[12px] bg-ink px-[14px] py-[9px] text-[13px] text-white shadow-float">
          {note}
        </p>
      )}
    </div>
  );
}
