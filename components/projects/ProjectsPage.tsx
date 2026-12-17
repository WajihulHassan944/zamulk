"use client";

import { useState } from "react";
import { Building2, MapPin, Search, Wallet } from "lucide-react";
import { SectionHead, Wrap } from "@/components/site/kit";
import { planOf, projects, type Project } from "@/lib/projects";
import { MotionRoot } from "../Motion";
import { Dropdown } from "../ui/Dropdown";
import { KeysTimeline } from "./KeysTimeline";
import { ProjectCard } from "./ProjectCard";
import { ProjectsClosing } from "./ProjectsClosing";
import { Walkthrough3D } from "./Walkthrough3D";
import { WhatCanYouPay } from "./WhatCanYouPay";

const CR = 10_000_000;
const ANY = "any";
const opt = (v: string) => ({ value: v, label: v });
const CITY = [{ value: ANY, label: "Any city" }, ...[...new Set(projects.map((p) => p.city))].map(opt)];
const DEVELOPER = [{ value: ANY, label: "Any developer" }, ...[...new Set(projects.map((p) => p.developer))].map(opt)];
const BUDGET = [
  { value: ANY, label: "Any budget" },
  { value: "1", label: "Up to 1 Crore" },
  { value: "1.5", label: "Up to 1.5 Crore" },
  { value: "2.5", label: "Up to 2.5 Crore" },
  { value: "4", label: "Up to 4 Crore" },
];
const SORT = [
  { value: "pick", label: "Our order" },
  { value: "monthly", label: "Lowest monthly payment" },
  { value: "keys", label: "Soonest keys" },
] as const;

const NONE = { city: ANY, developer: ANY, budget: ANY };
/** One full row on a desktop; the rest open on request. */
const FIRST = 4;

export function ProjectsPage() {
  const [f, setF] = useState(NONE);
  const [sort, setSort] = useState<(typeof SORT)[number]["value"]>("pick");
  const [all, setAll] = useState(false);

  const matches = (p: Project) => (f.city === ANY || p.city === f.city) && (f.developer === ANY || p.developer === f.developer) && (f.budget === ANY || p.from <= +f.budget * CR);
  const filtered = Object.values(f).some((v) => v !== ANY);
  const list = projects.filter(matches);
  if (sort === "monthly") list.sort((a, b) => planOf(a).monthly - planOf(b).monthly);
  if (sort === "keys") list.sort((a, b) => a.keys.year - b.keys.year);
  const shown = all ? list : list.slice(0, FIRST);

  const field = "flex h-[46px] w-full items-center gap-[10px] rounded-[10px] px-[14px] text-left text-[14px] text-ink transition-colors hover:bg-[#f5f9ff]";
  const icon = "size-[18px] text-brand-600";

  return (
    <main className="pb-[44px] lg:pb-[64px]">
      <Wrap className="pt-[34px] lg:pt-[52px]">
        <h1 className="font-display text-center text-[32px] leading-[1.1] font-extrabold text-ink sm:text-[40px] xl:text-[46px]">
          <span className="mask-line">
            <span>New projects, checked before you pay</span>
          </span>
        </h1>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            document.getElementById("explore")?.scrollIntoView({ behavior: "smooth" });
          }}
          className="hero-rise relative z-20 mx-auto mt-[22px] grid max-w-[920px] grid-cols-1 gap-[4px] rounded-[16px] border border-line bg-white p-[7px] shadow-soft sm:grid-cols-[1fr_1.25fr_1.1fr_auto] sm:items-center lg:mt-[28px]"
          style={{ animationDelay: "0.15s" }}
        >
          <Dropdown label="City" value={f.city} options={CITY} onChange={(city) => setF({ ...f, city })} icon={<MapPin className={icon} strokeWidth={1.7} />} buttonClass={field} />
          <Dropdown label="Developer" value={f.developer} options={DEVELOPER} onChange={(developer) => setF({ ...f, developer })} icon={<Building2 className={icon} strokeWidth={1.7} />} buttonClass={field} className="border-line sm:border-l sm:pl-[4px]" />
          <Dropdown label="Budget" value={f.budget} options={BUDGET} onChange={(budget) => setF({ ...f, budget })} icon={<Wallet className={icon} strokeWidth={1.7} />} buttonClass={field} className="border-line sm:border-l sm:pl-[4px]" />
          <button type="submit" className="btn-primary flex h-[46px] items-center justify-center gap-[8px] rounded-[11px] px-[24px] text-[14px] font-medium sm:ml-[4px]">
            <Search className="size-[16px]" /> Search
          </button>
        </form>
        <div className="hero-rise mt-[30px] lg:mt-[42px]" style={{ animationDelay: "0.25s" }}>
          <KeysTimeline matches={matches} search={Object.values(f).join()} filtered={filtered} onClear={() => setF(NONE)} />
        </div>
      </Wrap>

      <Wrap className="sec-gap">
        <SectionHead
          id="explore"
          title="Explore projects"
          action={<Dropdown label="Sort" value={sort} options={SORT} onChange={setSort} align="right" className="w-[220px]" />}
        />
        {list.length ? (
          <div className="mt-[18px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 lg:grid-cols-4 lg:gap-[16px]">
            {shown.map((p, i) => (
              <ProjectCard key={p.id} p={p} i={i % FIRST} />
            ))}
          </div>
        ) : (
          <div className="mt-[18px] rounded-[16px] border border-line px-[20px] py-[36px] text-center text-[14px] text-muted">
            No project matches that search yet.{" "}
            <button type="button" onClick={() => setF(NONE)} className="font-medium text-brand-600 hover:underline">
              Show every project
            </button>
          </div>
        )}
        <div className="mt-[14px] flex flex-wrap items-center justify-between gap-x-[20px] gap-y-[10px]">
          <p className="text-[12.5px] text-muted">*Dates are estimates until the developer confirms them. Monthly payments assume equal instalments after the down payment.</p>
          {list.length > FIRST && (
            <button type="button" onClick={() => setAll(!all)} className="text-[13.5px] font-medium text-brand-600 hover:underline">
              {all ? "Show fewer" : `Show all ${list.length} projects`}
            </button>
          )}
        </div>
      </Wrap>

      <Wrap className="sec-gap">
        <SectionHead title="What can you pay?" sub="Set what you have today and what you can manage each month." />
        <div className="mt-[18px]">
          <WhatCanYouPay />
        </div>
      </Wrap>

      <Wrap className="sec-gap">
        <Walkthrough3D />
      </Wrap>

      <Wrap className="sec-gap">
        <ProjectsClosing />
      </Wrap>
      <MotionRoot />
    </main>
  );
}
