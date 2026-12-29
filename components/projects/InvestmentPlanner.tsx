"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import { requestContact } from "@/components/LeadGate";
import { Dropdown } from "@/components/ui/Dropdown";
import { Choice, FIELD, Labelled } from "@/components/ui/Field";
import { TownSelect } from "@/components/ui/TownSelect";
import { projectPath, projects } from "@/lib/projects";
import { pkr } from "@/lib/rates";
import { EMPTY, closestTo, findPlaces, hasHomes, placeAt, search, searchHref } from "@/lib/search";
import { townName } from "@/lib/towns";

const TYPES = ["Any", "Plot", "Flat", "House"] as const;
type Type = (typeof TYPES)[number];
const typeOf = (unit: string): Type => (/plot/i.test(unit) ? "Plot" : /villa|house/i.test(unit) ? "House" : "Flat");
const slugOf: Record<Type, string> = { Any: "", Plot: "plot", Flat: "flat", House: "house" };

type Fit = { id: string; name: string; sub: string; what: string; img: string; href: string; price: number; down: number; monthly: number; months: number; okDown: boolean; okMonthly: boolean; gap: number };
const fit = (cash: number, most: number, x: Omit<Fit, "okDown" | "okMonthly" | "gap">): Fit => ({ ...x, okDown: x.down <= cash, okMonthly: x.monthly <= most, gap: Math.max(1, x.down / cash) * Math.max(1, x.monthly / most) });
const byGap = (a: Fit, b: Fit) => a.gap - b.gap || b.price - a.price;

/** The easiest unit to pay for in each approved project. */
const inProjects = (cash: number, most: number, city: string, type: Type) =>
  projects
    .filter((p) => p.approved && (!city || p.city === city))
    .flatMap((p) => {
      const units = p.plans
        .filter((u) => type === "Any" || typeOf(u.unit) === type)
        .map((u) => {
          const down = (u.price * p.downPct) / 100;
          return fit(cash, most, { id: p.id, name: p.name, sub: `${p.location} · by ${p.developer}`, what: u.unit, img: p.img, href: projectPath(p), price: u.price, down, monthly: (u.price - down) / (p.years * 12), months: p.years * 12 });
        });
      return units.sort(byGap).slice(0, 1);
    })
    .sort(byGap);

/** Plots and homes sold on instalments in the city or society asked for. */
const inListings = (cash: number, most: number, city: string, area: string, type: Type) =>
  search("buy", { ...EMPTY, city, area, type: slugOf[type], pay: "installments" })
    .flatMap((l) => (l.plan ? [fit(cash, most, { id: l.id, name: l.title, sub: `${l.block}, ${l.society}, ${l.city}`, what: l.area, img: l.img, href: l.path, price: l.price, ...l.plan })] : []))
    .sort(byGap);

