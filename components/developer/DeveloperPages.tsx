"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { Building2, CalendarClock, Grid3x3, MessageCircle, Plus } from "lucide-react";
import { Card, Greeting, Initials, Kpi, MoreLink, Nothing, PERIODS, PageTitle, Pills, SampleNote, Split, Stats, Status, TrendChart, series, total, type Period } from "../dash/kit";
import { Dropdown } from "../ui/Dropdown";
import { Choice, Field, Labelled } from "../ui/Field";
import { Sheet } from "../ui/Sheet";
import { TownSelect } from "../ui/TownSelect";
import { ChangeNote } from "../ui/ChangeNote";
import { InBrowser } from "../ui/InBrowser";
import { PapersPicker } from "../ui/Papers";
import { Questions, showFirst, without } from "../ui/Questions";
import { BUILDER_PAPERS, account, useAccount, type Paper } from "@/lib/account";
import { COMPANY, SAMPLE_BUILDER, answersOf, problems, tidy, type Values } from "@/lib/profile";
import { lastOf, liveOf, propose, useChanges } from "@/lib/changes";
import { SAMPLE_COMPANY, UNIT_STATES, developer, planFor, useDeveloper, type DevProject, type Unit, type UnitState } from "@/lib/developer";
import { pkr } from "@/lib/projects";
import { townName } from "@/lib/towns";

const count = (units: Unit[], s: UnitState) => units.filter((u) => u.state === s).length;
const small = "h-[38px] rounded-full bg-white px-[15px] text-[13.5px] text-ink ring-1 ring-line transition hover:ring-brand-400";
const line = "border-t border-line py-[13px] first:border-0 first:pt-0 last:pb-0";

/** Buyers paying each month, with the next date and whether it is late. */
const DAYS = [3, 5, 8, 10, 12, 15, 20, 25];
function dueList(units: Unit[], projects: DevProject[]) {
  return units
    .filter((u) => u.state === "Sold")
    .flatMap((u, i) => {
      const p = projects.find((x) => x.id === u.project);
      if (!p) return [];
      return [{ u, p, day: DAYS[i % DAYS.length], amount: planFor(p, u.price).monthly, of: planFor(p, u.price).months, state: i % 6 === 1 ? "Overdue" : i % 3 === 0 ? "Paid" : "Due" }];
    })
    .sort((a, b) => a.day - b.day);
}

export function DevOverview() {
  const { user } = useAccount();
  const { projects, units, leads } = useDeveloper();
  const [period, setPeriod] = useState<Period>("Month");
  const s = series(period, 14, 6);
  const due = dueList(units, projects).filter((d) => d.state !== "Paid");
  return (
    <div className="space-y-[16px] lg:space-y-[20px]">
      <Greeting name={user?.role === "developer" ? user.name : SAMPLE_COMPANY.person} line={`${leads.filter((l) => l.state === "New").length} new enquiries`}>
        <Pills label="Period" value={period} options={PERIODS} onChange={setPeriod} />
      </Greeting>
      <div className="grid grid-cols-2 gap-[12px] lg:grid-cols-4 lg:gap-[20px]">
        <Kpi icon={Building2} label="Projects" value={String(projects.length)} href="/developer/projects" />
        <Kpi icon={Grid3x3} label="Units sold" value={`${count(units, "Sold")} of ${units.length}`} href="/developer/units" />
        <Kpi icon={MessageCircle} label="Enquiries" value={String(total(s.now))} sub={`This ${period.toLowerCase()}`} href="/developer/enquiries" />
        <Kpi icon={CalendarClock} label="Instalments due" value={String(due.length)} sub={pkr(due.reduce((t, d) => t + d.amount, 0))} href="/developer/instalments" />
      </div>
      <div className="grid grid-cols-1 items-start gap-[16px] lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-[20px] xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-[16px] lg:space-y-[20px]">
          <Card title="Projects" action={<MoreLink href="/developer/projects">All projects</MoreLink>}>
            <ul>
              {projects.slice(0, 4).map((p) => (
                <ProjectLine key={p.id} p={p} units={units.filter((u) => u.project === p.id)} />
              ))}
            </ul>
          </Card>
          <Card title="Enquiries">
            <TrendChart {...s} unit="Enquiries" />
            <Stats items={[["Enquiries", String(total(s.now))], ["Visited the site", String(Math.round(total(s.now) * 0.3))], ["Booked", String(Math.round(total(s.now) * 0.07))], ["Average reply", "14 min"]]} />
          </Card>
        </div>
        <div className="space-y-[16px] lg:space-y-[20px]">
          <Card title="New enquiries" action={<MoreLink href="/developer/enquiries">See all</MoreLink>}>
            <ul>
              {leads.slice(0, 4).map((l) => (
                <li key={l.id} className={`flex items-center gap-[12px] ${line}`}>
                  <Initials name={l.name} className="size-[40px] text-[13.5px]" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-semibold text-ink">{l.name}</span>
                    <span className="block truncate text-[13px] text-muted">{l.wants}</span>
                  </span>
                  <Status>{l.state}</Status>
                </li>
              ))}
            </ul>
          </Card>
          <Card title="All units">
            <Split items={UNIT_STATES.map((x): [string, number] => [x, count(units, x)])} />
          </Card>
        </div>
      </div>
      <SampleNote />
    </div>
  );
}

