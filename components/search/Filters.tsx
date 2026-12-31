"use client";

/**
 * The search filters, shared by the homepage, the results page and the map. Each panel is a plain block of choices:
 * wide screens open them one at a time from a bar, phones get them all in one sheet.
 */
import { BedDouble, Building2, ChevronDown, FileCheck2, Maximize2, SlidersHorizontal, Wallet } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { Dropdown } from "../ui/Dropdown";
import { Sheet } from "../ui/Sheet";
import { AGES, FACINGS, FLOORS, NEARBY, ROADS, ROOMS, SAFETY, SUPPLY } from "@/lib/details";
import { GROUPS, groupOf, hasRooms, typeLabel, type Group } from "@/lib/kinds";
import type { Purpose } from "@/lib/listings";
import { ADDED, AGENCIES, BATHS, BEDS, BUDGETS, EMPTY, FEATURES, SIZES, UNITS, active, bedsText, countBy, offered, picks, priceText, readMoney, search, sizeText, slugify, toggle, type Query } from "@/lib/search";
import { MAKERS } from "@/lib/makers";
import { pkr } from "@/lib/rates";
import { LocationBox } from "./LocationBox";

export type FilterProps = { purpose: Purpose; q: Query; set: (next: Partial<Query>) => void };

const chip = (on: boolean) => `h-[38px] rounded-[9px] border px-[13px] text-[13.5px] whitespace-nowrap transition ${on ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-[#d9e1ec] text-ink hover:border-brand-400"}`;
const box = "h-[44px] w-full min-w-0 rounded-[10px] border border-[#d9e1ec] bg-white px-[13px] text-[16px] text-ink outline-none transition placeholder:text-muted focus:border-brand-400 focus:ring-4 focus:ring-brand-400/15 sm:text-[14px]";

export function Part({ title, side, children }: { title: string; side?: ReactNode; children: ReactNode }) {
  return (
    <section aria-label={title} className="border-t border-line pt-[18px] pb-[20px] first:border-0 first:pt-0 last:pb-0">
      <div className="mb-[11px] flex min-h-[24px] items-center justify-between gap-[12px]">
        <h3 className="text-[14.5px] font-semibold text-ink">{title}</h3>
        {side}
      </div>
      {children}
    </section>
  );
}

/* ── The panels ── */

export function TypePanel({ purpose, q, set }: FilterProps) {
  const groups = GROUPS.map((x) => ({ ...x, kinds: x.kinds.filter((k) => offered(purpose, k.value)) })).filter((x) => x.kinds.length);
  const [chosen, setGroup] = useState<Group>(groupOf(q.type) ?? "homes");
  const group = groups.some((x) => x.value === chosen) ? chosen : "homes";
  const counts = useMemo(() => countBy(purpose, q, "type"), [purpose, q]);
  const g = groups.find((x) => x.value === group)!;
  const pick = (type: string) => set({ type, ...(hasRooms(type) ? {} : { beds: "", baths: "" }), ...(groupOf(type) === "plots" ? {} : { ballot: "", poss: "" }) });
  const row = (value: string, label: string) => {
    const on = q.type === value;
    const n = counts.get(value) ?? 0;
    return (
      <button key={value} type="button" aria-pressed={on} onClick={() => pick(on ? "" : value)} className={`flex h-[42px] items-center justify-between gap-[8px] rounded-[9px] border px-[13px] text-left text-[13.5px] transition ${on ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-[#d9e1ec] text-ink hover:border-brand-400"}`}>
        <span className="truncate">{label}</span>
        <span className={`text-[12px] tabular-nums ${on ? "text-brand-700" : "text-muted"}`}>{n}</span>
      </button>
    );
  };
  return (
    <div>
      <div className="grid auto-cols-fr grid-flow-col rounded-[10px] bg-page p-[4px]" role="group" aria-label="Kind of property">
        {groups.map((x) => (
          <button key={x.value} type="button" aria-pressed={group === x.value} onClick={() => (setGroup(x.value), q.type && groupOf(q.type) !== x.value && pick(x.value))} className={`h-[34px] rounded-[7px] text-[13.5px] transition ${group === x.value ? "bg-white font-semibold text-ink shadow-soft" : "font-medium text-ink/60 hover:text-ink"}`}>
            {x.label}
          </button>
        ))}
      </div>
      <div className="mt-[10px] grid grid-cols-2 gap-[8px]">
        {row(g.value, `All ${g.label.toLowerCase()}`)}
        {g.kinds.map((k) => row(k.value, k.plural))}
      </div>
    </div>
  );
}

