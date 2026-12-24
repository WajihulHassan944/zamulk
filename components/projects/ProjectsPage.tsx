"use client";

import { useState } from "react";
import Link from "next/link";
import { Building2, MapPin, Wallet } from "lucide-react";
import { SectionHead, Wrap } from "@/components/site/kit";
import { planOf, projects } from "@/lib/projects";
import { MotionRoot } from "../Motion";
import { Dropdown } from "../ui/Dropdown";
import { ProjectCard } from "./ProjectCard";
import { ProjectChecks } from "./ProjectChecks";
import { ProjectsClosing } from "./ProjectsClosing";
import { Walkthrough3D } from "./Walkthrough3D";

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

export function ProjectsPage() {
  const [f, setF] = useState(NONE);
  const [sort, setSort] = useState<(typeof SORT)[number]["value"]>("pick");

  const list = projects.filter((p) => (f.city === ANY || p.city === f.city) && (f.developer === ANY || p.developer === f.developer) && (f.budget === ANY || p.from <= +f.budget * CR));
  if (sort === "monthly") list.sort((a, b) => planOf(a).monthly - planOf(b).monthly);
  if (sort === "keys") list.sort((a, b) => a.keys.year - b.keys.year);
  const icon = "size-[16px]";

  return (
    <main className="pb-[44px] lg:pb-[64px]">
      <Wrap className="pt-[24px] lg:pt-[40px]">
        <h1 className="font-display text-[28px] leading-tight font-bold text-ink lg:text-[40px]">New projects, checked before you pay</h1>
        <div className="mt-[18px] grid grid-cols-2 gap-[8px] lg:mt-[24px] lg:grid-cols-4 lg:gap-[10px]">
          <Dropdown label="City" value={f.city} options={CITY} onChange={(city) => setF({ ...f, city })} icon={<MapPin className={icon} />} />
          <Dropdown label="Developer" value={f.developer} options={DEVELOPER} onChange={(developer) => setF({ ...f, developer })} icon={<Building2 className={icon} />} />
          <Dropdown label="Budget" value={f.budget} options={BUDGET} onChange={(budget) => setF({ ...f, budget })} icon={<Wallet className={icon} />} />
          <Dropdown label="Sort" value={sort} options={SORT} onChange={setSort} align="right" />
        </div>
        {list.length ? (
          <div className="mt-[16px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 lg:grid-cols-3 lg:gap-[18px]">
            {list.map((p, i) => (
              <ProjectCard key={p.id} p={p} i={i % 3} />
            ))}
          </div>
        ) : (
          <div className="mt-[16px] rounded-[16px] border border-line px-[20px] py-[36px] text-center text-[14px] text-muted">
            No project matches that search yet.{" "}
            <button type="button" onClick={() => setF(NONE)} className="font-medium text-brand-600 hover:underline">
              Show every project
            </button>
          </div>
        )}
        <p className="mt-[14px] text-[12.5px] text-muted">*Estimates until the developer confirms them. Monthly payments are equal instalments after the down payment.</p>
      </Wrap>

      <Wrap className="sec-gap">
        <SectionHead title="What we check" />
        <div className="mt-[16px]">
          <ProjectChecks />
        </div>
      </Wrap>

      <Wrap className="sec-gap">
        <div className="flex flex-col items-start justify-between gap-[16px] rounded-[18px] bg-[#EAF4FF] p-[20px] sm:flex-row sm:items-center lg:px-[32px] lg:py-[28px]">
          <div>
            <h2 className="font-display text-[21px] font-bold text-ink lg:text-[25px]">What can you pay?</h2>
            <p className="mt-[4px] text-[14.5px] text-ink/75">Set your down payment and monthly instalment, and see which projects fit.</p>
          </div>
          <Link href="/projects/plan-your-investment" className="btn-primary grid h-[46px] shrink-0 place-items-center rounded-[11px] px-[22px] text-[14.5px] font-semibold">
            Plan my investment
          </Link>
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