function ProjectLine({ p, units, children }: { p: DevProject; units: Unit[]; children?: React.ReactNode }) {
  return (
    <li className={`flex flex-wrap items-center gap-x-[16px] gap-y-[10px] ${line}`}>
      <span className="relative h-[66px] w-[96px] shrink-0 overflow-hidden rounded-[11px] bg-page">
        <Image src={p.img} alt="" fill sizes="96px" className="object-cover" />
      </span>
      <span className="min-w-0 flex-1 basis-[190px]">
        <span className="flex items-center gap-[9px]">
          <span className="truncate text-[15px] font-semibold text-ink">{p.name}</span>
          <Status>{p.status}</Status>
        </span>
        <span className="block truncate text-[13px] text-muted">
          {p.place} · Keys: {p.keys}
        </span>
        <span className="mt-[7px] flex items-center gap-[10px]">
          <span className="h-[6px] max-w-[220px] flex-1 overflow-hidden rounded-full bg-[#e3ecf8]">
            <span className="block h-full rounded-full bg-brand-600" style={{ width: `${p.built}%` }} />
          </span>
          <span className="text-[12.5px] text-muted tabular-nums">{p.built}% built</span>
        </span>
      </span>
      <span className="text-[13.5px] text-ink tabular-nums">{units.length ? `${count(units, "Sold")} sold, ${count(units, "Available")} left` : "No units added"}</span>
      {children}
    </li>
  );
}

export function DevProjects() {
  const { projects, units } = useDeveloper();
  const router = useRouter();
  const adding = useSearchParams().get("new") === "1";
  const [edit, setEdit] = useState<DevProject | null>(null);
  return (
    <>
      <PageTitle title="Projects" sub="Keep the building stage current. Buyers see it on your project page.">
        <Link href="/developer/projects?new=1" className="btn-primary flex h-[42px] items-center gap-[7px] rounded-full px-[18px] text-[14px] font-semibold">
          <Plus className="size-[17px]" /> Add project
        </Link>
      </PageTitle>
      <Card>
        <ul>
          {projects.map((p) => (
            <ProjectLine key={p.id} p={p} units={units.filter((u) => u.project === p.id)}>
              <button type="button" onClick={() => setEdit(p)} className={small}>
                Update
              </button>
            </ProjectLine>
          ))}
        </ul>
      </Card>
      {adding && <NewProject onClose={() => router.replace("/developer/projects")} />}
      {edit && <EditProject p={edit} onClose={() => setEdit(null)} />}
    </>
  );
}

