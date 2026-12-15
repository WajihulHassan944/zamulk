"use client";

/**
 * "Plan your investment": the visitor says, in plain sentences, what they can put down, what they can
 * pay each month and for how long. We rank every project's units by how well they fit (shown from 70%
 * up) and, when nothing fits, let them make an offer that the Zamulk team takes to the developer.
 */
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, BadgeCheck, CalendarDays, Check, ChevronDown, CircleAlert, HandCoins, MapPin, Send, ShieldCheck } from "lucide-react";
import { projects, type Project } from "@/lib/projects";
import { formatPKR } from "@/lib/listings";
import { requestContact } from "@/components/LeadGate";
import { shortlist, useShortlist } from "@/lib/shortlist";

const CITIES = ["Any city", "Islamabad", "Rawalpindi", "Lahore"] as const;
const TYPES = ["Anything", "Plot", "Apartment", "Villa"] as const;
const GOALS = ["Rental income", "Capital growth", "To live in"] as const;
const typeOf = (unit: string) => (/plot/i.test(unit) ? "Plot" : /villa|house/i.test(unit) ? "Villa" : "Apartment");

/** A few honest lines per project, the way an advisor would say it. */
const NOTES: Record<string, string> = {
  "parkview-city-2": "Early in the launch, so prices are at their lowest. Possession is a few years away; buy here for growth, not rent.",
  "faisal-hills-residences": "Construction is moving on schedule and the motorway access helps resale. A solid middle-of-the-road pick.",
  "dha-valley-homes": "Ready to move, so rent starts on day one. You pay more upfront for that certainty.",
  "zamulk-heights": "Small launch with a short, clean plan. Good for a first investment if you want monthly payments you won’t feel.",
  "bahria-orchard-villas": "Bigger ticket, but villas here have held value through every slowdown. Plan for the 30% down payment.",
  "capital-greens": "The lowest entry point on Zamulk right now. Short plan, so monthly payments are higher than they look.",
};

type Fit = { p: Project; unit: string; price: number; down: number; monthly: number; months: number; score: number; checks: { ok: boolean; text: string }[] };

function rank(budget: number, cash: number, monthlyCap: number, years: number, city: string, type: string, goal: string): Fit[] {
  const fits: Fit[] = [];
  for (const p of projects) {
    for (const u of p.plans) {
      const down = (u.price * p.downPct) / 100;
      const months = p.years * 12;
      const monthly = (u.price - down) / months;
      const budgetFit = u.price <= budget ? 1 : Math.max(0, 1 - ((u.price - budget) / budget) * 2.5);
      const downFit = Math.min(1, cash / down) ** 0.7;
      const monthFit = Math.min(1, monthlyCap / monthly) ** 0.8;
      const tenureFit = p.years <= years ? 1 : Math.max(0.6, 1 - (p.years - years) * 0.15);
      const cityFit = city === "Any city" || p.city === city ? 1 : 0.5;
      const typeFit = type === "Anything" || typeOf(u.unit) === type ? 1 : 0.45;
      const goalFit = goal === "Rental income" ? (p.status === "Ready to move" ? 1 : p.status === "Under construction" ? 0.85 : 0.7) : goal === "Capital growth" ? (p.status === "Launching" ? 1 : 0.85) : p.status === "Ready to move" ? 1 : 0.8;
      const score = Math.round(100 * (budgetFit * 0.24 + downFit * 0.2 + monthFit * 0.24 + tenureFit * 0.07 + cityFit * 0.1 + typeFit * 0.1 + goalFit * 0.05));
      fits.push({
        p,
        unit: u.unit,
        price: u.price,
        down,
        monthly,
        months,
        score,
        checks: [
          { ok: u.price <= budget, text: u.price <= budget ? "Within your budget" : `${formatPKR(u.price - budget, { short: true })} over your budget` },
          { ok: cash >= down, text: cash >= down ? `Down payment covered (${p.downPct}%)` : `Down payment is ${formatPKR(down, { short: true })}, you have ${formatPKR(cash, { short: true })}` },
          { ok: monthlyCap >= monthly, text: monthlyCap >= monthly ? `Monthly ${formatPKR(monthly, { short: true })} fits your ${formatPKR(monthlyCap, { short: true })}` : `Monthly is ${formatPKR(monthly, { short: true })}, about ${formatPKR(monthly - monthlyCap, { short: true })} more than you planned` },
        ],
      });
    }
  }
  // best unit per project
  const best = new Map<string, Fit>();
  for (const f of fits) if (!best.has(f.p.id) || best.get(f.p.id)!.score < f.score) best.set(f.p.id, f);
  return [...best.values()].sort((a, b) => b.score - a.score);
}

