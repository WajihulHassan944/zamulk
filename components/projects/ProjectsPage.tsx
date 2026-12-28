"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { BedDouble, Building2, CalendarClock, HardHat, House, MapPin, Navigation, SlidersHorizontal, Wallet } from "lucide-react";
import { SectionHead, Wrap } from "@/components/site/kit";
import { PROJECT_TYPES, planOf, projects, type Project } from "@/lib/projects";
import { useUrlFilters } from "@/lib/useUrlFilters";
import { MotionRoot } from "../Motion";
import { Dropdown } from "../ui/Dropdown";
import { Tabs } from "../ui/Tabs";
import { ProjectCard } from "./ProjectCard";
import { ProjectChecks } from "./ProjectChecks";
import { ProjectsClosing } from "./ProjectsClosing";
import { Walkthrough3D } from "./Walkthrough3D";

const NONE = { city: "", place: "", type: "", stage: "", developer: "", price: "", monthly: "", beds: "", status: "", sort: "" };
type F = typeof NONE;

const LAKH = 100_000;
const PRICES = [50, 100, 150, 250, 400].map((l) => ({ value: String(l), label: l < 100 ? `Up to ${l} Lakh` : `Up to ${l / 100} Crore` }));
const MONTHLY = [2, 3, 5, 10].map((l) => ({ value: String(l), label: `Up to ${l} Lakh a month` }));
const BEDS = ["1", "2", "3", "4", "5"].map((n) => ({ value: n, label: n === "5" ? "5 beds or more" : `${n} bed` }));
const STAGES = ["Launching", "Under construction", "Ready to move"];
const SORT = [
  { value: "", label: "Our order" },
  { value: "price", label: "Lowest price" },
  { value: "monthly", label: "Lowest monthly payment" },
  { value: "keys", label: "Soonest keys" },
];
const placeOf = (p: Project) => p.location.replace(/,[^,]*$/, "");
const all = (list: string[]) => [...new Set(list)].sort().map((v) => ({ value: v, label: v }));

/** Every filter looks at the same plan where it can: a 2 bed under 1.5 crore must be one unit, not two. */
function fits(p: Project, f: F) {
  if (f.city && p.city !== f.city) return false;
  if (f.place && placeOf(p) !== f.place) return false;
  if (f.type && !(p.types as string[]).includes(f.type)) return false;
  if (f.stage && p.status !== f.stage) return false;
  if (f.developer && p.developer !== f.developer) return false;
  if (f.status && p.approved !== (f.status === "approved")) return false;
  if (f.beds && !p.beds.some((b) => (f.beds === "5" ? b >= 5 : b === +f.beds))) return false;
  const word = { Plots: "plot", Apartments: "apartment|Penthouse", Villas: "villa", Shops: "shop" }[f.type];
  const units = p.plans.filter((x) => (!word || new RegExp(word, "i").test(x.unit)) && (!f.beds || !/\d bed/.test(x.unit) || x.unit.startsWith(f.beds)));
  return (units.length ? units : p.plans).some((x) => (!f.price || x.price <= +f.price * LAKH) && (!f.monthly || planOf(p, x.price).monthly <= +f.monthly * LAKH));
}

function FromUrl() {
  const [f, set] = useUrlFilters(NONE);
  return <List f={f} set={set} />;
}