function EditProject({ p, onClose }: { p: DevProject; onClose: () => void }) {
  const [built, setBuilt] = useState(p.built);
  const [keys, setKeys] = useState(p.keys);
  return (
    <Sheet
      title={p.name}
      onClose={onClose}
      footer={
        <button type="button" onClick={() => (developer.editProject(p.id, { built, keys: keys.trim() || p.keys }), onClose())} className="btn-primary h-[46px] w-full rounded-[11px] text-[15px] font-semibold">
          Save
        </button>
      }
    >
      <label className="block text-[13.5px] font-medium text-ink" htmlFor="built">
        How much is built?
      </label>
      <output htmlFor="built" className="font-display block text-[26px] font-bold text-brand-600">
        {built}%
      </output>
      <input id="built" type="range" min={0} max={100} step={1} value={built} onChange={(e) => setBuilt(+e.target.value)} className="budget-range mt-[8px] block w-full" style={{ ["--p" as string]: `${built}%` }} />
      <Field className="mt-[22px]" label="When do buyers get their keys?" value={keys} onChange={(e) => setKeys(e.target.value)} />
    </Sheet>
  );
}

const KINDS = ["Plots", "Flats", "Houses", "Shops", "Offices", "Commercial plots"] as const;
const PHOTO: Record<(typeof KINDS)[number], string> = { Plots: "/img/px/plot-1.webp", Flats: "/img/px/flat-2.webp", Houses: "/img/px/house-5.webp", Shops: "/img/px/shop-1.webp", Offices: "/img/office-2.jpg", "Commercial plots": "/img/px/plot-4.webp" };
function NewProject({ onClose }: { onClose: () => void }) {
  const [f, setF] = useState({ name: "", city: "", place: "", kind: KINDS[0] as (typeof KINDS)[number], unit: "", price: "", many: "", down: "20", years: "3" });
  const [tried, setTried] = useState(false);
  const set = (p: Partial<typeof f>) => setF({ ...f, ...p });
  const n = (v: string) => Number(v.replace(/[^\d.]/g, ""));
  const bad = { name: f.name.trim().length < 3, city: !f.city, unit: !f.unit.trim(), price: !n(f.price), many: !n(f.many) };
  const save = () => {
    setTried(true);
    if (Object.values(bad).some(Boolean)) return;
    const id = `new-${Date.now().toString(36)}`;
    const city = townName(f.city)!;
    const price = n(f.price);
    developer.addProject({ id, name: f.name.trim(), city, place: [f.place.trim(), city].filter(Boolean).join(", "), img: PHOTO[f.kind], built: 0, keys: "Not set", status: "In review", downPct: Math.min(100, n(f.down)), years: Math.max(1, n(f.years)), plans: [{ unit: f.unit.trim(), price }] });
    developer.addUnits(Array.from({ length: Math.min(200, n(f.many)) }, (_, i): Unit => ({ id: `${id}-${i}`, project: id, no: `${{ Plots: "Plot", "Commercial plots": "Plot", Shops: "Shop", Offices: "Office", Flats: "Flat", Houses: "House" }[f.kind]} ${i + 1}`, type: f.unit.trim(), price, state: "Available", paid: 0 })));
    onClose();
  };
  const plan = planFor({ downPct: n(f.down), years: n(f.years) || 1 }, n(f.price));
  return (
    <Sheet
      title="Add a project"
      onClose={onClose}
      footer={
        <button type="button" onClick={save} className="btn-primary h-[46px] w-full rounded-[11px] text-[15px] font-semibold">
          Send for checking
        </button>
      }
    >
      <div className="grid gap-[16px] sm:grid-cols-2">
        <Field className="sm:col-span-2" label="Project name" value={f.name} onChange={(e) => set({ name: e.target.value })} error={tried && bad.name ? "Enter the project’s name." : undefined} />
        <Labelled label="City">
          <TownSelect value={f.city} onChange={(city) => set({ city })} />
          {tried && bad.city && <p className="mt-[5px] text-[12.5px] text-[#b42318]">Choose the city.</p>}
        </Labelled>
        <Field label="Area or road" value={f.place} onChange={(e) => set({ place: e.target.value })} />
        <Labelled label="What are you selling?" className="sm:col-span-2">
          <Choice options={KINDS} value={f.kind} onChange={(kind) => set({ kind })} />
        </Labelled>
        <Field label="Unit" placeholder="5 Marla plot" value={f.unit} onChange={(e) => set({ unit: e.target.value })} error={tried && bad.unit ? "For example: 5 Marla plot." : undefined} />
        <Field label="How many" inputMode="numeric" value={f.many} onChange={(e) => set({ many: e.target.value.replace(/\D/g, "") })} error={tried && bad.many ? "Enter how many you have." : undefined} />
        <Field label="Price of one (PKR)" inputMode="numeric" value={n(f.price) ? n(f.price).toLocaleString("en-US") : ""} onChange={(e) => set({ price: e.target.value })} error={tried && bad.price ? "Enter the price." : undefined} />
        <div className="grid grid-cols-2 gap-[10px]">
          <Field label="On booking (%)" inputMode="numeric" value={f.down} onChange={(e) => set({ down: e.target.value.replace(/\D/g, "").slice(0, 2) })} />
          <Field label="Years to pay" inputMode="numeric" value={f.years} onChange={(e) => set({ years: e.target.value.replace(/\D/g, "").slice(0, 2) })} />
        </div>
      </div>
      {n(f.price) > 0 && (
        <p className="mt-[16px] rounded-[12px] bg-[#EAF4FF] px-[15px] py-[12px] text-[14px] text-ink">
          Buyers pay <b className="font-semibold">{pkr(plan.down)}</b> on booking, then <b className="font-semibold">{pkr(plan.monthly)}</b> a month.
        </p>
      )}
    </Sheet>
  );
}