/** Shows a tidy figure at rest and exactly what is typed while it is being edited. */
export function Figure({ label, value, show, read, onChange, hint }: { label: string; value: number; show: (n: number) => string; read: (t: string) => number; onChange: (n: number) => void; hint: string }) {
  const [text, setText] = useState<string | null>(null);
  return (
    <label className="block min-w-0">
      <span className="mb-[5px] block text-[12.5px] text-muted">{label}</span>
      <input
        value={text ?? (value ? show(value) : "")}
        onFocus={(e) => (setText(value ? show(value) : ""), e.currentTarget.select())}
        onChange={(e) => (setText(e.target.value), onChange(read(e.target.value)))}
        onBlur={() => setText(null)}
        placeholder={hint}
        className={box}
      />
    </label>
  );
}

export function PricePanel({ purpose, q, set }: FilterProps) {
  const rent = purpose === "rent";
  const show = (n: number) => pkr(n).replace("PKR ", "");
  return (
    <div>
      <div className="grid grid-cols-2 gap-[10px]">
        <Figure label="Minimum" value={q.min} show={show} read={readMoney} onChange={(min) => set({ min })} hint={rent ? "50,000" : "50 lakh"} />
        <Figure label="Maximum" value={q.max} show={show} read={readMoney} onChange={(max) => set({ max })} hint="Any" />
      </div>
      <p className={`mt-[7px] text-[12.5px] ${q.min && q.max && q.min > q.max ? "text-[#b42318]" : "text-muted"}`}>{q.min && q.max && q.min > q.max ? "The minimum is higher than the maximum." : rent ? "Per month, in rupees. You can type 80k or 1.5 lakh." : "In rupees. You can type 80 lakh or 1.5 crore."}</p>
      <div className="mt-[12px] flex flex-wrap gap-[7px]">
        {BUDGETS[purpose].map((b) => {
          const [min, max] = b.value.split("-").map(Number);
          const on = q.min === min && q.max === max;
          return (
            <button key={b.value} type="button" aria-pressed={on} onClick={() => set(on ? { min: 0, max: 0 } : { min, max })} className={chip(on)}>
              {b.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const UNIT_KEY = "zamulk-unit";
export function SizePanel({ q, set }: FilterProps) {
  // Karachi measures in square yards; everyone else thinks in marla.
  const [unit, setUnit] = useState(q.city === "karachi" ? "sqyd" : "marla");
  useEffect(() => {
    const kept = localStorage.getItem(UNIT_KEY);
    if (kept && UNITS.some((u) => u.value === kept)) queueMicrotask(() => setUnit(kept));
  }, []);
  const u = UNITS.find((x) => x.value === unit)!;
  const show = (m: number) => `${+(m / u.marla).toFixed(u.marla < 1 ? 0 : 2)}`;
  const read = (t: string) => (parseFloat(t.replace(/,/g, "")) || 0) * u.marla;
  return (
    <div>
      <div className="mb-[12px] grid grid-cols-4 rounded-[10px] bg-page p-[4px]" role="group" aria-label="Unit">
        {UNITS.map((x) => (
          <button key={x.value} type="button" aria-pressed={unit === x.value} onClick={() => (setUnit(x.value), localStorage.setItem(UNIT_KEY, x.value))} className={`h-[32px] rounded-[7px] text-[13px] transition ${unit === x.value ? "bg-white font-semibold text-ink shadow-soft" : "font-medium text-ink/60 hover:text-ink"}`}>
            {x.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-[10px]">
        <Figure label={`Minimum, ${u.label.toLowerCase()}`} value={q.amin} show={show} read={read} onChange={(amin) => set({ amin })} hint="0" />
        <Figure label={`Maximum, ${u.label.toLowerCase()}`} value={q.amax} show={show} read={read} onChange={(amax) => set({ amax })} hint="Any" />
      </div>
      <div className="mt-[12px] flex flex-wrap gap-[7px]">
        {SIZES.map((s) => {
          const to = s.to === Infinity ? 0 : s.to;
          const on = q.amin === s.from && q.amax === to;
          return (
            <button key={s.value} type="button" aria-pressed={on} onClick={() => set(on ? { amin: 0, amax: 0 } : { amin: s.from, amax: to })} className={chip(on)}>
              {s.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Numbers({ label, all, value, onChange }: { label: string; all: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-[7px]">
      {all.map((n, i) => {
        const on = picks(value).includes(n);
        return (
          <button key={n} type="button" aria-pressed={on} onClick={() => onChange(toggle(value, n))} className={`${chip(on)} min-w-[44px] tabular-nums`}>
            {n}
            {i === all.length - 1 ? "+" : ""}
          </button>
        );
      })}
    </div>
  );
}
export function RoomsPanel({ q, set }: FilterProps) {
  return (
    <div>
      <p className="mb-[8px] text-[13px] font-medium text-ink">Bedrooms</p>
      <Numbers label="Bedrooms" all={BEDS} value={q.beds} onChange={(beds) => set({ beds })} />
      <p className="mt-[16px] mb-[8px] text-[13px] font-medium text-ink">Bathrooms</p>
      <Numbers label="Bathrooms" all={BATHS} value={q.baths} onChange={(baths) => set({ baths })} />
    </div>
  );
}

export function OneOf<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: readonly { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-[7px]">
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)} className={chip(value === o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

const PLANS = {
  down: [500_000, 1_000_000, 2_500_000, 5_000_000],
  monthly: [25_000, 50_000, 100_000, 250_000],
};
const money = (n: number) => pkr(n).replace("PKR ", "");

/** Cash or over time. With instalments, how much on booking and how much a month. */
export function PayPanel({ q, set }: FilterProps) {
  const row = (key: "down" | "monthly", label: string) => (
    <div>
      <p className="mt-[14px] mb-[8px] text-[13px] font-medium text-ink">{label}</p>
      <OneOf label={label} value={q[key]} onChange={(v) => set({ [key]: v })} options={[{ value: 0, label: "Any" }, ...PLANS[key].map((n) => ({ value: n, label: `Up to ${money(n)}` }))]} />
    </div>
  );
  return (
    <div>
      <OneOf label="Payment" value={q.pay} onChange={(pay) => set({ pay, ...(pay === "installments" ? {} : { down: 0, monthly: 0 }) })} options={[{ value: "", label: "Any" }, { value: "cash", label: "Cash" }, { value: "installments", label: "On instalments" }]} />
      {q.pay === "installments" && (
        <>
          {row("down", "Down payment")}
          {row("monthly", "Each month")}
        </>
      )}
    </div>
  );
}

const PLOT_OFF = { ballot: "", poss: "", pay: "", down: 0, monthly: 0 };
/** The three things every plot buyer asks first. */
export function PlotPanel(p: FilterProps) {
  const { q, set } = p;
  return (
    <div>
      <p className="mb-[8px] text-[13px] font-medium text-ink">Balloting</p>
      <OneOf label="Balloting" value={q.ballot} onChange={(ballot) => set({ ballot })} options={[{ value: "", label: "Any" }, { value: "yes", label: "Balloted" }, { value: "no", label: "Not balloted" }]} />
      <p className="mt-[7px] text-[12.5px] text-muted">Balloted means the society has given the plot its number.</p>
      <p className="mt-[16px] mb-[8px] text-[13px] font-medium text-ink">Possession</p>
      <OneOf label="Possession" value={q.poss} onChange={(poss) => set({ poss })} options={[{ value: "", label: "Any" }, { value: "yes", label: "Ready to build" }, { value: "no", label: "Not yet" }]} />
      {p.purpose === "buy" && (
        <>
          <p className="mt-[16px] mb-[8px] text-[13px] font-medium text-ink">Payment</p>
          <PayPanel {...p} />
        </>
      )}
    </div>
  );
}
const plotText = (q: Query) => [q.ballot && (q.ballot === "yes" ? "Balloted" : "Not balloted"), q.poss && (q.poss === "yes" ? "Possession" : "No possession"), q.pay && (q.pay === "cash" ? "Cash" : "Instalments")].filter(Boolean).join(", ");
const isPlots = (q: Query) => groupOf(q.type) === "plots";

const ADVANCED: (keyof Query)[] = ["rmin", "rmax", "face", "road", "age", "floor", "has", "maker"];

export function Several({ label, all, value, onChange }: { label: string; all: readonly string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-[7px]">
      {all.map((x) => {
        const on = picks(value).includes(slugify(x));
        return (
          <button key={x} type="button" aria-pressed={on} onClick={() => onChange(toggle(value, slugify(x)))} className={chip(on)}>
            {x}
          </button>
        );
      })}
    </div>
  );
}

/** A list too long for buttons, with a box to type in. Long names wrap instead of running out of the panel. */
export function Pick({ label, find, value, onChange, options, small }: { /** as tall as the other filters in a bar */ small?: boolean; label: string; find: string; value: string; onChange: (v: string) => void; options: { value: string; label: string; hint?: string; also?: string }[] }) {
  return <Dropdown label={label} find={find} value={value} onChange={onChange} options={options} buttonClass={small ? `flex h-[42px] w-full items-center gap-[8px] rounded-[10px] border px-[13px] text-left text-[13.5px] transition ${value ? "border-brand-400 bg-brand-50 font-medium text-brand-700" : "border-[#d9e1ec] bg-white text-ink hover:border-brand-400"}` : `${box} flex items-center gap-[8px] text-left hover:border-brand-400`} menuClass={`${small ? "w-[272px]" : "w-full"} [&_[role=option]]:whitespace-normal`} />;
}

/** For people who know exactly what they want. Folded away until asked for. */
function Advanced({ purpose, q, set }: FilterProps) {
  const n = ADVANCED.filter((k) => q[k] && k !== "rmax").length + Number(!!q.rmax && !q.rmin);
  const [open, setOpen] = useState(n > 0);
  const id = useId();
  const plots = isPlots(q);
  const shops = groupOf(q.type) === "commercial";
  const show = (v: number) => pkr(v).replace("PKR ", "");
  const has = (label: string, all: readonly string[]) => (
    <Part title={label}>
      <Several label={label} all={all} value={q.has} onChange={(v) => set({ has: v })} />
    </Part>
  );
  return (
    <section className="border-t border-line pt-[8px]">
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)} className="flex h-[48px] w-full items-center gap-[9px] text-left text-[15px] font-semibold text-brand-700">
        Advanced filters{n > 0 && <Count n={n} />}
        <ChevronDown className={`ml-auto size-[18px] transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div id={id} className="pt-[8px]">
          {purpose === "buy" && (
            <Part title="Price for each marla">
              <div className="grid grid-cols-2 gap-[10px]">
                <Figure label="Minimum" value={q.rmin} show={show} read={readMoney} onChange={(rmin) => set({ rmin })} hint="10 lakh" />
                <Figure label="Maximum" value={q.rmax} show={show} read={readMoney} onChange={(rmax) => set({ rmax })} hint="Any" />
              </div>
            </Part>
          )}
          <Part title="Facing">
            <Several label="Facing" all={FACINGS} value={q.face} onChange={(face) => set({ face })} />
          </Part>
          <Part title="Road in front">
            <OneOf label="Road in front" value={q.road} onChange={(road) => set({ road })} options={[{ value: 0, label: "Any" }, ...ROADS.map((r) => ({ value: r as number, label: `${r} ft +` }))]} />
          </Part>
          {!plots && (
            <Part title="Age">
              <OneOf label="Age" value={q.age} onChange={(age) => set({ age })} options={[{ value: "", label: "Any" }, ...AGES.map((a) => ({ value: a.value as string, label: a.label }))]} />
            </Part>
          )}
          {!plots && (
            <Part title="Floor">
              <OneOf label="Floor" value={q.floor} onChange={(floor) => set({ floor })} options={[{ value: "", label: "Any" }, ...FLOORS.map((f) => ({ value: f.value as string, label: f.label }))]} />
            </Part>
          )}
          {!plots && !shops && has("Rooms and outside", ROOMS)}
          {has("Connections", SUPPLY)}
          {has("Safety", SAFETY)}
          {has("Close by", NEARBY)}
          <Part title="Who made the society">
            <Pick label="Who made the society" find="Type a name, like Bahria Town" value={q.maker} onChange={(maker) => set({ maker })} options={[{ value: "", label: "Anyone" }, ...MAKERS.map((m) => ({ value: m.slug, label: m.name, hint: m.name === m.full ? undefined : m.full, also: m.full }))]} />
          </Part>
        </div>
      )}
    </section>
  );
}

/** Verified or not, features, payment, date, agency and words. */
export function MoreParts({ purpose, q, set }: FilterProps) {
  return (
    <>
      <Part title="Verified by Zamulk">
        <OneOf label="Verified by Zamulk" value={q.status} onChange={(status) => set({ status })} options={[{ value: "", label: "All" }, { value: "verified", label: "Verified" }, { value: "unverified", label: "Not verified" }]} />
      </Part>
      <Part title="Features">
        <div className="flex flex-wrap gap-[7px]">
          {FEATURES.filter((f) => f !== "Possession").map((f) => {
            const on = picks(q.tags).includes(slugify(f));
            return (
              <button key={f} type="button" aria-pressed={on} onClick={() => set({ tags: toggle(q.tags, slugify(f)) })} className={chip(on)}>
                {f}
              </button>
            );
          })}
          <button type="button" aria-pressed={!!q.tour} onClick={() => set({ tour: q.tour ? "" : "1" })} className={chip(!!q.tour)}>
            Video tour
          </button>
        </div>
      </Part>
      {!isPlots(q) && purpose === "buy" && (
        <Part title="Payment">
          <PayPanel purpose={purpose} q={q} set={set} />
        </Part>
      )}
      <Part title="Added to Zamulk">
        <OneOf label="Added to Zamulk" value={q.days} onChange={(days) => set({ days })} options={ADDED} />
      </Part>
      <Part title="Agency">
        <Pick label="Agency" find="Type an agency" value={q.agency} onChange={(agency) => set({ agency })} options={[{ value: "", label: "Any agency" }, ...AGENCIES]} />
      </Part>
      <Part title="Keyword">
        <input value={q.q} onChange={(e) => set({ q: e.target.value })} placeholder="Corner, basement, near the park" aria-label="Keyword" className={box} />
      </Part>
      <Advanced purpose={purpose} q={q} set={set} />
    </>
  );
}

/* ── Holding the panels ── */

const NOTHING: Partial<Query> = { ...EMPTY };
delete NOTHING.sort;
const ROOMS_OFF = { beds: "", baths: "" };

function SheetFoot({ purpose, q, set, keep, onDone }: FilterProps & { keep?: Partial<Query>; onDone: () => void }) {
  const n = search(purpose, q).length;
  return (
    <>
      <button type="button" onClick={() => set({ ...NOTHING, ...keep })} className="h-[46px] rounded-[11px] px-[12px] text-[14px] font-medium text-ink/75 transition hover:text-ink">
        Clear all
      </button>
      <button type="button" onClick={onDone} className="btn-primary h-[46px] flex-1 rounded-[11px] text-[14.5px] font-semibold">
        {n ? `Show ${n.toLocaleString("en-US")} ${n === 1 ? "property" : "properties"}` : "Nothing matches yet"}
      </button>
    </>
  );
}

/** Every filter in one sheet, for phones. */
export function AllFilters({ onClose, onDone = onClose, ...p }: FilterProps & { onClose: () => void; onDone?: () => void }) {
  return (
    <Sheet title="Filters" onClose={onClose} footer={<SheetFoot {...p} onDone={onDone} />}>
      <Part title="City and society">
        <LocationBox {...p} inSheet street />
      </Part>
      <Part title="Property type">
        <TypePanel {...p} />
      </Part>
      <Part title={p.purpose === "rent" ? "Monthly rent" : "Price"}>
        <PricePanel {...p} />
      </Part>
      <Part title="Area size">
        <SizePanel {...p} />
      </Part>
      {hasRooms(p.q.type) && (
        <Part title="Beds and baths">
          <RoomsPanel {...p} />
        </Part>
      )}
      {isPlots(p.q) && (
        <Part title="About the plot">
          <PlotPanel {...p} />
        </Part>
      )}
      <MoreParts {...p} />
    </Sheet>
  );
}

/** One filter in a bar: a button that opens its choices. */
export function Pop({ label, value, icon, width = 340, align = "left", onReset, children, className = "" }: { label: string; value: string; icon: ReactNode; width?: number; align?: "left" | "right"; onReset: () => void; children: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false);
  // A floating panel is wider than its button, so phones get the same choices in a sheet.
  const [sheet, setSheet] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open || sheet) return;
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      ref.current?.querySelector("button")?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, sheet]);
  return (
    <div ref={ref} className={`relative min-w-0 ${className}`}>
      <button type="button" aria-haspopup="dialog" aria-expanded={open} aria-label={value ? `${label}: ${value}` : label} onClick={() => (setSheet(window.matchMedia("(max-width: 639px)").matches), setOpen((o) => !o))} className={`flex h-[42px] w-full items-center gap-[8px] rounded-[10px] border px-[11px] text-left text-[13.5px] transition ${open ? "border-brand-400 bg-white ring-4 ring-brand-400/15" : value ? "border-brand-400 bg-brand-50 text-brand-700" : "border-[#d9e1ec] bg-white text-ink hover:border-brand-400"}`}>
        <span className={`shrink-0 max-sm:hidden [&>svg]:size-[16px] ${value ? "text-brand-600" : "text-ink/65"}`}>{icon}</span>
        <span className={`min-w-0 flex-1 truncate ${value ? "font-medium" : ""}`}>{value || label}</span>
        <ChevronDown className={`size-[15px] shrink-0 opacity-70 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && sheet && (
        <Sheet
          title={label}
          onClose={() => setOpen(false)}
          footer={
            <>
              <button type="button" onClick={onReset} className="h-[46px] flex-1 rounded-[11px] border border-line text-[14px] font-medium text-ink">
                Reset
              </button>
              <button type="button" onClick={() => setOpen(false)} className="btn-primary h-[46px] flex-1 rounded-[11px] text-[14.5px] font-semibold">
                Done
              </button>
            </>
          }
        >
          {children}
        </Sheet>
      )}
      {open && !sheet && (
        <div role="dialog" aria-label={label} style={{ width }} className={`pop-in absolute top-[calc(100%+8px)] z-50 rounded-[14px] border border-line bg-white p-[16px] text-left shadow-float ${align === "right" ? "right-0" : "left-0"}`}>
          {children}
          <div className="mt-[16px] flex gap-[10px]">
            <button type="button" onClick={onReset} className="h-[40px] flex-1 rounded-[10px] border border-line text-[13.5px] font-medium text-ink transition hover:border-brand-400">
              Reset
            </button>
            <button type="button" onClick={() => setOpen(false)} className="btn-primary h-[40px] flex-1 rounded-[10px] text-[13.5px] font-semibold">
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const MORE: (keyof Query)[] = ["status", "tags", "pay", "down", "monthly", "days", "tour", "agency", "q", ...ADVANCED];

/** Type, price, size, beds and the rest, side by side. For wide screens. */
export function FilterButtons({ className = "", basic, ...p }: FilterProps & { className?: string; /** leave out "More" */ basic?: boolean }) {
  const { purpose, q, set } = p;
  const [more, setMore] = useState(false);
  const plots = isPlots(q);
  const mine = MORE.filter((k) => !plots || !(k in PLOT_OFF));
  const extra = mine.filter((k) => q[k]).length;
  return (
    <>
      <Pop className={className} label="Property type" value={typeLabel(q.type) ?? ""} icon={<Building2 strokeWidth={1.8} />} width={370} onReset={() => set({ type: "", ballot: "", poss: "" })}>
        <TypePanel {...p} />
      </Pop>
      <Pop className={className} label={purpose === "rent" ? "Monthly rent" : "Price"} value={priceText(q)} icon={<Wallet strokeWidth={1.8} />} onReset={() => set({ min: 0, max: 0 })}>
        <PricePanel {...p} />
      </Pop>
      <Pop className={className} label="Area size" value={sizeText(q)} icon={<Maximize2 strokeWidth={1.8} />} onReset={() => set({ amin: 0, amax: 0 })} align="right">
        <SizePanel {...p} />
      </Pop>
      {hasRooms(q.type) && (
        <Pop className={className} label="Beds & baths" value={bedsText(q)} icon={<BedDouble strokeWidth={1.8} />} onReset={() => set(ROOMS_OFF)} align="right">
          <RoomsPanel {...p} />
        </Pop>
      )}
      {plots && (
        <Pop className={className} label="Ballot & payment" value={plotText(q)} icon={<FileCheck2 strokeWidth={1.8} />} width={380} onReset={() => set(PLOT_OFF)} align="right">
          <PlotPanel {...p} />
        </Pop>
      )}
      {!basic && <button type="button" onClick={() => setMore(true)} aria-haspopup="dialog" className={`flex h-[42px] items-center justify-center gap-[8px] rounded-[10px] border px-[12px] text-[13.5px] whitespace-nowrap transition ${extra ? "border-brand-400 bg-brand-50 font-medium text-brand-700" : "border-[#d9e1ec] bg-white text-ink hover:border-brand-400"}`}>
        <SlidersHorizontal className="size-[16px]" strokeWidth={1.8} /> More filters{extra > 0 && <Count n={extra} />}
      </button>}
      {more && (
        <Sheet title="More filters" onClose={() => setMore(false)} footer={<SheetFoot {...p} keep={Object.fromEntries((Object.keys(EMPTY) as (keyof Query)[]).filter((k) => !mine.includes(k)).map((k) => [k, q[k]]))} onDone={() => setMore(false)} />}>
          <MoreParts {...p} />
        </Sheet>
      )}
    </>
  );
}

const Count = ({ n }: { n: number }) => <span className="grid size-[19px] place-items-center rounded-full bg-brand-600 text-[11px] font-semibold text-white tabular-nums">{n}</span>;

/** Opens every filter at once. For phones and narrow screens. */
export function FiltersButton({ className = "", onDone, ...p }: FilterProps & { className?: string; onDone?: () => void }) {
  const [open, setOpen] = useState(false);
  const n = active(p.q, { city: p.q.city, area: p.q.area }).length;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" className={`flex h-[44px] items-center justify-center gap-[8px] rounded-[10px] border border-[#d9e1ec] bg-white px-[15px] text-[14px] font-medium text-ink transition hover:border-brand-400 ${className}`}>
        <SlidersHorizontal className="size-[17px]" strokeWidth={1.8} /> Filters{n > 0 && <Count n={n} />}
      </button>
      {open && <AllFilters {...p} onClose={() => setOpen(false)} onDone={() => (setOpen(false), onDone?.())} />}
    </>
  );
}
