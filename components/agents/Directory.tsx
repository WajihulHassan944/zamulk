"use client";

import { Suspense, useState } from "react";
import { ArrowDownUp, Building, KeyRound, Languages, MapPin, Search } from "lucide-react";
import { AREAS, LANGS, NEEDS, agencies, agencyCovers, brokers, teamOf, type Agency, type Broker } from "@/lib/agents";
import { SEARCH_CITIES } from "@/lib/search";
import { useUrlFilters } from "@/lib/useUrlFilters";
import { Dropdown } from "../ui/Dropdown";
import { Tabs } from "../ui/Tabs";
import { AgencyCard, AgentCard } from "./parts";

const NONE = { view: "agents", city: "", area: "", need: "", lang: "", status: "", sort: "reply" };
type F = typeof NONE;
const HELPS: Record<string, string> = { buy: "Buying", sell: "Selling", rent: "Renting", overseas: "Overseas buyers" };

const cityOf = (area: string) => AREAS.find((a) => a.id === area)?.city;
const inCity = (x: Broker | Agency, city: string) => !city || x.areas.some((a) => cityOf(a) === city);

const agentFits = (b: Broker, f: F, name: string) =>
  inCity(b, f.city) && (!f.area || b.areas.includes(f.area)) && (!f.need || (b.needs as string[]).includes(f.need)) && (!f.lang || b.langs.includes(f.lang)) && (!f.status || b.verified === (f.status === "verified")) && `${b.name} ${b.agency}`.toLowerCase().includes(name);
/** An agency speaks a language or helps with something when someone in its team does. */
const agencyFits = (a: Agency, f: F, name: string) =>
  inCity(a, f.city) && (!f.area || agencyCovers(a, f.area)) && (!f.need || teamOf(a).some((b) => (b.needs as string[]).includes(f.need))) && (!f.lang || teamOf(a).some((b) => b.langs.includes(f.lang))) && (!f.status || a.verified === (f.status === "verified")) && a.name.toLowerCase().includes(name);

/** Every agent and agency, with one switch between them. */
export function Directory() {
  return (
    <Suspense fallback={<List f={NONE} set={() => {}} />}>
      <FromUrl />
    </Suspense>
  );
}
function FromUrl() {
  const [f, set] = useUrlFilters(NONE);
  return <List f={f} set={set} />;
}