/** Shops, offices and the like, going by what the unit is called. */
const isShop = (type: string) => /shop|office|commercial|showroom|food|warehouse|plaza/i.test(type);
const UNIT_KINDS = {
  Residential: [["Plot", "Plot", "5 Marla"], ["Flat", "Flat", "2 bed"], ["House", "House", "10 Marla"]],
  Commercial: [["Shop", "Shop", "250 sq ft"], ["Office", "Office", "600 sq ft"], ["Commercial plot", "Plot", "4 Marla"], ["Showroom", "Showroom", "2,000 sq ft"], ["Food court unit", "Unit", "180 sq ft"]],
} as const;
const stamp = () => Date.now().toString(36);
/** Adds homes or commercial units to a project. A new kind joins the project's payment plan too. */
function NewUnits({ first, onClose }: { first: string; onClose: () => void }) {
  const { projects } = useDeveloper();
  const [use, setUse] = useState<keyof typeof UNIT_KINDS>("Commercial");
  const [kind, setKind] = useState("Shop");
  const [f, setF] = useState({ project: first || (projects[0]?.id ?? ""), size: "", floor: "", price: "", many: "", from: "1" });
  const [tried, setTried] = useState(false);
  const set = (p: Partial<typeof f>) => setF({ ...f, ...p });
  const n = (v: string) => Number(v.replace(/[^\d]/g, ""));
  const one = (UNIT_KINDS[use] as readonly (readonly [string, string, string])[]).find(([k]) => k === kind)!;
  const p = projects.find((x) => x.id === f.project);
  const bad = { size: !f.size.trim(), price: !n(f.price), many: !n(f.many) };
  const save = () => {
    setTried(true);
    if (!p || Object.values(bad).some(Boolean)) return;
    // Floors sell at different prices, so each is a kind of its own in the payment plan
    const type = `${f.size.trim()} ${kind.toLowerCase()}${f.floor.trim() ? `, ${f.floor.trim().toLowerCase()}` : ""}`;
    const price = n(f.price);
    const id = `${p.id}-${stamp()}`;
    developer.addUnits(Array.from({ length: Math.min(300, n(f.many)) }, (_, i): Unit => ({ id: `${id}-${i}`, project: p.id, no: `${one[1]} ${(n(f.from) || 1) + i}`, type, price, state: "Available", paid: 0 })));
    if (!p.plans.some((x) => x.unit === type)) developer.editProject(p.id, { plans: [...p.plans, { unit: type, price }] });
    onClose();
  };
  const plan = p && planFor(p, n(f.price));
  return (
    <Sheet
      title="Add units"
      onClose={onClose}
      footer={
        <button type="button" onClick={save} className="btn-primary h-[46px] w-full rounded-[11px] text-[15px] font-semibold">
          {n(f.many) ? `Add ${n(f.many)} ${n(f.many) === 1 ? "unit" : "units"}` : "Add units"}
        </button>
      }
    >
      <div className="grid gap-[16px] sm:grid-cols-2">
        <Labelled label="Project" className="sm:col-span-2">
          <Dropdown label="Project" value={f.project} onChange={(project) => set({ project })} options={projects.map((x) => ({ value: x.id, label: x.name }))} />
        </Labelled>
        <Labelled label="What are they for?" className="sm:col-span-2">
          <Choice options={["Residential", "Commercial"] as const} value={use} onChange={(u) => (setUse(u), setKind(UNIT_KINDS[u][0][0]))} />
        </Labelled>
        <Labelled label="Kind" className="sm:col-span-2">
          <Choice options={UNIT_KINDS[use].map(([k]) => k as string)} value={kind} onChange={setKind} />
        </Labelled>
        <Field label="Size" placeholder={one[2]} value={f.size} onChange={(e) => set({ size: e.target.value })} error={tried && bad.size ? `For example: ${one[2]}.` : undefined} />
        <Field label="Floor (optional)" placeholder="Ground floor" value={f.floor} onChange={(e) => set({ floor: e.target.value })} />
        <Field label="How many" inputMode="numeric" value={f.many} onChange={(e) => set({ many: e.target.value.replace(/\D/g, "") })} error={tried && bad.many ? "Enter how many." : undefined} />
        <Field label="Numbers start from" inputMode="numeric" value={f.from} onChange={(e) => set({ from: e.target.value.replace(/\D/g, "") })} />
        <Field className="sm:col-span-2" label="Price of one (PKR)" inputMode="numeric" value={n(f.price) ? n(f.price).toLocaleString("en-US") : ""} onChange={(e) => set({ price: e.target.value })} error={tried && bad.price ? "Enter the price." : undefined} />
      </div>
      {n(f.price) > 0 && plan && (
        <p className="mt-[16px] rounded-[12px] bg-[#EAF4FF] px-[15px] py-[12px] text-[14px] text-ink">
          On this project’s plan buyers pay <b className="font-semibold">{pkr(plan.down)}</b> on booking, then <b className="font-semibold">{pkr(plan.monthly)}</b> a month.
        </p>
      )}
    </Sheet>
  );
}

