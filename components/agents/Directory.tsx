"use client";

import { useState } from "react";
import { ArrowDownUp, MapPin } from "lucide-react";
import { SectionHead } from "@/components/site/kit";
import { AREAS, agencies, agencyCovers, brokers } from "@/lib/agents";
import { Dropdown } from "../ui/Dropdown";
import { AgencyCard, AgentCard } from "./parts";

const ANY = "any";
const AREA = [{ value: ANY, label: "All areas" }, ...AREAS.map((a) => ({ value: a.id as string, label: a.label as string }))];
type Sort = "reply" | "most" | "rated";
type View = "agents" | "agencies";

/** Every agent and agency, with one switch between them. */
export function Directory() {
  const [view, setView] = useState<View>("agents");
  const [area, setArea] = useState(ANY);
  const [sort, setSort] = useState<Sort>("reply");
  const by = <T extends { replyMins: number; rating: number; reviews: number }>(most: (x: T) => number) => (a: T, b: T) =>
    sort === "reply" ? a.replyMins - b.replyMins : sort === "most" ? most(b) - most(a) : b.rating - a.rating || b.reviews - a.reviews;

  const people = brokers.filter((b) => area === ANY || b.areas.includes(area)).sort(by((b) => b.deals));
  const firms = agencies.filter((a) => area === ANY || agencyCovers(a, area)).sort(by((a) => a.listings));
  const count = view === "agents" ? people.length : firms.length;
  const icon = "size-[16px] text-brand-600";

  return (
    <>
      <SectionHead
        id="everyone"
        title="Everyone on Zamulk"
        action={
          <div className="flex w-full rounded-[11px] border border-line bg-white p-[3px] sm:w-auto" role="group" aria-label="Show agents or agencies">
            {(["agents", "agencies"] as const).map((v) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={`h-[36px] flex-1 rounded-[8px] px-[22px] text-[13.5px] font-medium capitalize transition-colors ${view === v ? "bg-brand-600 text-white" : "text-ink hover:text-brand-600"}`}>
                {v}
              </button>
            ))}
          </div>
        }
      />
      <div className="mt-[16px] grid grid-cols-2 gap-[10px] sm:flex">
        <Dropdown label="Area" value={area} options={AREA} onChange={setArea} icon={<MapPin className={icon} strokeWidth={1.8} />} className="sm:w-[220px]" />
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
          align="right"
          className="sm:w-[200px]"
        />
      </div>
      {count ? (
        <div key={view} className="pop-in mt-[16px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 lg:grid-cols-3 lg:gap-[16px]">
          {view === "agents" ? people.map((b, i) => <AgentCard key={b.id} b={b} i={i} />) : firms.map((a, i) => <AgencyCard key={a.name} a={a} i={i} area={area} />)}
        </div>
      ) : (
        <div className="mt-[16px] rounded-[16px] border border-line px-[20px] py-[36px] text-center text-[14px] text-muted">
          Nobody covers this area yet.{" "}
          <button type="button" onClick={() => setArea(ANY)} className="font-medium text-brand-600 hover:underline">
            Show all areas
          </button>
        </div>
      )}
    </>
  );
}
