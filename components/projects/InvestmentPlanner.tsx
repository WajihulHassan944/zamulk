"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { BadgeCheck, Building2, Check, MapPin, X } from "lucide-react";
import { requestContact } from "@/components/LeadGate";
import { Dropdown } from "@/components/ui/Dropdown";
import { projectPath, projects, type Project } from "@/lib/projects";
import { pkr } from "@/lib/rates";

const CITIES = [{ value: "", label: "Any city" }, ...[...new Set(projects.map((p) => p.city))].map((c) => ({ value: c as string, label: c as string }))];
const TYPES = [{ value: "", label: "Any type" }, { value: "Plot", label: "Plot" }, { value: "Apartment", label: "Apartment" }, { value: "Villa", label: "Villa" }];
const typeOf = (unit: string) => (/plot/i.test(unit) ? "Plot" : /villa|house/i.test(unit) ? "Villa" : "Apartment");

type Fit = { p: Project; unit: string; price: number; down: number; monthly: number; okDown: boolean; okMonthly: boolean; gap: number };

/** The cheapest-to-reach unit in each project, those you can afford first. */
function rank(cash: number, monthlyMax: number, city: string, type: string): Fit[] {
  return projects
    .filter((p) => p.approved)
    .filter((p) => !city || p.city === city)
    .flatMap((p) => {
      const units = p.plans
        .filter((u) => !type || typeOf(u.unit) === type)
        .map((u) => {
          const down = (u.price * p.downPct) / 100;
          const monthly = (u.price - down) / (p.years * 12);
          return { p, unit: u.unit, price: u.price, down, monthly, okDown: down <= cash, okMonthly: monthly <= monthlyMax, gap: Math.max(1, down / cash) * Math.max(1, monthly / monthlyMax) };
        })
        .sort((a, b) => a.gap - b.gap || b.price - a.price);
      return units.slice(0, 1);
    })
    .sort((a, b) => a.gap - b.gap || b.price - a.price);
}

/** Say what you can pay now and each month; see which approved projects that covers. */
export function InvestmentPlanner() {
  const [cash, setCash] = useState(4_000_000);
  const [monthly, setMonthly] = useState(400_000);
  const [city, setCity] = useState("");
  const [type, setType] = useState("");
  const all = useMemo(() => rank(cash, monthly, city, type), [cash, monthly, city, type]);
  const fits = all.filter((f) => f.okDown && f.okMonthly);
  const close = all.filter((f) => !(f.okDown && f.okMonthly));

  return (
    <div className="grid items-start gap-[20px] lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-[36px]">
      <section className="space-y-[20px] rounded-[18px] border border-line p-[18px] lg:sticky lg:top-[104px] lg:p-[24px]" aria-label="What you can pay">
        <Money id="cash" label="I can pay now" value={cash} onChange={setCash} min={500_000} max={20_000_000} step={250_000} />
        <Money id="monthly" label="I can pay each month" value={monthly} onChange={setMonthly} min={25_000} max={1_500_000} step={25_000} />
        <div className="grid grid-cols-2 gap-[10px] lg:grid-cols-1">
          <div>
            <div className="mb-[7px] text-[13.5px] font-medium text-ink">City</div>
            <Dropdown label="City" value={city} onChange={setCity} icon={<MapPin className="size-[16px]" />} options={CITIES} />
          </div>
          <div>
            <div className="mb-[7px] text-[13.5px] font-medium text-ink">Type</div>
            <Dropdown label="Type" value={type} onChange={setType} icon={<Building2 className="size-[16px]" />} options={TYPES} align="right" />
          </div>
        </div>
      </section>

      <div aria-live="polite">
        <h2 className="font-display text-[21px] font-bold text-ink lg:text-[25px]">{fits.length ? `${fits.length} ${fits.length === 1 ? "project fits" : "projects fit"} what you can pay` : "Nothing fits yet"}</h2>
        {!fits.length && <p className="mt-[6px] text-[14.5px] text-muted">{close.length ? "These come closest. Try paying a little more now, or each month." : "We have no projects like that right now. Try another city or type."}</p>}
        <div className="mt-[16px] space-y-[14px]">
          {fits.map((f) => <Result key={f.p.id} f={f} />)}
          {fits.length > 0 && close.length > 0 && <h3 className="pt-[12px] text-[17px] font-semibold text-ink">Just out of reach</h3>}
          {close.slice(0, 3).map((f) => <Result key={f.p.id} f={f} />)}
        </div>
      </div>
    </div>
  );
}

function Money({ id, label, value, onChange, min, max, step }: { id: string; label: string; value: number; onChange: (n: number) => void; min: number; max: number; step: number }) {
  return (
    <div>
      <label htmlFor={id} className="text-[13.5px] font-medium text-ink">{label}</label>
      <output htmlFor={id} className="font-display block text-[24px] leading-tight font-bold text-brand-600 tabular-nums">{pkr(value)}</output>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} aria-valuetext={pkr(value)} className="budget-range mt-[12px] block w-full" style={{ ["--p" as string]: `${((value - min) / (max - min)) * 100}%` }} />
    </div>
  );
}

function Result({ f }: { f: Fit }) {
  const { p } = f;
  return (
    <article className="flex flex-col overflow-hidden rounded-[18px] border border-line sm:flex-row">
      <Link href={projectPath(p)} className="relative block aspect-[16/9] shrink-0 sm:aspect-auto sm:w-[230px]" aria-label={p.name}>
        <Image src={p.img} alt="" fill sizes="(min-width: 640px) 230px, 100vw" className="object-cover" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col p-[16px] lg:p-[20px]">
        <h3 className="text-[17px] font-semibold text-ink"><Link href={projectPath(p)} className="hover:text-brand-600">{p.name}</Link></h3>
        <p className="mt-[2px] text-[13.5px] text-muted">{p.location} · {p.status}</p>
        <p className="mt-[8px] text-[14.5px] text-ink">{f.unit}, <b className="font-semibold">{pkr(f.price)}</b></p>
        <ul className="mt-[10px] grid gap-[7px] text-[14px] sm:grid-cols-2">
          {([["now", f.down, f.okDown], ["a month", f.monthly, f.okMonthly]] as const).map(([l, v, ok]) => (
            <li key={l} className="flex items-center gap-[7px] text-ink">
              {ok ? <Check className="size-[16px] shrink-0 text-verified-dark" strokeWidth={2.6} aria-label="Within reach" /> : <X className="size-[16px] shrink-0 text-[#b42318]" strokeWidth={2.4} aria-label="Above what you can pay" />}
              <span><b className="font-semibold tabular-nums">{pkr(v)}</b> {l}</span>
            </li>
          ))}
        </ul>
        <div className="mt-[14px] flex flex-wrap items-center justify-between gap-[10px]">
          <span className="flex items-center gap-[6px] text-[13px] text-muted"><BadgeCheck className="size-[16px] text-verified-dark" /> NOC checked · {p.years} year plan</span>
          <button onClick={() => requestContact({ id: p.id, agency: "Zamulk", title: `${f.unit}, ${p.name}`, via: "whatsapp" })} className="btn-primary h-[40px] rounded-[10px] px-[18px] text-[13.5px] font-semibold">Ask on WhatsApp</button>
        </div>
      </div>
    </article>
  );
}