export function DevUnits() {
  const { projects, units } = useDeveloper();
  const [project, setProject] = useState("");
  const [state, setState] = useState<UnitState | "All">("All");
  const [most, setMost] = useState(30);
  const [use, setUse] = useState<"All" | "Residential" | "Commercial">("All");
  const adding = useSearchParams().get("new") === "1";
  const here = units.filter((u) => (!project || u.project === project) && (use === "All" || isShop(u.type) === (use === "Commercial")));
  const list = here.filter((u) => state === "All" || u.state === state);
  return (
    <>
      <PageTitle title="Units" sub={`${count(here, "Available")} available, ${count(here, "Booked")} booked, ${count(here, "Sold")} sold`}>
        <div className="flex flex-wrap gap-[10px]">
          <Dropdown label="Project" className="w-[240px] max-sm:w-full" value={project} onChange={setProject} options={[{ value: "", label: "All projects" }, ...projects.map((p) => ({ value: p.id, label: p.name }))]} />
          <Link href="/developer/units?new=1" className="btn-primary flex h-[42px] items-center gap-[7px] rounded-full px-[18px] text-[14px] font-semibold max-sm:w-full max-sm:justify-center">
            <Plus className="size-[17px]" /> Add units
          </Link>
        </div>
      </PageTitle>
      <div className="mb-[14px] flex flex-wrap gap-[10px]">
        <Pills label="Use" value={use} options={["All", "Residential", "Commercial"] as const} onChange={setUse} />
        <Pills label="Status" value={state} options={["All", ...UNIT_STATES] as const} onChange={setState} />
      </div>
      {adding && <NewUnits first={project} onClose={() => window.history.replaceState(null, "", "/developer/units")} />}
      <Card>
        {list.length ? (
          <ul>
            {list.slice(0, most).map((u) => (
              <li key={u.id} className={`flex flex-wrap items-center gap-x-[16px] gap-y-[8px] ${line}`}>
                <span className="w-[82px] shrink-0 text-[14.5px] font-semibold text-ink">{u.no}</span>
                <span className="min-w-0 flex-1 basis-[170px]">
                  <span className="block truncate text-[14px] text-ink">
                    {u.type}, {pkr(u.price)}
                  </span>
                  <span className="block truncate text-[13px] text-muted">
                    {projects.find((p) => p.id === u.project)?.name}
                    {u.buyer && ` · ${u.buyer}`}
                  </span>
                </span>
                <Dropdown<UnitState> label={`Status of ${u.no}`} className="w-[136px]" align="right" value={u.state} onChange={(to) => developer.setUnit(u.id, to)} options={UNIT_STATES.map((s) => ({ value: s, label: s }))} />
              </li>
            ))}
          </ul>
        ) : (
          <Nothing text="No units like that." />
        )}
        {list.length > most && (
          <button type="button" onClick={() => setMost(most + 30)} className={`${small} mt-[14px]`}>
            Show more ({list.length - most})
          </button>
        )}
      </Card>
    </>
  );
}

