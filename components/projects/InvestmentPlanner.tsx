"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Check, ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { requestContact } from "@/components/LeadGate";
import { Figure, OneOf, Part, Pick, PricePanel, Several, SizePanel } from "@/components/search/Filters";
import { Dropdown } from "@/components/ui/Dropdown";
import { Choice, FIELD, Labelled } from "@/components/ui/Field";
import { Sheet } from "@/components/ui/Sheet";
import { TownSelect } from "@/components/ui/TownSelect";
import { FACINGS, NEARBY, ROADS, SAFETY, SUPPLY } from "@/lib/details";
import { MAKERS } from "@/lib/makers";
import { BUILDING, MONTHS, NO_EXTRA, SHARE, SHOW, SLUG, SOON, SORT, STAGE, TYPES, closest, inListings, inProjects, leavesOutProjects, type Extra, type Fit, type Type } from "@/lib/planner";
import { pkr } from "@/lib/rates";
import { BEDS, EMPTY, FEATURES, active, closestTo, findPlaces, hasHomes, picks, placeAt, readMoney, searchHref, toggle, type Query } from "@/lib/search";
import { townName } from "@/lib/towns";

/** Where you want to invest and what you can pay; what that covers is on the right. */
export function InvestmentPlanner() {
  const [q, setQ] = useState<Query>(EMPTY);
  const [x, setX] = useState<Extra>(NO_EXTRA);
  const [cash, setCash] = useState(4_000_000);
  const [monthly, setMonthly] = useState(400_000);
  const [type, setType] = useState<Type>("Any");
  const [more, setMore] = useState(false);
  const set = (next: Partial<Query>) => setQ((was) => ({ ...was, ...next }));
  const ask = (next: Partial<Extra>) => setX((was) => ({ ...was, ...next }));
  const { city, area } = q;
  const place = placeAt(city, area);
  const cityName = townName(city);
  const where = place ? `${place.name}${place.name.includes(place.cityName) ? "" : `, ${place.cityName}`}` : (cityName ?? "Pakistan");
  const societies = useMemo(() => (hasHomes(city) ? findPlaces("", city, 200).map((p) => ({ value: p.value, label: p.label, hint: p.note })) : []), [city]);
  const homes = useMemo(() => inListings({ cash, monthly }, q, x), [cash, monthly, q, x]);
  const built = useMemo(() => inProjects({ cash, monthly }, q, x, cityName ?? "", type), [cash, monthly, q, x, cityName, type]);
  const ok = (f: Fit) => f.okDown && f.okMonthly;
  const fits = homes.filter(ok);
  const projectFits = built.filter(ok);
  const close = [...homes, ...built].filter((f) => !ok(f)).sort(closest).slice(0, 3);
  const n = fits.length + projectFits.length;

  const say = (all: readonly { value: string; label: string }[], v: string) => all.find((o) => o.value === v)!.label;
  /** What is switched on beyond the main questions, each with the change that takes it off. */
  const on: { label: string; off: () => void }[] = [
    ...(x.show ? [{ label: say(SHOW, x.show), off: () => ask({ show: "" }) }] : []),
    ...(x.soon ? [{ label: say(SOON, x.soon), off: () => ask({ soon: "" }) }] : []),
    ...(x.months ? [{ label: `${say(MONTHS, x.months)} to pay`, off: () => ask({ months: "" }) }] : []),
    ...(x.share ? [{ label: `${say(SHARE, x.share)} at the start`, off: () => ask({ share: "" }) }] : []),
    ...(x.stage ? [{ label: x.stage, off: () => ask({ stage: "" }) }] : []),
    ...(x.by ? [{ label: `By ${x.by}`, off: () => ask({ by: "" }) }] : []),
    ...active(q, { city, area, type: q.type }).map((a) => ({ label: a.label, off: () => set(a.off) })),
  ];
  const clear = () => (setQ({ ...EMPTY, city, area, type: SLUG[type] }), setX({ ...NO_EXTRA, sort: x.sort }));
  const key = JSON.stringify([q, x, cash, monthly]);
  const inMore = on.length - Number(!!x.soon) - Number(!!x.months);

  return (
    <div className="grid grid-cols-1 items-start gap-[22px] lg:grid-cols-[350px_minmax(0,1fr)] lg:gap-[36px]">
      <section className="space-y-[18px] rounded-[18px] border border-line p-[18px] lg:p-[24px] lg:[@media(min-height:860px)]:sticky lg:[@media(min-height:860px)]:top-[104px]" aria-label="Your investment">
        <Labelled label="Which city?">
          <TownSelect first="Any city" value={city} onChange={(c) => set({ city: c, area: "" })} />
        </Labelled>
        {societies.length > 0 && (
          <Labelled label="Which society?">
            <Dropdown label="Society" find="Type a society" buttonClass={`${FIELD} flex items-center gap-[8px] text-left`} value={area} onChange={(a) => set({ area: a })} options={[{ value: "", label: `Anywhere in ${cityName}` }, ...societies]} />
          </Labelled>
        )}
        <Labelled label="What would you like to buy?">
          <Choice options={TYPES} value={type} onChange={(t) => (setType(t), set({ type: SLUG[t], ...(t === "Plot" || t === "Shop or office" ? { beds: "" } : {}), ...(t === "Any" || t === "Plot" ? {} : { ballot: "" }) }))} />
        </Labelled>
        <Money id="cash" label="I can pay now" value={cash} onChange={setCash} min={500_000} max={20_000_000} step={250_000} />
        <Money id="monthly" label="I can pay each month" value={monthly} onChange={setMonthly} min={25_000} max={1_500_000} step={25_000} />
        <div className="grid grid-cols-2 gap-[10px]">
          <Labelled label="Ready by" className="min-w-0">
            <Dropdown label="Ready by" value={x.soon} onChange={(soon) => ask({ soon })} options={SOON} />
          </Labelled>
          <Labelled label="Time to pay" className="min-w-0">
            <Dropdown label="Time to pay" value={x.months} onChange={(months) => ask({ months })} options={MONTHS} align="right" />
          </Labelled>
        </div>
        <button type="button" aria-haspopup="dialog" onClick={() => setMore(true)} className={`flex h-[44px] w-full items-center justify-center gap-[8px] rounded-[10px] border text-[14px] font-medium transition ${inMore ? "border-brand-600 bg-brand-50 text-brand-700" : "border-[#d9e1ec] text-ink hover:border-brand-400"}`}>
          <SlidersHorizontal className="size-[16px]" strokeWidth={1.8} /> More filters
          {inMore > 0 && <span className="grid size-[19px] place-items-center rounded-full bg-brand-600 text-[11px] font-semibold text-white tabular-nums">{inMore}</span>}
        </button>
      </section>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-x-[18px] gap-y-[10px]">
          <h2 aria-live="polite" className="font-display text-[21px] leading-tight font-bold text-ink lg:text-[25px]">
            {n ? `${n} ${n === 1 ? "choice" : "choices"} in ${where}` : `Nothing on instalments in ${where} fits yet`}
          </h2>
          {n > 1 && <Dropdown label="Order" value={x.sort} onChange={(sort) => ask({ sort })} options={SORT} align="right" className="w-[190px]" />}
        </div>
        {on.length > 0 && (
          <ul className="mt-[12px] flex flex-wrap items-center gap-[7px]" aria-label="Filters switched on">
            {on.map((f) => (
              <li key={f.label}>
                <button type="button" onClick={f.off} aria-label={`Take off ${f.label}`} className="flex h-[34px] items-center gap-[7px] rounded-full bg-brand-50 pr-[11px] pl-[14px] text-[13px] font-medium text-brand-700 transition hover:bg-brand-100">
                  {f.label} <X className="size-[14px]" />
                </button>
              </li>
            ))}
            <li>
              <button type="button" onClick={clear} className="h-[34px] px-[8px] text-[13.5px] font-medium text-brand-600 hover:underline">
                Clear all
              </button>
            </li>
          </ul>
        )}
        {!n && <p className="mt-[8px] text-[14.5px] text-muted">{close.length ? "These come closest. Try paying a little more now, or each month." : city && !hasHomes(city) ? `We have no property in ${cityName} yet. These cities are the closest.` : on.length ? "Try taking a filter off." : "Try another society or type."}</p>}
        {!n && city && !hasHomes(city) && (
          <div className="mt-[14px] flex flex-wrap gap-[8px]">
            {closestTo(city).map((c) => (
              <button key={c.slug} type="button" onClick={() => set({ city: c.slug })} className="h-[40px] rounded-full border border-line px-[16px] text-[14px] text-ink transition hover:border-brand-400">
                {c.name} <span className="text-[12.5px] text-muted">{c.km} km</span>
              </button>
            ))}
          </div>
        )}
        <Group key={`h${key}`} title="Plots and homes on instalments" all={fits} most={4} />
        <Group key={`p${key}`} title={place ? `New projects in ${place.cityName}` : "New projects"} all={projectFits} most={6} />
        {projectFits.length > 0 && <p className="mt-[10px] text-[12.5px] text-muted">*Estimates until the developer confirms them.</p>}
        {x.show !== "sale" && leavesOutProjects(q) && <p className="mt-[14px] text-[13.5px] text-muted">New projects are left out, because developers don’t give us all of these details yet.</p>}
        <Group title="Just out of reach" all={close} most={3} />
        <div className="mt-[22px] flex flex-wrap items-center gap-x-[22px] gap-y-[12px] rounded-[16px] bg-[#EAF4FF] px-[18px] py-[16px]">
          <p className="min-w-[220px] flex-1 text-[14.5px] text-ink">Want someone to go through it with you? We check the papers and the payment plan first.</p>
          <button type="button" onClick={() => requestContact({ id: "plan", agency: "Zamulk", title: `Investing in ${where}${type === "Any" ? "" : `, ${type.toLowerCase()}`}: ${pkr(cash)} now, ${pkr(monthly)} a month${on.length ? `. ${on.map((f) => f.label).join(", ")}` : ""}`, via: "whatsapp" })} className="btn-primary h-[44px] rounded-[11px] px-[20px] text-[14px] font-semibold">
            Ask on WhatsApp
          </button>
        </div>
        <Link href={searchHref("buy", { city, area, type: SLUG[type], max: cash })} className="mt-[14px] inline-flex items-center gap-[6px] text-[14px] font-medium text-brand-600 hover:underline">
          Or see what {pkr(cash)} buys outright in {where} <ArrowRight className="size-[15px]" />
        </Link>
      </div>

      {more && (
        <Sheet
          title="More filters"
          onClose={() => setMore(false)}
          footer={
            <>
              <button type="button" onClick={clear} className="h-[46px] rounded-[11px] px-[12px] text-[14px] font-medium text-ink/75 transition hover:text-ink">
                Clear all
              </button>
              <button type="button" onClick={() => setMore(false)} className="btn-primary h-[46px] flex-1 rounded-[11px] text-[14.5px] font-semibold">
                {n ? `Show ${n} ${n === 1 ? "choice" : "choices"}` : "Nothing fits yet"}
              </button>
            </>
          }
        >
          <MoreFilters q={q} set={set} x={x} ask={ask} type={type} />
        </Sheet>
      )}
    </div>
  );
}