function List({ f, set }: { f: F; set: (next: Partial<F>) => void }) {
  const [text, setText] = useState("");
  const name = text.trim().toLowerCase();
  const people = f.view !== "agencies";

  const count = (over: Partial<F>) => {
    const g = { ...f, ...over };
    return people ? brokers.filter((b) => agentFits(b, g, name)).length : agencies.filter((a) => agencyFits(a, g, name)).length;
  };
  const by = <T extends Broker | Agency>(most: (x: T) => number) => (a: T, b: T) =>
    Number(b.verified) - Number(a.verified) || (f.sort === "most" ? most(b) - most(a) : f.sort === "rated" ? b.rating - a.rating || b.reviews - a.reviews : a.replyMins - b.replyMins);
  const agentsHere = brokers.filter((b) => agentFits(b, f, name)).sort(by<Broker>((b) => b.deals));
  const firmsHere = agencies.filter((a) => agencyFits(a, f, name)).sort(by<Agency>((a) => a.listings));
  const n = people ? agentsHere.length : firmsHere.length;

  /** Only choices that lead somewhere, each with how many it would show. */
  const options = (any: string, key: keyof F, all: { value: string; label: string }[], reset: Partial<F> = {}) => [
    { value: "", label: any },
    ...all.map((o) => ({ ...o, n: count({ ...reset, [key]: o.value }) })).filter((o) => o.n || o.value === f[key]).map((o) => ({ value: o.value, label: o.label, hint: String(o.n) })),
  ];
  const cities = options("All cities", "city", SEARCH_CITIES.map((c) => ({ value: c.slug, label: c.name })), { area: "" });
  const areas = options("All areas", "area", AREAS.filter((a) => !f.city || a.city === f.city).map((a) => ({ value: a.id, label: a.label })));
  const needs = options("Help with", "need", NEEDS.map((x) => ({ value: x.id, label: HELPS[x.id] ?? x.label })));
  const langs = options("Language", "lang", LANGS.map((l) => ({ value: l, label: l })));
  const icon = "size-[16px]";

  return (
    <>
      <div className="mt-[18px] flex flex-col gap-[8px] sm:flex-row lg:mt-[24px] lg:gap-[10px]">
        <div className="flex h-[44px] rounded-[11px] border border-[#d9e1ec] bg-white p-[3px] sm:w-[220px]" role="group" aria-label="Show agents or agencies">
          {([["agents", "Agents"], ["agencies", "Agencies"]] as const).map(([v, l]) => (
            <button key={v} type="button" aria-pressed={f.view === v} onClick={() => set({ view: v })} className={`flex-1 rounded-[8px] px-[14px] text-[13.5px] font-medium transition-colors ${f.view === v ? "bg-brand-600 text-white" : "text-ink hover:bg-page"}`}>
              {l}
            </button>
          ))}
        </div>
        <label className="flex h-[44px] items-center sm:flex-1 gap-[9px] rounded-[11px] border border-[#d9e1ec] px-[14px] transition focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-400/15 hover:border-brand-400">
          <Search className="size-[16px] shrink-0 text-muted" />
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder={people ? "Search by name or agency" : "Search by name"} aria-label="Search by name" className="w-full min-w-0 bg-transparent text-[16px] text-ink outline-none sm:text-[14px]" />
        </label>
      </div>
      <div className="mt-[8px] grid grid-cols-2 gap-[8px] lg:mt-[10px] lg:grid-cols-4 lg:gap-[10px]">
        <Dropdown label="City" value={f.city} options={cities} onChange={(city) => set({ city, area: "" })} icon={<MapPin className={icon} strokeWidth={1.8} />} />
        <Dropdown label="Area" value={f.area} options={areas} onChange={(area) => set({ area, ...(area ? { city: cityOf(area)! } : {}) })} icon={<Building className={icon} strokeWidth={1.8} />} align="right" />
        <Dropdown label="Help with" value={f.need} options={needs} onChange={(need) => set({ need })} icon={<KeyRound className={icon} strokeWidth={1.8} />} />
        <Dropdown label="Language" value={f.lang} options={langs} onChange={(lang) => set({ lang })} icon={<Languages className={icon} strokeWidth={1.8} />} align="right" />
      </div>

      <div className="mt-[16px] flex flex-wrap items-center justify-between gap-x-[16px] gap-y-[10px]">
        <Tabs
          label="Verified or not"
          value={f.status}
          onChange={(status) => set({ status })}
          options={[
            { value: "", label: "All", n: count({ status: "" }) },
            { value: "verified", label: "Verified", n: count({ status: "verified" }) },
            { value: "unverified", label: "Not verified", n: count({ status: "unverified" }) },
          ]}
        />
        <Dropdown
          label="Sort"
          prefix="Sort:"
          align="right"
          className="w-[218px] max-sm:w-full"
          value={f.sort}
          options={[
            { value: "reply", label: "Fastest reply" },
            { value: "most", label: people ? "Most deals" : "Most listings" },
            { value: "rated", label: "Best rated" },
          ]}
          onChange={(sort) => set({ sort })}
          icon={<ArrowDownUp className={icon} strokeWidth={1.8} />}
        />
      </div>

      {n ? (
        <div className="mt-[16px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 lg:grid-cols-3 lg:gap-[16px]">
          {people ? agentsHere.map((b, i) => <AgentCard key={b.id} b={b} i={i} />) : firmsHere.map((a, i) => <AgencyCard key={a.name} a={a} i={i} area={f.area} city={f.city} />)}
        </div>
      ) : (
        <div className="mt-[16px] rounded-[16px] border border-line px-[20px] py-[36px] text-center text-[14px] text-muted">
          Nobody matches yet.{" "}
          <button type="button" onClick={() => (set({ ...NONE, view: f.view }), setText(""))} className="font-medium text-brand-600 hover:underline">
            Show everyone
          </button>
        </div>
      )}
    </>
  );
}
