"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Building2, Clock3, Layers, MapPin, Maximize2, Mic, Search, SlidersHorizontal, Square, TrendingUp, X } from "lucide-react";
import { Dropdown } from "./ui/Dropdown";
import { useTypewriter } from "./ui/Typewriter";
import { CITIES, SOCIETIES, societyPath } from "@/lib/places";
import { BUY, RENT } from "@/lib/routes";

/**
 * One search bar, like a chat box: it types example searches, suggests "5 marla house for sale in Lahore"
 * style queries as you type, takes voice input, and keeps the detailed filters folded away until asked.
 * Every search lands on an SEO page (/lahore/house-for-sale, /society/rawalpindi/bahria-town-phase-8 …).
 */
const TABS = ["Buy", "Rent", "Wanted", "Projects"] as const;
type Tab = (typeof TABS)[number];

const TYPES = [
  { k: "house", words: ["house", "home", "ghar", "villa", "bungalow"], label: "house" },
  { k: "plot", words: ["plot", "land plot", "file"], label: "plot" },
  { k: "flat", words: ["flat", "apartment", "apt"], label: "flat" },
  { k: "shop", words: ["shop", "dukan", "commercial"], label: "shop" },
  { k: "office", words: ["office"], label: "office" },
  { k: "room", words: ["room", "portion", "upper portion", "lower portion"], label: "room" },
  { k: "farmhouse", words: ["farmhouse", "farm house"], label: "farmhouse" },
] as const;
const SIZES = ["3 marla", "5 marla", "7 marla", "8 marla", "10 marla", "1 kanal", "2 kanal"];
const PLACES = [
  ...SOCIETIES.map((s) => ({ name: s.name, slug: s.slug, city: s.city, kind: "society" as const })),
  ...CITIES.map((c) => ({ name: c.name, slug: c.slug, city: c.slug, kind: "city" as const })),
];
const PLACEHOLDERS: Record<Tab, string[]> = {
  Buy: ["5 marla house for sale in Lahore", "10 marla plot in Bahria Town Phase 8", "1 kanal house in DHA Islamabad", "2 bed flat for sale in Karachi"],
  Rent: ["Upper portion for rent in Rawalpindi", "2 bed flat for rent in Islamabad", "10 marla house for rent in DHA Lahore", "Shop for rent in Gulberg"],
  Wanted: ["Need a 5 marla house in Bahria, under 1.5 crore", "Want a furnished flat in F-10 for rent"],
  Projects: ["Apartments on installments in Islamabad", "Plots on 3-year plan in Lahore"],
};
const POPULAR = ["5 marla house for sale in Lahore", "10 marla house for sale in Bahria Town Phase 8", "1 kanal plot for sale in DHA Phase 2", "Flat for rent in Karachi", "7 marla house for sale in Islamabad"];

type Parsed = { size?: string; type?: (typeof TYPES)[number]; place?: (typeof PLACES)[number]; rent: boolean };

function parse(q: string, tab: Tab): Parsed {
  const t = q.toLowerCase();
  const sz = t.match(/(\d+)\s*(marla|kanal)/);
  return {
    size: sz ? `${sz[1]} ${sz[2]}` : undefined,
    type: TYPES.find((x) => x.words.some((w) => t.includes(w))),
    place: PLACES.find((p) => t.includes(p.name.toLowerCase())) ?? PLACES.find((p) => p.kind === "city" && t.includes(p.slug)),
    rent: tab === "Rent" || /\b(rent|kiraya|kiraye)\b/.test(t),
  };
}

function suggest(q: string, tab: Tab): string[] {
  const t = q.trim().toLowerCase();
  if (!t) return tab === "Rent" ? PLACEHOLDERS.Rent : POPULAR;
  const p = parse(t, tab);
  const verb = p.rent ? "for rent" : "for sale";
  const sizes = p.size ? [p.size] : SIZES.filter((s) => s.startsWith(t.split(" ")[0])).slice(0, 3);
  const types = p.type ? [p.type.label] : ["house", "plot", "flat"];
  const lastWord = t.split(" ").pop() ?? "";
  const places = p.place ? [p.place.name] : PLACES.filter((x) => x.name.toLowerCase().includes(lastWord) || x.name.toLowerCase().startsWith(t)).map((x) => x.name);
  const placeList = places.length ? places.slice(0, 4) : ["Lahore", "Islamabad", "Rawalpindi", "Karachi"];
  const out = new Set<string>();
  for (const pl of placeList)
    for (const ty of types)
      for (const sz of sizes.length ? sizes : [""]) {
        if ((ty === "flat" && sz) || out.size >= 7) continue;
        out.add(`${sz ? sz + " " : ""}${ty} ${verb} in ${pl}`.replace(/^./, (c) => c.toUpperCase()));
      }
  return [...out];
}