/** Everything optional. None of it has to be answered. */
function MoreFilters({ q, set, x, ask, type }: { q: Query; set: (n: Partial<Query>) => void; x: Extra; ask: (n: Partial<Extra>) => void; type: Type }) {
  const rooms = type !== "Plot" && type !== "Shop or office";
  const deep = [q.rmin || q.rmax, q.face, q.road, q.has, q.maker].filter(Boolean).length;
  const [open, setOpen] = useState(deep > 0);
  const show = (v: number) => pkr(v).replace("PKR ", "");
  const p = { purpose: "buy" as const, q, set };
  return (
    <>
      <Part title="Show me">
        <OneOf label="Show me" value={x.show} onChange={(v) => ask({ show: v, ...(v === "sale" ? { stage: "", by: "" } : {}) })} options={SHOW} />
      </Part>
      <Part title="Paid at the start">
        <OneOf label="Paid at the start" value={x.share} onChange={(share) => ask({ share })} options={SHARE} />
        <p className="mt-[7px] text-[12.5px] text-muted">The down payment, as a share of the full price.</p>
      </Part>
      <Part title="Full price">
        <PricePanel {...p} />
      </Part>
      <Part title="Area size">
        <SizePanel {...p} />
      </Part>
      {rooms && (
        <Part title="Bedrooms">
          <div role="group" aria-label="Bedrooms" className="flex flex-wrap gap-[7px]">
            {BEDS.map((b, i) => {
              const yes = picks(q.beds).includes(b);
              return (
                <button key={b} type="button" aria-pressed={yes} onClick={() => set({ beds: toggle(q.beds, b) })} className={`h-[38px] min-w-[44px] rounded-[9px] border px-[13px] text-[13.5px] tabular-nums transition ${yes ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-[#d9e1ec] text-ink hover:border-brand-400"}`}>
                  {b}
                  {i === BEDS.length - 1 ? "+" : ""}
                </button>
              );
            })}
          </div>
        </Part>
      )}
      {(type === "Plot" || type === "Any") && (
        <Part title="Balloting">
          <OneOf label="Balloting" value={q.ballot} onChange={(ballot) => set({ ballot })} options={[{ value: "", label: "Any" }, { value: "yes", label: "Balloted" }, { value: "no", label: "Not balloted" }]} />
          <p className="mt-[7px] text-[12.5px] text-muted">Balloted means the society has given the plot its number.</p>
        </Part>
      )}
      <Part title="Verified by Zamulk">
        <OneOf label="Verified by Zamulk" value={q.status} onChange={(status) => set({ status })} options={[{ value: "", label: "All" }, { value: "verified", label: "Verified" }, { value: "unverified", label: "Not verified" }]} />
      </Part>
      <Part title="Features">
        <Several label="Features" all={FEATURES.filter((f) => f !== "Possession")} value={q.tags} onChange={(tags) => set({ tags })} />
      </Part>
      {x.show !== "sale" && (
        <Part title="New projects">
          <p className="mb-[8px] text-[13px] font-medium text-ink">Stage</p>
          <OneOf label="Stage" value={x.stage} onChange={(stage) => ask({ stage })} options={STAGE} />
          <p className="mt-[16px] mb-[8px] text-[13px] font-medium text-ink">Developer</p>
          <Pick label="Developer" find="Type a developer" value={x.by} onChange={(by) => ask({ by })} options={[{ value: "", label: "Any developer" }, ...BUILDING.map((v) => ({ value: v, label: v }))]} />
          <p className="mt-[7px] text-[12.5px] text-muted">Choosing either one shows new projects only.</p>
        </Part>
      )}
      <section className="border-t border-line pt-[8px]">
        <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="flex h-[48px] w-full items-center gap-[9px] text-left text-[15px] font-semibold text-brand-700">
          Advanced filters
          {deep > 0 && <span className="grid size-[19px] place-items-center rounded-full bg-brand-600 text-[11px] font-semibold text-white tabular-nums">{deep}</span>}
          <ChevronDown className={`ml-auto size-[18px] transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        {open && (
          <div className="pt-[8px]">
            <Part title="Price for each marla">
              <div className="grid grid-cols-2 gap-[10px]">
                <Figure label="Minimum" value={q.rmin} show={show} read={readMoney} onChange={(rmin) => set({ rmin })} hint="10 lakh" />
                <Figure label="Maximum" value={q.rmax} show={show} read={readMoney} onChange={(rmax) => set({ rmax })} hint="Any" />
              </div>
            </Part>
            <Part title="Facing">
              <Several label="Facing" all={FACINGS} value={q.face} onChange={(face) => set({ face })} />
            </Part>
            <Part title="Road in front">
              <OneOf label="Road in front" value={q.road} onChange={(road) => set({ road })} options={[{ value: 0, label: "Any" }, ...ROADS.map((r) => ({ value: r as number, label: `${r} ft +` }))]} />
            </Part>
            {([["Connections", SUPPLY], ["Safety", SAFETY], ["Close by", NEARBY]] as const).map(([title, all]) => (
              <Part key={title} title={title}>
                <Several label={title} all={all} value={q.has} onChange={(has) => set({ has })} />
              </Part>
            ))}
            <Part title="Who made the society">
              <Pick label="Who made the society" find="Type a name, like Bahria Town" value={q.maker} onChange={(maker) => set({ maker })} options={[{ value: "", label: "Anyone" }, ...MAKERS.map((m) => ({ value: m.slug, label: m.name, hint: m.name === m.full ? undefined : m.full, also: m.full }))]} />
            </Part>
          </div>
        )}
      </section>
    </>
  );
}

function Money({ id, label, value, onChange, min, max, step }: { id: string; label: string; value: number; onChange: (n: number) => void; min: number; max: number; step: number }) {
  return (
    <div>
      <label htmlFor={id} className="text-[13.5px] font-medium text-ink">
        {label}
      </label>
      <output htmlFor={id} className="font-display block text-[24px] leading-tight font-bold text-brand-600 tabular-nums">
        {pkr(value)}
      </output>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} aria-valuetext={pkr(value)} className="budget-range mt-[12px] block w-full" style={{ ["--p" as string]: `${((value - min) / (max - min)) * 100}%` }} />
    </div>
  );
}

function Group({ title, all, most }: { title: string; all: Fit[]; most: number }) {
  const [seen, setSeen] = useState(most);
  if (!all.length) return null;
  return (
    <section className="mt-[20px]">
      <h3 className="text-[16px] font-semibold text-ink">
        {title} {all.length > most && <span className="font-normal text-muted tabular-nums">{all.length}</span>}
      </h3>
      <ul className="mt-[10px] space-y-[10px]">
        {all.slice(0, seen).map((f) => (
          <li key={f.id} className="relative flex gap-[14px] rounded-[16px] border border-line p-[10px] transition hover:border-brand-400 sm:gap-[18px]">
            <span className="relative h-[92px] w-[104px] shrink-0 overflow-hidden rounded-[10px] bg-page sm:h-[104px] sm:w-[160px]">
              <Image src={f.img} alt="" fill sizes="160px" className="object-cover" />
            </span>
            <span className="min-w-0 flex-1 self-center">
              <Link href={f.href} className="block truncate text-[15.5px] font-semibold text-ink after:absolute after:inset-0 after:rounded-[16px]">
                {f.name}
              </Link>
              <span className="block truncate text-[13px] text-muted">{f.sub}</span>
              <span className="mt-[4px] block truncate text-[13.5px] text-ink">
                {f.what}, <b className="font-semibold">{pkr(f.price)}</b>
              </span>
              <span className="mt-[6px] flex flex-wrap gap-x-[18px] gap-y-[3px] text-[13.5px] text-ink">
                <Pay ok={f.okDown} v={f.down} label="now" />
                <Pay ok={f.okMonthly} v={f.monthly} label={`a month for ${f.months} months`} />
              </span>
            </span>
          </li>
        ))}
      </ul>
      {seen < all.length && (
        <button type="button" onClick={() => setSeen(seen + 12)} className="mt-[12px] h-[42px] rounded-[10px] border border-line px-[18px] text-[14px] font-medium text-ink transition hover:border-brand-400">
          Show {Math.min(12, all.length - seen)} more
        </button>
      )}
    </section>
  );
}

function Pay({ ok, v, label }: { ok: boolean; v: number; label: string }) {
  return (
    <span className="flex items-center gap-[6px]">
      {ok ? <Check className="size-[15px] shrink-0 text-verified-dark" strokeWidth={2.6} aria-label="Within reach" /> : <X className="size-[15px] shrink-0 text-[#b42318]" strokeWidth={2.4} aria-label="Above what you can pay" />}
      <span>
        <b className="font-semibold tabular-nums">{pkr(v)}</b> {label}
      </span>
    </span>
  );
}