export function DevPlans() {
  const { projects } = useDeveloper();
  return (
    <>
      <PageTitle title="Payment plans" sub="Change the booking share or the years, and every unit’s monthly payment follows." />
      <div className="grid gap-[16px] xl:grid-cols-2 xl:gap-[20px]">
        {projects.map((p) => (
          <Card key={p.id} title={p.name}>
            <div className="grid gap-[16px] sm:grid-cols-2">
              {([["On booking", p.downPct, 5, 60, 5, (downPct: number) => ({ downPct }), "%"], ["Years to pay", p.years, 1, 8, 1, (years: number) => ({ years }), p.years === 1 ? " year" : " years"]] as const).map(([l, v, min, max, step, patch, end]) => (
                <label key={l} className="block text-[13.5px] text-muted">
                  {l}
                  <span className="font-display block text-[21px] font-bold text-ink">
                    {v}
                    {end}
                  </span>
                  <input type="range" min={min} max={max} step={step} value={v} onChange={(e) => developer.editProject(p.id, patch(+e.target.value))} className="budget-range mt-[8px] block w-full" style={{ ["--p" as string]: `${((v - min) / (max - min)) * 100}%` }} />
                </label>
              ))}
            </div>
            <ul className="mt-[18px] border-t border-line pt-[14px]">
              {p.plans.map((u) => {
                const plan = planFor(p, u.price);
                return (
                  <li key={u.unit} className="flex flex-wrap items-baseline justify-between gap-x-[14px] border-t border-line py-[10px] first:border-0 first:pt-0 last:pb-0">
                    <span className="text-[14px] font-medium text-ink">
                      {u.unit} <span className="font-normal text-muted">{pkr(u.price)}</span>
                    </span>
                    <span className="text-[13.5px] text-ink tabular-nums">
                      {pkr(plan.down)}, then <b className="font-semibold">{pkr(plan.monthly)}</b> a month
                    </span>
                  </li>
                );
              })}
            </ul>
          </Card>
        ))}
      </div>
    </>
  );
}

export function DevInstalments() {
  const { projects, units } = useDeveloper();
  const [tab, setTab] = useState<"All" | "Due" | "Overdue" | "Paid">("All");
  const all = dueList(units, projects);
  const list = all.filter((d) => tab === "All" || d.state === tab);
  const sum = (s: string) => pkr(all.filter((d) => d.state === s).reduce((t, d) => t + d.amount, 0));
  return (
    <>
      <PageTitle title="Instalments due" sub={`This month: ${sum("Paid")} received, ${sum("Due")} due, ${sum("Overdue")} overdue`}>
        <Pills label="Status" value={tab} options={["All", "Due", "Overdue", "Paid"] as const} onChange={setTab} />
      </PageTitle>
      <Card>
        <ul>
          {list.map(({ u, p, day, amount, of, state }) => (
            <li key={u.id} className={`flex flex-wrap items-center gap-x-[14px] gap-y-[6px] ${line}`}>
              <span className="w-[52px] shrink-0 text-[13px] text-muted">Day {day}</span>
              <span className="min-w-0 flex-1 basis-[180px]">
                <span className="block text-[14.5px] font-semibold text-ink">{u.buyer}</span>
                <span className="block truncate text-[13px] text-muted">
                  {u.no}, {p.name} · instalment {u.paid} of {of}
                </span>
              </span>
              <b className="text-[14.5px] font-semibold text-ink tabular-nums">{pkr(amount)}</b>
              <span className="w-[76px] text-right">
                <Status>{state}</Status>
              </span>
            </li>
          ))}
        </ul>
      </Card>
      <SampleNote />
    </>
  );
}