/** Lakh/crore slider that reads like money, not a number. */
function Money({ id, value, onChange, min, max, step }: { id: string; value: number; onChange: (n: number) => void; min: number; max: number; step: number }) {
  return (
    <span className="inline-flex flex-col align-middle">
      <span className="font-display rounded-[10px] border-b-2 border-dashed border-brand-400 px-[4px] text-[22px] font-extrabold text-brand-700 tabular-nums lg:text-[26px]">{formatPKR(value, { short: true })}</span>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} className="mt-[4px] w-[180px] accent-brand-600" aria-label={id} />
    </span>
  );
}

function Pick<T extends string>({ value, options, onChange, label }: { value: T; options: readonly T[]; onChange: (v: T) => void; label: string }) {
  return (
    <span className="relative inline-flex items-center align-middle">
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value as T)} className="font-display cursor-pointer appearance-none [field-sizing:content] rounded-[10px] border-b-2 border-dashed border-brand-400 bg-transparent py-[2px] pr-[26px] pl-[4px] text-[22px] font-extrabold text-brand-700 outline-none focus-visible:bg-brand-50 lg:text-[26px]">
        {options.map((o) => (
          <option key={o} value={o}>
            {o.toLowerCase()}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-[4px] size-[16px] text-brand-500" />
    </span>
  );
}

export function InvestmentPlanner() {
  const [budget, setBudget] = useState(20_000_000);
  const [cash, setCash] = useState(4_000_000);
  const [monthly, setMonthly] = useState(400_000);
  const [years, setYears] = useState(3);
  const [city, setCity] = useState<(typeof CITIES)[number]>("Any city");
  const [type, setType] = useState<(typeof TYPES)[number]>("Anything");
  const [goal, setGoal] = useState<(typeof GOALS)[number]>("Capital growth");
  const [open, setOpen] = useState<string | null>(null);
  const [offer, setOffer] = useState(false);

  const ranked = useMemo(() => rank(budget, cash, monthly, years, city, type, goal), [budget, cash, monthly, years, city, type, goal]);
  const matches = ranked.filter((f) => f.score >= 70);
  const closest = ranked[0];

  return (
    <div className="mx-auto max-w-[1180px] px-[18px] sm:px-[32px] lg:px-[44px]">
      {/* the conversation */}
      <section className="card relative overflow-hidden p-[20px] sm:p-[28px]">
        <div className="flex items-center gap-[12px]">
          <span className="relative size-[52px] shrink-0 overflow-hidden rounded-full ring-2 ring-brand-100">
            <Image src="/img/broker-5.jpg" alt="Ayesha Tariq" fill sizes="52px" className="object-cover" />
          </span>
          <div>
            <b className="block text-[15px] text-ink">Ayesha Tariq</b>
            <span className="text-[13px] text-muted">Investment advisor at Zamulk · 9 years in Islamabad and Lahore projects</span>
          </div>
        </div>
        <p className="mt-[14px] max-w-[720px] text-[14.5px] leading-relaxed text-[#3d4b60]">
          “Forget the brochure prices for a minute. Tell me what you can actually put down and what you can comfortably pay each month. I’ll show you the projects that genuinely fit, and be honest about the ones that don’t.”
        </p>

        <div className="mt-[22px] space-y-[16px] text-[18px] leading-[2.1] text-ink lg:text-[21px]">
          <p>
            My total budget is about <Money id="Total budget" value={budget} onChange={setBudget} min={3_000_000} max={60_000_000} step={500_000} />.
          </p>
          <p>
            I can put down <Money id="Down payment" value={cash} onChange={setCash} min={500_000} max={20_000_000} step={250_000} /> now, and pay around{" "}
            <Money id="Monthly installment" value={monthly} onChange={setMonthly} min={50_000} max={2_000_000} step={25_000} /> a month
          </p>
          <p>
            for up to{" "}
            <Pick label="Years" value={String(years) as "1"} options={["1", "2", "3", "4", "5"] as const} onChange={(v) => setYears(+v)} /> {years === 1 ? "year" : "years"}. I’m looking for{" "}
            <Pick label="Property type" value={type} options={TYPES} onChange={setType} /> in <Pick label="City" value={city} options={CITIES} onChange={setCity} />, mainly for <Pick label="Goal" value={goal} options={GOALS} onChange={setGoal} />.
          </p>
        </div>
      </section>

      {/* answers */}
      <section className="mt-[26px]" aria-live="polite">
        <div className="flex flex-wrap items-end justify-between gap-[10px]">
          <div>
            <h2 className="font-display text-[21px] font-extrabold text-ink lg:text-[25px]">
              {matches.length ? `${matches.length} ${matches.length === 1 ? "project fits" : "projects fit"} you` : "Nothing fits closely enough yet"}
            </h2>
            <p className="mt-[3px] text-[13.5px] text-muted">We only show projects that match at least 70% of what you told us. Best unit in each project, ranked.</p>
          </div>
          <span className="flex items-center gap-[6px] text-[12.5px] text-muted">
            <ShieldCheck className="size-[14px] text-verified-dark" /> Every project NOC-checked by Zamulk
          </span>
        </div>

        {matches.length ? (
          <div className="mt-[14px] space-y-[12px]">
            {matches.map((f) => (
              <Result key={f.p.id} f={f} open={open === f.p.id} onToggle={() => setOpen(open === f.p.id ? null : f.p.id)} />
            ))}
          </div>
        ) : (
          <Offer budget={budget} cash={cash} monthly={monthly} years={years} closest={closest} />
        )}
      </section>

      {matches.length > 0 &&
        (offer ? (
          <Offer budget={budget} cash={cash} monthly={monthly} years={years} closest={closest} />
        ) : (
          <p className="mt-[16px] text-center text-[13.5px] text-muted">
            Not seeing the one you want?{" "}
            <button onClick={() => setOffer(true)} className="font-semibold text-brand-600 hover:underline">
              Make an offer to Zamulk instead
            </button>{" "}
            and we’ll take it to the developer.
          </p>
        ))}
    </div>
  );
}

function Ring({ v }: { v: number }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  const col = v >= 90 ? "#16a34a" : v >= 80 ? "#1875E5" : "#d97706";
  return (
    <span className="relative grid size-[58px] shrink-0 place-items-center">
      <svg viewBox="0 0 52 52" className="absolute inset-0 -rotate-90">
        <circle cx="26" cy="26" r={r} fill="none" stroke="#e8eef7" strokeWidth="5" />
        <circle cx="26" cy="26" r={r} fill="none" stroke={col} strokeWidth="5" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v / 100)} className="transition-[stroke-dashoffset] duration-700" />
      </svg>
      <span className="text-center leading-none">
        <b className="block text-[14px] text-ink tabular-nums">{v}%</b>
        <span className="text-[9.5px] font-semibold text-muted uppercase">match</span>
      </span>
    </span>
  );
}