function List({ f, set }: { f: F; set: (next: Partial<F>) => void }) {
  const [more, setMore] = useState(false);
  const count = (over: Partial<F>) => projects.filter((p) => fits(p, { ...f, ...over })).length;
  const list = projects.filter((p) => fits(p, f));
  if (f.sort === "price") list.sort((a, b) => a.from - b.from);
  if (f.sort === "monthly") list.sort((a, b) => planOf(a).monthly - planOf(b).monthly);
  if (f.sort === "keys") list.sort((a, b) => a.keys.year - b.keys.year);

  /** A choice only shows when it leads to a project, so nobody picks a developer with nothing in their city. */
  const options = (any: string, key: keyof F, from: { value: string; label: string }[], reset: Partial<F> = {}) => [
    { value: "", label: any },
    ...from.map((o) => ({ ...o, n: count({ ...reset, [key]: o.value }) })).filter((o) => o.n || o.value === f[key]).map((o) => ({ value: o.value, label: o.label, hint: String(o.n) })),
  ];
  const icon = "size-[16px]";
  const extra = [f.stage, f.developer, f.monthly, f.beds].filter(Boolean).length;
  const any = Object.entries(f).some(([k, v]) => k !== "sort" && v);
  const late = more || extra ? "" : "max-lg:hidden";

  return (
    <>
      <div className="mt-[18px] grid grid-cols-2 gap-[8px] lg:mt-[24px] lg:grid-cols-4 lg:gap-[10px]">
        <Dropdown label="City" value={f.city} options={options("All cities", "city", all(projects.map((p) => p.city)), { place: "" })} onChange={(city) => set({ city, place: "" })} icon={<MapPin className={icon} strokeWidth={1.8} />} />
        <Dropdown label="Location" value={f.place} options={options("Any location", "place", all(projects.map(placeOf)))} onChange={(place) => set({ place })} icon={<Navigation className={icon} strokeWidth={1.8} />} align="right" />
        <Dropdown label="Type" value={f.type} options={options("Any type", "type", PROJECT_TYPES.map((v) => ({ value: v, label: v })))} onChange={(type) => set({ type, ...(type === "Plots" || type === "Shops" ? { beds: "" } : {}) })} icon={<House className={icon} strokeWidth={1.8} />} />
        <Dropdown label="Price" value={f.price} options={options("Any price", "price", PRICES)} onChange={(price) => set({ price })} icon={<Wallet className={icon} strokeWidth={1.8} />} align="right" />
        <Dropdown className={late} label="Monthly instalment" value={f.monthly} options={options("Instalment", "monthly", MONTHLY)} onChange={(monthly) => set({ monthly })} icon={<CalendarClock className={icon} strokeWidth={1.8} />} />
        <Dropdown className={late} label="Bedrooms" value={f.beds} options={options("Bedrooms", "beds", BEDS)} onChange={(beds) => set({ beds })} icon={<BedDouble className={icon} strokeWidth={1.8} />} align="right" />
        <Dropdown className={late} label="Stage" value={f.stage} options={options("Stage", "stage", STAGES.map((v) => ({ value: v, label: v })))} onChange={(stage) => set({ stage })} icon={<HardHat className={icon} strokeWidth={1.8} />} />
        <Dropdown className={late} label="Developer" value={f.developer} options={options("Developer", "developer", all(projects.map((p) => p.developer)))} onChange={(developer) => set({ developer })} icon={<Building2 className={icon} strokeWidth={1.8} />} align="right" />
      </div>
      {!more && !extra && (
        <button type="button" onClick={() => setMore(true)} className="mt-[10px] flex h-[36px] items-center gap-[7px] text-[14px] font-medium text-brand-600 lg:hidden">
          <SlidersHorizontal className="size-[16px]" /> More filters
        </button>
      )}

      <div className="mt-[14px] flex flex-wrap items-center justify-between gap-x-[16px] gap-y-[10px] lg:mt-[16px]">
        <Tabs
          label="Approved or not"
          value={f.status}
          onChange={(status) => set({ status })}
          options={[
            { value: "", label: "All", n: count({ status: "" }) },
            { value: "approved", label: "Approved", n: count({ status: "approved" }) },
            { value: "pending", label: "Not approved yet", n: count({ status: "pending" }) },
          ]}
        />
        <div className="flex items-center gap-[14px] max-sm:w-full">
          {any && (
            <button type="button" onClick={() => set({ ...NONE, sort: f.sort })} className="text-[14px] font-medium whitespace-nowrap text-brand-600 hover:underline">
              Clear all
            </button>
          )}
          <Dropdown label="Sort" prefix="Sort:" value={f.sort} options={SORT} onChange={(sort) => set({ sort })} align="right" className="w-[250px] max-sm:flex-1" />
        </div>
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
          <button type="button" onClick={() => set(NONE)} className="font-medium text-brand-600 hover:underline">
            Show every project
          </button>
        </div>
      )}
    </>
  );
}

export function ProjectsPage() {
  return (
    <main className="pb-[44px] lg:pb-[64px]">
      <Wrap className="pt-[24px] lg:pt-[40px]">
        <h1 className="font-display text-[28px] leading-tight font-bold text-ink lg:text-[40px]">New projects, checked before you pay</h1>
        <Suspense fallback={<List f={NONE} set={() => {}} />}>
          <FromUrl />
        </Suspense>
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