export function DevSettings() {
  // Who is signed in is only known in the browser, so the form starts again once it is
  const me = useAccount().user?.phone ?? "sample";
  // The form starts from what was approved, which only the browser knows
  return <InBrowser>{() => <Company key={me} />}</InBrowser>;
}

const ASKS = COMPANY.flatMap((p) => p.asks);
function Company() {
  const { user } = useAccount();
  const mine = user?.role === "developer" ? user.company : undefined;
  const all = useChanges();
  // What buyers see now
  const first: Values & { name: string; office: string } = mine ? { ...answersOf(COMPANY, mine), name: mine.name, office: mine.office } : liveOf(all, "company", "sample-company", { ...(SAMPLE_BUILDER as Values), name: SAMPLE_COMPANY.name, office: "Main Boulevard, Lahore" });
  const last = lastOf(all, "company", mine ? user!.phone : "sample-company");
  const [f, setF] = useState(last?.status === "Waiting" ? { ...first, ...last.next } : first);
  const [papers, setPapers] = useState<Paper[]>(mine?.papers ?? []);
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);
  const [bad, setBad] = useState<Record<string, string>>({});
  const form = useRef<HTMLFormElement>(null);
  const edit = (next: Values) => (setF({ ...f, ...next }), setBad(without(bad, next)), setDirty(true), setSaved(false));
  return (
    <>
      <PageTitle title="Company settings" sub="Changes to an approved company are checked again before buyers see them." />
      <Card className="max-w-[760px]">
        <form
          ref={form}
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const next = { ...(tidy(COMPANY, f) as Values), name: f.name.trim(), office: f.office.trim() };
            const wrong = problems(ASKS, f, first);
            setBad(wrong);
            if (Object.keys(wrong).length) return void showFirst(form.current);
            if (!next.name || !next.office) return;
            if (mine) account.update({ company: { ...mine, papers, ...(mine.verified ? {} : next) } });
            // Already approved, or the sample company: the team checks the new details first
            if (!mine || mine.verified) propose({ kind: "company", key: mine ? user!.phone : "sample-company", name: first.name, was: first, next, papers });
            setSaved(true);
            setDirty(false);
          }}
          className="space-y-[16px]"
        >
          <Field label="Company name" value={f.name} onChange={(e) => edit({ name: e.target.value })} />
          <Field label="Office address" value={f.office} onChange={(e) => edit({ office: e.target.value })} />
          {COMPANY.map((p) => (
            <div key={p.id} className="border-t border-line pt-[20px]">
              <h2 className="text-[16px] font-semibold text-ink">{p.id === "firm" ? "Role and contact" : p.title}</h2>
              {p.id === "papers" && <p className="text-[13.5px] text-muted">Only our team sees these.</p>}
              <div className="mt-[14px]">
                <Questions small asks={p.asks} v={f} bad={bad} onChange={edit} />
              </div>
            </div>
          ))}
          <div>
            <p className="mb-[7px] text-[13.5px] font-medium text-ink">
              Company papers <span className="font-normal text-muted">(only our team sees these)</span>
            </p>
            <PapersPicker kinds={BUILDER_PAPERS} value={papers} onChange={(p) => (setPapers(p), setDirty(true), setSaved(false))} />
          </div>
          <ChangeNote last={last} />
          <div className="flex items-center gap-[14px]">
            <button disabled={!f.name.trim() || !f.office.trim() || !dirty} className="btn-primary h-[44px] rounded-[11px] px-[24px] text-[14.5px] font-semibold disabled:opacity-50">{mine && !mine.verified ? "Save" : "Send for approval"}</button>
            {saved && (
              <span role="status" className="text-[13.5px] text-verified-dark">
                {mine && !mine.verified ? "Saved" : "Sent to our team"}
              </span>
            )}
          </div>
        </form>
      </Card>
    </>
  );
}