/** Where you want to invest and what you can pay; what that covers is on the right. */
export function InvestmentPlanner() {
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [cash, setCash] = useState(4_000_000);
  const [monthly, setMonthly] = useState(400_000);
  const [type, setType] = useState<Type>("Any");
  const place = placeAt(city, area);
  const cityName = townName(city);
  const where = place ? `${place.name}${place.name.includes(place.cityName) ? "" : `, ${place.cityName}`}` : (cityName ?? "Pakistan");
  const societies = useMemo(() => (hasHomes(city) ? findPlaces("", city, 200).map((p) => ({ value: p.value, label: p.label, hint: p.note })) : []), [city]);
  const homes = useMemo(() => inListings(cash, monthly, city, area, type), [cash, monthly, city, area, type]);
  const built = useMemo(() => inProjects(cash, monthly, cityName ?? "", type), [cash, monthly, cityName, type]);
  const ok = (f: Fit) => f.okDown && f.okMonthly;
  const fits = homes.filter(ok);
  const projectFits = built.filter(ok);
  const close = [...homes, ...built].filter((f) => !ok(f)).sort(byGap).slice(0, 3);
  const n = fits.length + projectFits.length;

  return (
    <div className="grid grid-cols-1 items-start gap-[22px] lg:grid-cols-[350px_minmax(0,1fr)] lg:gap-[36px]">
      <section className="space-y-[20px] rounded-[18px] border border-line p-[18px] lg:sticky lg:top-[104px] lg:p-[24px]" aria-label="Your investment">
        <Labelled label="Which city?">
          <TownSelect first="Any city" value={city} onChange={(c) => (setCity(c), setArea(""))} />
        </Labelled>
        {societies.length > 0 && (
          <Labelled label="Which society?">
            <Dropdown label="Society" find="Type a society" buttonClass={`${FIELD} flex items-center gap-[8px] text-left`} value={area} onChange={setArea} options={[{ value: "", label: `Anywhere in ${cityName}` }, ...societies]} />
          </Labelled>
        )}
        <Labelled label="What would you like to buy?">
          <Choice options={TYPES} value={type} onChange={setType} />
        </Labelled>
        <Money id="cash" label="I can pay now" value={cash} onChange={setCash} min={500_000} max={20_000_000} step={250_000} />
        <Money id="monthly" label="I can pay each month" value={monthly} onChange={setMonthly} min={25_000} max={1_500_000} step={25_000} />
      </section>

      <div aria-live="polite">
        <h2 className="font-display text-[21px] leading-tight font-bold text-ink lg:text-[25px]">{n ? `${n} ${n === 1 ? "choice" : "choices"} in ${where}` : `Nothing on instalments in ${where} fits yet`}</h2>
        {!n && <p className="mt-[6px] text-[14.5px] text-muted">{close.length ? "These come closest. Try paying a little more now, or each month." : city && !hasHomes(city) ? `We have no property in ${cityName} yet. These cities are the closest.` : "Try another society or type."}</p>}
        {!n && city && !hasHomes(city) && (
          <div className="mt-[14px] flex flex-wrap gap-[8px]">
            {closestTo(city).map((c) => (
              <button key={c.slug} type="button" onClick={() => setCity(c.slug)} className="h-[40px] rounded-full border border-line px-[16px] text-[14px] text-ink transition hover:border-brand-400">
                {c.name} <span className="text-[12.5px] text-muted">{c.km} km</span>
              </button>
            ))}
          </div>
        )}
        <Group title="Plots and homes on instalments" all={fits} most={4} more={searchHref("buy", { city, area, type: slugOf[type], pay: "installments", down: cash, monthly })} />
        <Group title={place ? `New projects in ${place.cityName}` : "New projects"} all={projectFits} most={6} />
        <Group title="Just out of reach" all={close} most={3} />
        <div className="mt-[22px] flex flex-wrap items-center gap-x-[22px] gap-y-[12px] rounded-[16px] bg-[#EAF4FF] px-[18px] py-[16px]">
          <p className="min-w-[220px] flex-1 text-[14.5px] text-ink">Want someone to go through it with you? We check the papers and the payment plan first.</p>
          <button type="button" onClick={() => requestContact({ id: "plan", agency: "Zamulk", title: `Investing in ${where}${type === "Any" ? "" : `, ${type.toLowerCase()}`}: ${pkr(cash)} now, ${pkr(monthly)} a month`, via: "whatsapp" })} className="btn-primary h-[44px] rounded-[11px] px-[20px] text-[14px] font-semibold">
            Ask on WhatsApp
          </button>
        </div>
        <Link href={searchHref("buy", { city, area, type: slugOf[type], max: cash })} className="mt-[14px] inline-flex items-center gap-[6px] text-[14px] font-medium text-brand-600 hover:underline">
          Or see what {pkr(cash)} buys outright in {where} <ArrowRight className="size-[15px]" />
        </Link>
      </div>
    </div>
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

function Group({ title, all, most, more }: { title: string; all: Fit[]; most: number; more?: string }) {
  if (!all.length) return null;
  return (
    <section className="mt-[20px]">
      <div className="flex items-baseline justify-between gap-[12px]">
        <h3 className="text-[16px] font-semibold text-ink">{title}</h3>
        {more && all.length > most && (
          <Link href={more} className="shrink-0 text-[14px] font-medium text-brand-600 hover:underline">
            See all {all.length}
          </Link>
        )}
      </div>
      <ul className="mt-[10px] space-y-[10px]">
        {all.slice(0, most).map((f) => (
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
                <Part ok={f.okDown} v={f.down} label="now" />
                <Part ok={f.okMonthly} v={f.monthly} label={`a month for ${f.months} months`} />
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Part({ ok, v, label }: { ok: boolean; v: number; label: string }) {
  return (
    <span className="flex items-center gap-[6px]">
      {ok ? <Check className="size-[15px] shrink-0 text-verified-dark" strokeWidth={2.6} aria-label="Within reach" /> : <X className="size-[15px] shrink-0 text-[#b42318]" strokeWidth={2.4} aria-label="Above what you can pay" />}
      <span>
        <b className="font-semibold tabular-nums">{pkr(v)}</b> {label}
      </span>
    </span>
  );
}