function Result({ f, open, onToggle }: { f: Fit; open: boolean; onToggle: () => void }) {
  const { p } = f;
  const quarters = Math.min(8, f.months / 3);
  return (
    <article className="card overflow-hidden">
      <div className="grid grid-cols-1 gap-[14px] p-[14px] sm:grid-cols-[180px_minmax(0,1fr)] lg:grid-cols-[200px_minmax(0,1fr)_230px]">
        <div className="relative aspect-[16/10] overflow-hidden rounded-[12px] sm:aspect-auto sm:h-full sm:min-h-[130px]">
          <Image src={p.img} alt={p.name} fill sizes="(min-width:640px) 200px, 92vw" className="object-cover" />
          <span className="absolute top-[8px] left-[8px] rounded-full bg-white/92 px-[8px] py-[2px] text-[11.5px] font-bold text-ink">{p.status}</span>
        </div>
        <div className="min-w-0">
          <div className="flex items-start gap-[12px]">
            <Ring v={f.score} />
            <div className="min-w-0">
              <h3 className="text-[15.5px] font-bold text-ink">{p.name}</h3>
              <div className="mt-[1px] flex flex-wrap items-center gap-x-[10px] text-[13px] text-muted">
                <span className="flex items-center gap-[4px]">
                  <MapPin className="size-[13px]" /> {p.location}
                </span>
                <span>by {p.developer}</span>
              </div>
              <div className="mt-[4px] text-[13.5px] text-ink">
                Best fit: <b>{f.unit}</b> at {formatPKR(f.price, { short: true })}
              </div>
            </div>
          </div>
          <ul className="mt-[10px] grid gap-[4px] text-[13px]">
            {f.checks.map((c) => (
              <li key={c.text} className={`flex items-center gap-[6px] ${c.ok ? "text-verified-dark" : "text-[#b45309]"}`}>
                {c.ok ? <Check className="size-[14px]" /> : <CircleAlert className="size-[14px]" />} {c.text}
              </li>
            ))}
          </ul>
          {NOTES[p.id] && (
            <p className="mt-[10px] rounded-[10px] bg-[#fffbeb] px-[10px] py-[7px] text-[13px] leading-relaxed text-[#713f12]">
              <b>Ayesha’s take:</b> {NOTES[p.id]}
            </p>
          )}
        </div>
        <div className="flex flex-col justify-between gap-[10px] rounded-[12px] bg-page p-[12px] sm:col-span-2 lg:col-span-1">
          <dl className="grid grid-cols-3 gap-[6px] text-center lg:grid-cols-1 lg:text-left">
            {[
              ["Down payment", formatPKR(f.down, { short: true })],
              ["Monthly", formatPKR(f.monthly, { short: true })],
              ["Plan length", `${p.years} yr${p.years > 1 ? "s" : ""}`],
            ].map(([k, v]) => (
              <div key={k} className="lg:flex lg:items-baseline lg:justify-between">
                <dt className="text-[12px] text-muted">{k}</dt>
                <dd className="text-[14.5px] font-bold text-ink tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="grid grid-cols-2 gap-[6px]">
            <button onClick={onToggle} aria-expanded={open} className="h-[38px] rounded-[10px] border border-brand-200 bg-white text-[13px] font-semibold text-brand-600 transition hover:bg-brand-50">
              {open ? "Hide plan" : "See plan"}
            </button>
            <button onClick={() => requestContact({ id: p.id, agency: "Ayesha at Zamulk", title: `${f.unit}, ${p.name}`, via: "whatsapp" })} className="btn-primary h-[38px] rounded-[10px] text-[13px] font-semibold">
              Site visit
            </button>
          </div>
        </div>
      </div>
      <div className={`collapse-row ${open ? "is-open" : ""}`}>
        <div className="min-h-0">
          <div className="border-t border-line px-[14px] py-[12px]">
            <div className="flex items-center gap-[6px] text-[13px] font-semibold text-ink">
              <CalendarDays className="size-[14px] text-brand-600" /> How you’d pay for the {f.unit.toLowerCase()}
            </div>
            <ol className="mt-[8px] flex gap-[6px] overflow-x-auto pb-[4px] text-[12.5px]">
              <li className="shrink-0 rounded-[10px] bg-brand-600 px-[10px] py-[7px] text-white">
                <b className="block tabular-nums">{formatPKR(f.down, { short: true })}</b> On booking
              </li>
              {Array.from({ length: quarters }, (_, i) => (
                <li key={i} className="shrink-0 rounded-[10px] bg-page px-[10px] py-[7px] text-ink">
                  <b className="block tabular-nums">{formatPKR(f.monthly * 3, { short: true })}</b> Quarter {i + 1}
                </li>
              ))}
              {f.months / 3 > quarters && (
                <li className="shrink-0 rounded-[10px] bg-page px-[10px] py-[7px] text-muted">
                  <b className="block">+{f.months / 3 - quarters} more</b> quarters
                </li>
              )}
              <li className="shrink-0 rounded-[10px] bg-[#e7f7ee] px-[10px] py-[7px] text-verified-dark">
                <b className="block">Possession</b> {p.status === "Ready to move" ? "Immediate" : `after ${p.years} yrs`}
              </li>
            </ol>
          </div>
        </div>
      </div>
    </article>
  );
}

function Offer({ budget, cash, monthly, years, closest }: { budget: number; cash: number; monthly: number; years: number; closest?: Fit }) {
  const lead = useShortlist().lead;
  const [project, setProject] = useState(closest?.p.id ?? projects[0].id);
  const [price, setPrice] = useState(budget);
  const [name, setName] = useState(lead?.name ?? "");
  const [phone, setPhone] = useState(lead?.phone ?? "");
  const [sent, setSent] = useState(false);
  const [tried, setTried] = useState(false);
  const ok = name.trim().length > 1 && /^(92)?0?3\d{9}$/.test(phone.replace(/\D/g, ""));
  const p = projects.find((x) => x.id === project)!;
  const lo = Math.round((p.from * 0.6) / 100_000) * 100_000;
  const hi = Math.round((p.from * 1.5) / 100_000) * 100_000;
  const offer = Math.min(hi, Math.max(lo, price));

  if (sent)
    return (
      <div className="card pop-in mt-[14px] flex flex-col items-center px-[20px] py-[30px] text-center">
        <span className="grid size-[52px] place-items-center rounded-full bg-[#e7f7ee] text-verified-dark">
          <BadgeCheck className="size-[26px]" />
        </span>
        <h3 className="font-display mt-[12px] text-[20px] font-extrabold text-ink">Your offer is with our team</h3>
        <p className="mt-[6px] max-w-[460px] text-[14px] leading-relaxed text-muted">
          We’ll put your {formatPKR(offer, { short: true })} offer for {p.name} to {p.developer} and come back to you on WhatsApp within 24 hours, whatever their answer.
        </p>
        <Link href="/projects" className="mt-[14px] flex items-center gap-[6px] text-[14px] font-semibold text-brand-600">
          Browse all projects <ArrowRight className="size-[15px]" />
        </Link>
      </div>
    );

  return (
    <div className="mt-[14px] grid grid-cols-1 gap-[14px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="rounded-[18px] bg-[linear-gradient(150deg,#0b1f3a,#14366b)] p-[20px] text-white shadow-float">
        <HandCoins className="size-[28px] text-[#fcd34d]" />
        <h3 className="font-display mt-[10px] text-[21px] font-extrabold">Make an offer to Zamulk</h3>
        <p className="mt-[6px] text-[14px] leading-relaxed text-white/75">
          Developers often move on price or plan for a serious buyer, especially early in a launch. Tell us what works for you; our team takes it to the developer and replies within 24 hours.
        </p>
        <ul className="mt-[14px] space-y-[6px] text-[13.5px] text-white/85">
          <li>Your numbers: {formatPKR(budget, { short: true })} total, {formatPKR(cash, { short: true })} down, {formatPKR(monthly, { short: true })}/month for {years} yrs</li>
          {closest && (
            <li>
              Closest so far: {closest.p.name} at {closest.score}% match
            </li>
          )}
          <li>No fee, no obligation. Your number is never shared with the developer.</li>
        </ul>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setTried(true);
          if (!ok) return;
          shortlist.saveLead({ name: name.trim(), phone: phone.replace(/\D/g, "") });
          shortlist.logLead(project, "offer");
          setSent(true);
        }}
        className="card p-[20px]"
      >
        <label htmlFor="of-project" className="text-[12.5px] font-semibold text-ink">Project</label>
        <select id="of-project" value={project} onChange={(e) => setProject(e.target.value)} className="mt-[5px] h-[44px] w-full rounded-[11px] border border-line bg-white px-[10px] text-[14.5px] outline-none focus:border-brand-500">
          {projects.map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}, {x.city}
            </option>
          ))}
        </select>
        <label htmlFor="of-price" className="mt-[10px] block text-[12.5px] font-semibold text-ink">
          Your offer: <span className="text-brand-700">{formatPKR(offer, { short: true })}</span> <span className="font-normal text-muted">(asking from {formatPKR(p.from, { short: true })})</span>
        </label>
        <input id="of-price" type="range" min={lo} max={hi} step={100_000} value={offer} onChange={(e) => setPrice(+e.target.value)} className="mt-[6px] w-full accent-brand-600" />
        <div className="mt-[10px] grid grid-cols-1 gap-[10px] sm:grid-cols-2">
          <div>
            <label htmlFor="of-name" className="text-[12.5px] font-semibold text-ink">Your name</label>
            <input id="of-name" value={name} onChange={(e) => setName(e.target.value)} className="mt-[5px] h-[44px] w-full rounded-[11px] border border-line px-[12px] text-[14.5px] outline-none focus:border-brand-500" placeholder="e.g. Ali Raza" />
          </div>
          <div>
            <label htmlFor="of-phone" className="text-[12.5px] font-semibold text-ink">WhatsApp number</label>
            <input id="of-phone" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-[5px] h-[44px] w-full rounded-[11px] border border-line px-[12px] text-[14.5px] outline-none focus:border-brand-500" placeholder="0300 1234567" />
          </div>
        </div>
        {tried && !ok && <p className="mt-[6px] text-[12.5px] text-[#dc2626]">Add your name and a Pakistani mobile number.</p>}
        <button className="btn-primary mt-[14px] flex h-[46px] w-full items-center justify-center gap-[8px] rounded-[12px] text-[14.5px] font-semibold">
          <Send className="size-[15px]" /> Send my offer to Zamulk
        </button>
        <p className="mt-[8px] text-center text-[12px] text-muted">Our team informs the developer and replies within 24 hours.</p>
      </form>
    </div>
  );
}
