"use client";

import { useState } from "react";
import { ArrowDownUp, MapPin, Search } from "lucide-react";
import { AREAS, LANGS, agencies, agencyCovers, brokers } from "@/lib/agents";
import { Dropdown } from "../ui/Dropdown";
import { AgencyCard, AgentCard } from "./parts";

const ANY = "any";
const AREA = [{ value: ANY, label: "All areas" }, ...AREAS.map((a) => ({ value: a.id as string, label: a.label as string }))];
const LANG = [{ value: ANY, label: "Any language" }, ...LANGS.map((l) => ({ value: l as string, label: l as string }))];
type Sort = "reply" | "most" | "rated";
type View = "agents" | "agencies";

/** Every agent and agency, with one switch between them. */
export function Directory() {
  const [view, setView] = useState<View>("agents");
  const [area, setArea] = useState(ANY);
  const [lang, setLang] = useState(ANY);
  const [name, setName] = useState("");
  const [sort, setSort] = useState<Sort>("reply");
  const by = <T extends { replyMins: number; rating: number; reviews: number }>(most: (x: T) => number) => (a: T, b: T) =>
    sort === "reply" ? a.replyMins - b.replyMins : sort === "most" ? most(b) - most(a) : b.rating - a.rating || b.reviews - a.reviews;

  const find = name.trim().toLowerCase();
  const people = brokers.filter((b) => (area === ANY || b.areas.includes(area)) && (lang === ANY || b.langs.includes(lang)) && `${b.name} ${b.agency}`.toLowerCase().includes(find)).sort(by((b) => b.deals));
  const firms = agencies.filter((a) => (area === ANY || agencyCovers(a, area)) && a.name.toLowerCase().includes(find)).sort(by((a) => a.listings));
  const count = view === "agents" ? people.length : firms.length;
  const icon = "size-[16px] text-brand-600";

  return (
    <>
      <div className="mt-[18px] grid grid-cols-2 gap-[8px] lg:mt-[24px] lg:grid-cols-[minmax(0,1fr)_220px_170px_190px_auto] lg:gap-[10px]">
        <label className="flex h-[44px] items-center gap-[9px] rounded-[11px] border border-line px-[14px] focus-within:border-brand-500 max-lg:col-span-2">
          <Search className="size-[16px] shrink-0 text-muted" />
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Search by name" aria-label="Search by name" className="w-full min-w-0 bg-transparent text-[14px] text-ink outline-none" />
        </label>
        <Dropdown label="Area" value={area} options={AREA} onChange={setArea} icon={<MapPin className={icon} strokeWidth={1.8} />} />
        <Dropdown label="Language" value={lang} options={LANG} onChange={setLang} align="right" />
        <Dropdown
          label="Sort"
          value={sort}
          options={[
            { value: "reply", label: "Fastest reply" },
            { value: "most", label: view === "agents" ? "Most deals" : "Most listings" },
            { value: "rated", label: "Best rated" },
          ]}
          onChange={setSort}
          icon={<ArrowDownUp className={icon} strokeWidth={1.8} />}
        />
        <div className="flex rounded-[11px] border border-line bg-white p-[3px]" role="group" aria-label="Show agents or agencies">
          {(["agents", "agencies"] as const).map((v) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={`flex-1 rounded-[8px] px-[14px] text-[13.5px] font-medium capitalize transition-colors ${view === v ? "bg-brand-600 text-white" : "text-ink hover:bg-page"}`}>
              {v}
            </button>
          ))}
        </div>
      </div>
      {count ? (
        <div key={view} className="pop-in mt-[16px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 lg:grid-cols-3 lg:gap-[16px]">
          {view === "agents" ? people.map((b, i) => <AgentCard key={b.id} b={b} i={i} />) : firms.map((a, i) => <AgencyCard key={a.name} a={a} i={i} area={area} />)}
        </div>
      ) : (
        <div className="mt-[16px] rounded-[16px] border border-line px-[20px] py-[36px] text-center text-[14px] text-muted">
          Nobody matches yet.{" "}
          <button type="button" onClick={() => (setArea(ANY), setLang(ANY), setName(""))} className="font-medium text-brand-600 hover:underline">
            Show everyone
          </button>
        </div>
      )}
    </>
  );
}