export function hrefFor(q: string, tab: Tab = "Buy") {
  if (tab === "Wanted") return "/wanted#post";
  if (tab === "Projects") return "/projects";
  const p = parse(q, tab);
  const purpose = p.rent ? "rent" : "sale";
  if (p.place?.kind === "society") {
    const s = SOCIETIES.find((x) => x.slug === p.place!.slug)!;
    return societyPath(s);
  }
  if (p.place) return `/${p.place.city}/${p.type?.k ?? "house"}-for-${purpose}`;
  if (p.type) return `${p.rent ? RENT : BUY}/${p.type.k === "shop" || p.type.k === "office" ? "commercial" : p.type.k === "farmhouse" ? "agricultural" : "residential"}/${p.type.k === "room" ? "house" : p.type.k}`;
  return p.rent ? RENT : BUY;
}

type SR = { start: () => void; stop: () => void; abort: () => void; lang: string; interimResults: boolean; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null };

export function SmartSearch() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("Buy");
  const [q, setQ] = useState("");
  const [focus, setFocus] = useState(false);
  const [hi, setHi] = useState(-1);
  const [filters, setFilters] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const [city, setCity] = useState("rawalpindi");
  const [type, setType] = useState("house");
  const [budget, setBudget] = useState("any");
  const [area, setArea] = useState("any");
  const rec = useRef<SR | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const placeholder = useTypewriter(PLACEHOLDERS[tab], { paused: focus || !!q });
  const list = useMemo(() => suggest(q, tab), [q, tab]);

  useEffect(() => {
    const off = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setFocus(false);
    document.addEventListener("pointerdown", off);
    return () => document.removeEventListener("pointerdown", off);
  }, []);
  useEffect(() => () => rec.current?.abort(), []);
  useEffect(() => {
    if (!voiceNote) return;
    const t = setTimeout(() => setVoiceNote(null), 4000);
    return () => clearTimeout(t);
  }, [voiceNote]);

  const go = (text = q) => {
    if (filters && !text.trim()) {
      const purpose = tab === "Rent" ? "rent" : "sale";
      return router.push(tab === "Wanted" ? "/wanted#post" : tab === "Projects" ? "/projects" : `/${city}/${type}-for-${purpose}`);
    }
    router.push(hrefFor(text, tab));
  };

  const voice = () => {
    if (listening) return rec.current?.stop();
    const W = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
    const Ctor = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!Ctor) return setVoiceNote("Voice search works in Chrome, Edge and on Android. Please type your search here.");
    const r = new Ctor();
    r.lang = "en-PK";
    r.interimResults = true;
    r.onresult = (e) => {
      const text = Array.from(e.results)
        .map((x) => x[0].transcript)
        .join("");
      setQ(text);
      setFocus(true);
    };
    r.onend = () => setListening(false);
    r.onerror = () => {
      setListening(false);
      setVoiceNote("We couldn’t hear you. Check microphone permission and try again.");
    };
    rec.current = r;
    setListening(true);
    r.start();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocus(true);
      setHi((h) => Math.min(list.length - 1, h + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHi((h) => Math.max(-1, h - 1));
    }
    else if (e.key === "Enter") {
      e.preventDefault();
      const pick = hi >= 0 ? list[hi] : q;
      setQ(pick);
      go(pick);
    } else if (e.key === "Escape") setFocus(false);
  };

  const p = parse(q, tab);
  const sizeChips = ["5 Marla", "7 Marla", "10 Marla", "1 Kanal"];

  return (
    <div ref={box} className="relative rounded-[18px] bg-white/95 p-[12px] shadow-[0_2px_6px_rgb(15_42_82/0.05),0_30px_70px_-24px_rgb(15_42_82/0.35)] backdrop-blur lg:rounded-[20px] lg:p-[18px]">
      <div className="flex flex-wrap items-center gap-[10px]">
        <div className="relative flex w-full rounded-[12px] bg-[#eef3fa] p-[4px] sm:w-[420px]" role="tablist" aria-label="What are you looking for?">
          <span aria-hidden="true" className="btn-primary absolute top-[4px] left-[4px] h-[36px] w-[calc((100%-8px)/4)] rounded-[10px] transition-transform duration-[280ms] ease-[cubic-bezier(0.65,0,0.35,1)] lg:h-[38px]" style={{ transform: `translateX(${TABS.indexOf(tab) * 100}%)` }} />
          {TABS.map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => (setTab(t), setHi(-1))} className={`relative h-[36px] flex-1 rounded-[10px] text-[14px] font-semibold transition-colors lg:h-[38px] ${tab === t ? "text-white" : "text-ink hover:text-brand-600"}`}>
              {t}
            </button>
          ))}
        </div>
        <button onClick={() => setFilters((f) => !f)} aria-expanded={filters} className={`ml-auto flex h-[38px] items-center gap-[7px] rounded-[10px] px-[12px] text-[13.5px] font-semibold transition ${filters ? "bg-brand-50 text-brand-700" : "text-ink/80 hover:bg-page"}`}>
          <SlidersHorizontal className="size-[16px]" /> Filters
        </button>
      </div>

      {/* the one search bar */}
      <div className="relative mt-[10px]">
      <div className={`search-bar flex h-[56px] items-center gap-[6px] rounded-[14px] border bg-white pr-[6px] pl-[14px] transition lg:h-[62px] ${focus ? "border-brand-400 ring-4 ring-brand-400/15" : "border-[#d6e0ec]"} ${listening ? "is-listening" : ""}`}>
        <Search className="size-[20px] shrink-0 text-ink/60" strokeWidth={2.2} />
        <div className="relative min-w-0 flex-1">
          <input
            value={q}
            onChange={(e) => (setQ(e.target.value), setHi(-1), setFocus(true))}
            onFocus={() => setFocus(true)}
            onKeyDown={onKey}
            role="combobox"
            aria-expanded={focus}
            aria-controls="search-suggest"
            aria-autocomplete="list"
            aria-label="Search by size, type and location, e.g. 5 marla house for sale in Lahore"
            className="h-[44px] w-full bg-transparent text-[15px] text-ink outline-none lg:text-[16px]"
          />
          {!q && (
            <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 flex items-center truncate text-[15px] text-muted lg:text-[16px]">
              {listening ? "Listening… say e.g. “10 marla house in Bahria”" : <>Try “{placeholder}<span className="type-caret" />”</>}
            </span>
          )}
        </div>
        {q && (
          <button onClick={() => setQ("")} aria-label="Clear search" className="grid size-[32px] place-items-center rounded-full text-muted hover:bg-page">
            <X className="size-[16px]" />
          </button>
        )}
        <button onClick={voice} aria-label={listening ? "Stop voice search" : "Search by voice"} aria-pressed={listening} title="Search by voice" className={`mic-btn relative grid size-[42px] shrink-0 place-items-center rounded-full transition ${listening ? "bg-[#ef4444] text-white" : "bg-page text-ink hover:bg-brand-50 hover:text-brand-600"}`}>
          {listening ? <Square className="size-[14px] fill-white" /> : <Mic className="size-[19px]" strokeWidth={2} />}
          {listening && <span className="mic-ring" aria-hidden="true" />}
        </button>
        <button onClick={() => go()} className="btn-primary flex h-[44px] shrink-0 items-center gap-[8px] rounded-[11px] px-[14px] text-[15px] font-semibold lg:h-[48px] lg:px-[26px]">
          <Search className="size-[18px]" strokeWidth={2.4} />
          <span className="hidden sm:inline">Search</span>
        </button>
      </div>

      {/* suggestions (anchored under the bar) */}
      {focus && !filters && (
        <div id="search-suggest" role="listbox" className="pop-in absolute inset-x-0 top-[calc(100%+6px)] z-30 rounded-[16px] border border-line bg-white p-[8px] shadow-float">
          <div className="px-[10px] pt-[4px] pb-[6px] text-[11.5px] font-semibold tracking-wide text-muted uppercase">{q ? "Suggestions" : "Popular searches"}</div>
          {list.map((s, i) => (
            <button
              key={s}
              role="option"
              aria-selected={hi === i}
              onMouseEnter={() => setHi(i)}
              onClick={() => (setQ(s), go(s))}
              className={`flex w-full items-center gap-[10px] rounded-[10px] px-[10px] py-[9px] text-left text-[14px] text-ink ${hi === i ? "bg-brand-50" : ""}`}
            >
              {q ? <Search className="size-[15px] text-muted" /> : <TrendingUp className="size-[15px] text-brand-600" />}
              <span className="flex-1"><Highlight text={s} q={q.trim()} /></span>
              <ArrowUpRight className="size-[15px] text-muted" />
            </button>
          ))}
          <div className="mt-[6px] flex flex-wrap items-center gap-[6px] border-t border-line px-[10px] pt-[10px] pb-[4px]">
            <span className="mr-[2px] flex items-center gap-[5px] text-[12px] font-semibold text-muted">
              <Clock3 className="size-[13px]" /> Quick sizes:
            </span>
            {sizeChips.map((c) => {
              const s = `${c} ${p.type?.label ?? "house"} ${p.rent ? "for rent" : "for sale"} in ${p.place?.name ?? "Lahore"}`;
              return (
                <button key={c} onClick={() => (setQ(s), go(s))} className="h-[28px] rounded-full border border-line bg-page px-[11px] text-[12.5px] font-semibold text-ink hover:border-brand-300 hover:text-brand-600">
                  {c}
                </button>
              );
            })}
          </div>
        </div>
      )}

      </div>

      {/* folded filters */}
      <div className={`grid transition-[grid-template-rows] duration-300 ${filters ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="min-h-0 overflow-hidden">
          <div className="grid grid-cols-2 gap-[10px] pt-[12px] lg:grid-cols-4">
            <Dropdown value={city} onChange={setCity} icon={<MapPin className="size-[16px]" />} options={CITIES.slice(0, 8).map((c) => ({ value: c.slug, label: c.name }))} />
            <Dropdown value={type} onChange={setType} icon={<Building2 className="size-[16px]" />} options={[{ value: "house", label: "Houses" }, { value: "plot", label: "Plots" }, { value: "flat", label: "Flats" }, { value: "shop", label: "Shops" }, { value: "office", label: "Offices" }, { value: "farmhouse", label: "Farmhouses" }]} />
            <Dropdown value={budget} onChange={setBudget} icon={<Layers className="size-[16px]" />} options={[{ value: "any", label: "Any budget" }, { value: "1", label: "Under 1 Crore" }, { value: "2", label: "1 – 2 Crore" }, { value: "5", label: "2 – 5 Crore" }, { value: "9", label: "5 Crore +" }]} />
            <Dropdown value={area} onChange={setArea} icon={<Maximize2 className="size-[15px]" />} options={[{ value: "any", label: "Any size" }, { value: "5", label: "5 Marla" }, { value: "7", label: "7 Marla" }, { value: "10", label: "10 Marla" }, { value: "20", label: "1 Kanal" }]} />
          </div>
        </div>
      </div>

      <div className="mt-[10px] flex flex-wrap items-center gap-[8px] text-[13px]">
        {["DHA Lahore", "Bahria Town Phase 8", "Gulberg Islamabad", "Clifton Karachi"].map((c) => (
          <button key={c} onClick={() => go(`house ${tab === "Rent" ? "for rent" : "for sale"} in ${c}`)} className="h-[30px] shrink-0 rounded-full border border-[#dbe3ee] bg-[#f6f8fb] px-[12px] text-[13px] font-medium text-ink/85 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-600">
            {c}
          </button>
        ))}
        <span className="ml-auto hidden text-[13px] text-muted xl:inline">12,400+ verified listings · 850 agencies · avg. reply 18 min</span>
      </div>

      {voiceNote && (
        <p role="status" className="pop-in absolute inset-x-[12px] -bottom-[46px] rounded-[12px] bg-ink px-[14px] py-[9px] text-[13px] text-white shadow-float lg:inset-x-[18px]">
          {voiceNote}
        </p>
      )}
    </div>
  );
}

function Highlight({ text, q }: { text: string; q: string }) {
  const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <b>{text.slice(i, i + q.length)}</b>
      {text.slice(i + q.length)}
    </>
  );
}
