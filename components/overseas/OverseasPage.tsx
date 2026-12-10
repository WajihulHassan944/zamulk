"use client";

import Image from "next/image";
import {
  ArrowRight,
  BadgeCheck,
  Camera,
  CalendarDays,
  CalendarCheck,
  ClipboardList,
  CreditCard,
  Crown,
  FileText,
  Hammer,
  HardHat,
  Home,
  Landmark,
  Receipt,
  Scale,
  Star,
  UserCheck,
  Video,
  Wallet,
} from "lucide-react";
import { useEffect, useState } from "react";
import { WhatsAppIcon } from "../icons";
import { delay } from "../motion-utils";
import { MotionRoot } from "../Motion";
import { useTween } from "../ui/useTween";
import { SampleReport } from "./SampleReport";

const CITIES = [
  { id: "dxb", city: "Dubai", tz: "Asia/Dubai", flag: "ae" },
  { id: "lon", city: "London", tz: "Europe/London", flag: "gb" },
  { id: "ruh", city: "Riyadh", tz: "Asia/Riyadh", flag: "sa" },
  { id: "yyz", city: "Toronto", tz: "America/Toronto", flag: "ca" },
] as const;

/** PKR per unit of each currency (indicative, for display only). */
const FX = { PKR: 1, AED: 75, GBP: 355, USD: 280, SAR: 74 } as const;
type Cur = keyof typeof FX;

const PACKAGES = [
  { icon: Home, name: "One-time inspection", sub: "A complete on-site check with photos, video and a condition report.", pkr: 6000, per: "", cta: "Book inspection" },
  { icon: CalendarCheck, name: "Quarterly care", sub: "Four visits a year with dated reports and a WhatsApp update after each.", pkr: 15000, per: "/ quarter", cta: "Start quarterly care", popular: true },
  { icon: Crown, name: "Full management", sub: "Rent collection, tenant vetting, bill payments, maintenance and full reporting.", pkr: 0, per: "", cta: "Talk to our team" },
];

const SERVICES = [
  { icon: UserCheck, t: "Tenant vetting", s: "CNIC, employer and reference checks." },
  { icon: Wallet, t: "Rent collection", s: "Paid to your account every month." },
  { icon: Receipt, t: "Bill payments", s: "Electricity, gas and society dues." },
  { icon: Hammer, t: "Maintenance & repairs", s: "Vetted plumbers, painters, electricians." },
  { icon: Scale, t: "Legal / transfer help", s: "Transfers, NOCs and power of attorney." },
  { icon: Landmark, t: "Sell or rent out", s: "Listed with verified agents, reported to you." },
];

const REVIEWS = [
  { img: "/img/broker-3.jpg", flag: "ae", q: "The inspection report was detailed and on time. I now manage my house in Bahria Town from Dubai with complete peace of mind.", n: "Usman Ali", c: "Dubai, UAE" },
  { img: "/img/broker-5.jpg", flag: "gb", q: "They found a small leak before it became a big issue and got it fixed quickly. Very professional team.", n: "Ayesha Khan", c: "Manchester, UK" },
  { img: "/img/broker-6.jpg", flag: "sa", q: "Quarterly care for my Islamabad house has been excellent. The updates are clear and always on time.", n: "Bilal Mahmood", c: "Riyadh, KSA" },
  { img: "/img/broker-4.jpg", flag: "ca", q: "Clear communication throughout. They handled a tenant change, bills and maintenance smoothly in Rawalpindi.", n: "Faisal Raza", c: "Toronto, Canada" },
];

export function OverseasPage() {
  const [cur, setCur] = useState<Cur>("PKR");
  return (
    <main className="pb-[30px]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[linear-gradient(100deg,#f7faff_0%,#eef5fe_55%,#e3eefc_100%)]">
        <div className="relative mx-auto flex max-w-[1440px] flex-col px-[18px] pt-[28px] pb-[30px] sm:px-[32px] lg:h-[420px] lg:flex-row lg:items-center lg:px-[44px] lg:py-0">
          <div className="relative z-10 w-full lg:w-[470px] xl:w-[600px]">
            <div className="hero-rise flex items-center gap-[10px] text-[12px] font-bold tracking-[0.16em] text-brand-600">
              <span className="h-[2px] w-[26px] rounded bg-brand-600" /> FOR OVERSEAS PAKISTANIS
            </div>
            <h1 className="font-display mt-[12px] text-[30px] leading-[1.08] font-extrabold text-ink sm:text-[38px] xl:text-[46px] xl:leading-[1.06]">
              <span className="mask-line">
                <span>Your property, checked</span>
              </span>
              <span className="mask-line">
                <span style={{ animationDelay: "0.1s" }}>
                  by <span className="text-brand-600">people you trust.</span>
                </span>
              </span>
            </h1>
            <p className="hero-rise mt-[14px] max-w-[520px] text-[14px] lg:text-[15.5px] leading-relaxed text-[#3d4b60]" style={{ animationDelay: "0.25s" }}>
              Inspections, rent management and on-ground support in Pakistan, so you can invest, rent or sell with peace of mind from anywhere in the world.
            </p>
            <div className="hero-rise mt-[20px] flex flex-wrap gap-[10px] lg:mt-[22px] lg:gap-[12px]" style={{ animationDelay: "0.35s" }}>
              <a href="#packages" className="btn-primary flex h-[48px] items-center gap-[10px] rounded-[12px] px-[22px] text-[15px] font-semibold">
                Book an inspection <ArrowRight className="size-[17px]" />
              </a>
              <a href="#report" className="flex h-[48px] items-center gap-[10px] rounded-[12px] border border-line bg-white px-[20px] text-[15px] font-semibold text-ink transition hover:border-brand-400">
                <CalendarDays className="size-[18px] text-brand-600" /> See a sample report
              </a>
            </div>
            <div className="hero-rise mt-[18px] flex flex-wrap items-center gap-x-[16px] gap-y-[8px] text-[12.5px] text-ink lg:mt-[20px] lg:text-[13px]" style={{ animationDelay: "0.45s" }}>
              {[
                [Camera, "Dated photo reports"],
                [Video, "Live video walkthrough"],
                [CreditCard, "Pay in AED / GBP / USD"],
              ].map(([I, t], i) => {
                const Icon = I as typeof Camera;
                return (
                  <span key={t as string} className="flex items-center gap-[7px]">
                    {i > 0 && <span className="mr-[9px] hidden h-[14px] w-px bg-line sm:block" />}
                    <Icon className="size-[16px] text-brand-600" /> {t as string}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Porthole */}
          <div className="porthole hero-settle relative mx-auto mt-[30px] h-[230px] w-full max-w-[400px] !p-[14px] sm:h-[300px] sm:max-w-[480px] lg:absolute lg:top-[22px] lg:right-[60px] lg:mt-0 lg:h-[376px] lg:w-[460px] lg:max-w-none lg:!p-[22px] xl:right-[110px] xl:w-[560px]">
            <div className="porthole-glass">
              <Image src="/img/insp-aerial.jpg" alt="A Pakistani housing society seen from an airplane window" fill priority sizes="560px" className="porthole-img object-cover" />
            </div>
          </div>
          <div className="hero-rise card relative z-10 mx-auto -mt-[34px] flex w-full max-w-[300px] items-center gap-[12px] p-[12px] lg:absolute lg:right-[60px] lg:bottom-[34px] lg:mt-0 lg:w-[300px]" style={{ animationDelay: "0.6s" }}>
            <span className="grid size-[38px] shrink-0 place-items-center rounded-[10px] bg-brand-50 text-brand-600">
              <ClipboardList className="size-[19px]" />
            </span>
            <span className="flex-1">
              <span className="block text-[14px] font-bold text-ink">Inspection report</span>
              <span className="block text-[12px] text-muted">Visited 22 Nov 2026</span>
              <span className="mt-[4px] inline-flex items-center gap-[4px] rounded-full bg-[#e7f7ee] px-[7px] py-[1px] text-[11.5px] font-semibold text-verified-dark">
                <BadgeCheck className="size-[12px]" /> Verified
              </span>
            </span>
            <span className="relative h-[60px] w-[84px] overflow-hidden rounded-[9px]">
              <Image src="/img/inspection-house.jpg" alt="" fill sizes="84px" className="object-cover" />
            </span>
          </div>
        </div>
      </section>

      <DualClock />

      {/* Signature: sample report */}
      <section id="report" className="mx-auto mt-[30px] max-w-[1440px] scroll-mt-[100px] px-[14px] sm:px-[24px] lg:mt-[34px] lg:px-[30px]">
        <div data-reveal className="flex flex-wrap items-end gap-y-[6px]">
          <div>
            <div className="eyebrow flex items-center gap-[10px]">
              <span className="h-[2px] w-[26px] rounded bg-brand-600" /> Interactive sample report
            </div>
            <h2 className="font-display mt-[8px] text-[24px] font-extrabold text-ink lg:text-[30px]">See what you’ll get.</h2>
          </div>
          <p className="mb-[6px] text-[13px] text-muted lg:ml-auto lg:text-[13.5px]">A real inspection flow from a house in Bahria Town, Rawalpindi. Click each step of the visit.</p>
        </div>
        <SampleReport />
      </section>

      {/* How it works */}
      <section data-reveal className="mx-auto mt-[36px] grid max-w-[1440px] grid-cols-1 items-center gap-[16px] px-[14px] sm:px-[24px] lg:mt-[40px] lg:grid-cols-[260px_1fr] lg:gap-[30px] lg:px-[30px]">
        <div>
          <div className="eyebrow flex items-center gap-[10px]">
            <span className="h-[2px] w-[26px] rounded bg-brand-600" /> How it works
          </div>
          <h2 className="font-display mt-[8px] text-[22px] leading-[1.15] font-extrabold text-ink lg:text-[26px]">Simple, reliable and transparent.</h2>
        </div>
        <div className="card relative grid grid-cols-1 gap-[22px] px-[16px] py-[20px] sm:grid-cols-3 sm:gap-[30px] sm:px-[28px] sm:py-[22px]">
          <span aria-hidden="true" className="grow-x absolute max-sm:hidden top-[50px] right-[16%] left-[16%] h-[2px] bg-[repeating-linear-gradient(90deg,#b9d4f6_0_6px,transparent_6px_12px)]" style={delay(200)} />
          {[
            [CalendarDays, "Request visit", "Tell us the property and what you want checked."],
            [HardHat, "We inspect", "Our verified team visits, checks and documents everything."],
            [FileText, "Get a dated photo report", "Photos, video and recommendations on WhatsApp."],
          ].map(([I, t, s], i) => {
            const Icon = I as typeof Home;
            return (
              <div key={t as string} className="child-up relative text-center" style={delay(150 + i * 140)}>
                <span className="relative mx-auto grid size-[56px] place-items-center rounded-full border border-brand-200 bg-white text-brand-600 shadow-soft">
                  <Icon className="size-[24px]" />
                  <span className="absolute -top-[4px] -right-[4px] grid size-[20px] place-items-center rounded-full bg-brand-600 text-[11px] font-bold text-white">{i + 1}</span>
                </span>
                <div className="mt-[10px] text-[15px] font-bold text-ink">{t as string}</div>
                <div className="mx-auto mt-[3px] max-w-[230px] text-[13px] text-muted">{s as string}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Packages */}
      <section id="packages" className="mx-auto mt-[36px] max-w-[1440px] scroll-mt-[100px] px-[14px] sm:px-[24px] lg:mt-[44px] lg:px-[30px]">
        <div data-reveal className="flex flex-wrap items-end gap-y-[12px]">
          <div>
            <div className="eyebrow flex items-center gap-[10px]">
              <span className="h-[2px] w-[26px] rounded bg-brand-600" /> Our packages
            </div>
            <h2 className="font-display mt-[8px] text-[22px] font-extrabold text-ink lg:text-[28px]">Choose the right level of support.</h2>
          </div>
          <div role="radiogroup" aria-label="Currency" className="relative grid h-[40px] grid-cols-5 rounded-[11px] sm:ml-auto border border-line bg-white p-[3px]">
            <span className="seg-thumb absolute top-[3px] bottom-[3px] left-[3px] w-[62px] rounded-[8px]" style={{ transform: `translateX(${(Object.keys(FX) as Cur[]).indexOf(cur) * 62}px)` }} />
            {(Object.keys(FX) as Cur[]).map((c) => (
              <button key={c} role="radio" aria-checked={cur === c} onClick={() => setCur(c)} className={`relative z-10 w-[62px] text-[13px] font-semibold transition-colors ${cur === c ? "text-white" : "text-ink"}`}>
                {c}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-[22px] grid grid-cols-1 gap-[22px] md:grid-cols-3 md:gap-[16px] lg:mt-[18px]">
          {PACKAGES.map((p, i) => (
            <PackageCard key={p.name} p={p} cur={cur} i={i} />
          ))}
        </div>
      </section>

      {/* Services */}
      <section className="mx-auto mt-[36px] grid max-w-[1440px] grid-cols-1 items-center gap-[16px] px-[14px] sm:px-[24px] lg:mt-[40px] lg:grid-cols-[260px_1fr] lg:gap-[30px] lg:px-[30px]">
        <div data-reveal>
          <div className="eyebrow flex items-center gap-[10px]">
            <span className="h-[2px] w-[26px] rounded bg-brand-600" /> Our services
          </div>
          <h2 className="font-display mt-[8px] text-[20px] leading-[1.15] font-extrabold text-ink lg:text-[24px]">Complete on-ground support for overseas owners.</h2>
        </div>
        <div className="grid grid-cols-2 gap-[10px] sm:grid-cols-3 lg:gap-[12px] xl:grid-cols-6">
          {SERVICES.map((s, i) => (
            <div key={s.t} data-reveal="soft" className="service-tile card group relative overflow-hidden px-[12px] py-[18px] text-center" style={delay(i * 60)}>
              <s.icon className="fx-lift mx-auto size-[28px] text-brand-600" strokeWidth={1.7} />
              <div className="mt-[10px] text-[14px] leading-tight font-bold text-ink">{s.t}</div>
              <div className="service-more text-[12px] leading-snug text-muted">
                <span className="min-h-0 overflow-hidden">{s.s}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Reviews */}
      <section className="mx-auto mt-[36px] max-w-[1440px] px-[14px] sm:px-[24px] lg:mt-[40px] lg:px-[30px]">
        <div data-reveal className="eyebrow flex items-center gap-[10px]">
          <span className="h-[2px] w-[26px] rounded bg-brand-600" /> What overseas owners say
        </div>
        <div className="swipe-row -mx-[14px] mt-[14px] flex gap-[12px] overflow-x-auto px-[14px] pb-[10px] sm:-mx-[24px] sm:px-[24px] lg:mx-0 lg:grid lg:grid-cols-2 lg:gap-[14px] lg:overflow-visible lg:p-0 xl:grid-cols-4">
          {REVIEWS.map((r, i) => (
            <figure key={r.n} data-reveal="soft" className="card hover-lift flex w-[84%] max-w-[340px] shrink-0 gap-[12px] p-[16px] lg:w-auto lg:max-w-none" style={delay(i * 80)}>
              <span className="relative size-[52px] shrink-0">
                <span className="relative block size-full overflow-hidden rounded-full">
                  <Image src={r.img} alt="" fill sizes="52px" className="object-cover" />
                </span>
                <Flag code={r.flag} className="absolute -right-[3px] -bottom-[3px] size-[20px] rounded-full ring-2 ring-white" />
              </span>
              <div className="flex min-w-0 flex-col">
                <blockquote className="text-[13px] leading-relaxed text-ink">“{r.q}”</blockquote>
                <figcaption className="mt-auto flex items-end pt-[10px]">
                  <span>
                    <span className="block text-[13.5px] font-bold text-ink">{r.n}</span>
                    <span className="block text-[12px] text-muted">{r.c}</span>
                  </span>
                  <span className="ml-auto flex gap-[1px]">
                    {Array.from({ length: 5 }, (_, k) => (
                      <Star key={k} className="size-[12px] fill-[#f5a623] text-[#f5a623]" />
                    ))}
                  </span>
                </figcaption>
              </div>
            </figure>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto mt-[36px] max-w-[1440px] px-[14px] sm:px-[24px] lg:px-[30px]">
        <div data-reveal="soft" className="studio relative flex flex-col items-start gap-[16px] overflow-hidden rounded-[20px] px-[18px] py-[24px] text-white sm:px-[32px] xl:h-[130px] xl:flex-row xl:items-center xl:gap-0 xl:py-0 xl:pr-[40px] xl:pl-0">
          <span aria-hidden="true" className="cta-sweep pointer-events-none absolute inset-0 bg-[linear-gradient(100deg,transparent_30%,rgba(255,255,255,0.14)_50%,transparent_70%)]" />
          <div className="relative hidden h-full w-[260px] shrink-0 xl:block [mask-image:linear-gradient(90deg,black_55%,transparent)]">
            <Image src="/img/hero-villa.jpg" alt="" fill sizes="260px" className="object-cover" />
          </div>
          <div className="xl:ml-[10px]">
            <h2 className="font-display text-[22px] font-extrabold xl:text-[26px]">Living abroad? Let us be your eyes on the ground.</h2>
            <p className="mt-[4px] text-[14px] text-white/80 xl:text-[15px]">Book an inspection or get a custom management plan today.</p>
          </div>
          <div className="flex flex-wrap gap-[10px] xl:ml-auto xl:gap-[12px]">
            <a href="#packages" className="btn-primary flex h-[46px] items-center gap-[8px] rounded-[12px] px-[20px] text-[14.5px] font-semibold whitespace-nowrap">
              Book an inspection <ArrowRight className="size-[16px]" />
            </a>
            <a href="#packages" className="flex h-[46px] items-center gap-[8px] rounded-[12px] bg-white px-[20px] text-[14.5px] font-semibold whitespace-nowrap text-ink transition hover:bg-brand-50">
              <WhatsAppIcon className="size-[17px] text-[#1faa53]" /> Talk to our team
            </a>
          </div>
        </div>
      </section>
      <MotionRoot />
    </main>
  );
}

function PackageCard({ p, cur, i }: { p: (typeof PACKAGES)[number]; cur: Cur; i: number }) {
  const v = useTween(p.pkr / FX[cur], 450);
  const fmt = (n: number) => (cur === "PKR" ? Math.round(n).toLocaleString("en-IN") : Math.round(n).toLocaleString("en-US"));
  return (
    <div data-reveal style={delay(i * 90)} className={`plan relative flex flex-col rounded-[18px] border bg-white p-[20px] ${p.popular ? "plan--popular border-brand-400" : "border-line shadow-card"}`}>
      {p.popular && <span className="absolute -top-[12px] left-[20px] rounded-full bg-brand-600 px-[12px] py-[3px] text-[11.5px] font-bold text-white">Most chosen</span>}
      <div className="flex items-center gap-[10px]">
        <span className="grid size-[38px] place-items-center rounded-[11px] bg-brand-50 text-brand-600">
          <p.icon className="size-[19px]" />
        </span>
        <h3 className="text-[17px] font-bold text-ink">{p.name}</h3>
      </div>
      <p className="mt-[8px] text-[13px] text-muted">{p.sub}</p>
      <div className="mt-[14px] flex h-[52px] items-end gap-[6px]">
        {p.pkr ? (
          <>
            <span className="font-display text-[30px] leading-none font-extrabold text-ink tabular-nums">
              {cur} {fmt(v)}
            </span>
            <span className="mb-[3px] text-[13px] text-muted">{p.per}</span>
          </>
        ) : (
          <span className="font-display text-[28px] leading-none font-extrabold text-ink">Custom plan</span>
        )}
      </div>
      <div className="h-[18px] text-[12px] text-muted">{p.pkr && cur !== "PKR" ? `≈ PKR ${p.pkr.toLocaleString("en-IN")} · indicative rate` : p.pkr ? `≈ AED ${Math.round(p.pkr / FX.AED)}` : "Priced per property"}</div>
      <button className={`mt-[16px] h-[42px] rounded-[11px] text-[14px] font-semibold ${p.popular ? "btn-primary" : "border border-brand-200 text-brand-600 transition hover:bg-brand-50"}`}>{p.cta}</button>
    </div>
  );
}

/** Live clocks for the visitor's city and Rawalpindi. Renders after mount so server and client agree. */
function DualClock() {
  const [city, setCity] = useState<(typeof CITIES)[number]["id"]>("dxb");
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = window.setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(t);
  }, []);
  const c = CITIES.find((x) => x.id === city)!;
  const fmt = (tz: string) => (now ? now.toLocaleTimeString("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" }) : "--:--");
  const pkHour = now ? +now.toLocaleString("en-US", { timeZone: "Asia/Karachi", hour: "numeric", hour12: false }) : 12;
  const onSite = pkHour >= 9 && pkHour < 18;

  return (
    <div className="border-y border-line bg-white">
      <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-center gap-x-[22px] gap-y-[10px] px-[14px] py-[12px] text-[13.5px] text-ink lg:h-[64px] lg:flex-nowrap lg:py-0 lg:text-[15px]">
        <div className="flex items-center gap-[4px] rounded-[10px] bg-page p-[3px]">
          {CITIES.map((x) => (
            <button key={x.id} onClick={() => setCity(x.id)} aria-pressed={city === x.id} className={`flex h-[32px] items-center gap-[6px] rounded-[8px] px-[10px] text-[12.5px] font-semibold transition ${city === x.id ? "bg-white text-ink shadow-soft" : "text-muted hover:text-ink"}`}>
              <Flag code={x.flag} className="size-[16px] rounded-full" /> {x.city}
            </button>
          ))}
        </div>
        <span className="flex items-center gap-[8px]">
          <Flag code={c.flag} className="size-[22px] rounded-full" />
          {c.city} <b className="tabular-nums">{fmt(c.tz)}</b>
        </span>
        <span className="hidden h-[24px] w-px bg-line lg:block" />
        <span className="flex flex-wrap items-center justify-center gap-[8px]">
          <Flag code="pk" className="size-[22px] rounded-full" />
          Rawalpindi <b className="tabular-nums">{fmt("Asia/Karachi")}</b>
          <span className="text-muted">·</span>
          {onSite ? (
            <span className="flex items-center gap-[7px] font-medium">
              our team is on site now <span className="live-dot" />
            </span>
          ) : (
            <span className="text-muted">next visits start 9:00 AM PKT</span>
          )}
        </span>
      </div>
    </div>
  );
}

/** Minimal circular flags; emoji flags don't render on Windows. */
function Flag({ code, className = "" }: { code: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 overflow-hidden ${className}`} aria-hidden="true">
      <clipPath id={`f-${code}`}>
        <circle cx="12" cy="12" r="12" />
      </clipPath>
      <g clipPath={`url(#f-${code})`}>
        {code === "pk" && (
          <>
            <rect width="24" height="24" fill="#01411c" />
            <rect width="6" height="24" fill="#fff" />
            <circle cx="15" cy="12" r="5.2" fill="#fff" />
            <circle cx="16.6" cy="10.8" r="4.4" fill="#01411c" />
            <path d="m18.4 8.2.5 1.3 1.4-.1-1.1.9.5 1.3-1.2-.8-1.1.8.4-1.3-1.1-.9h1.4z" fill="#fff" />
          </>
        )}
        {code === "ae" && (
          <>
            <rect width="24" height="8" fill="#00732f" />
            <rect y="8" width="24" height="8" fill="#fff" />
            <rect y="16" width="24" height="8" fill="#000" />
            <rect width="7" height="24" fill="#ff0000" />
          </>
        )}
        {code === "sa" && (
          <>
            <rect width="24" height="24" fill="#006c35" />
            <path d="M6 10.5h12M6 13.2h10" stroke="#fff" strokeWidth="1.2" />
            <path d="M7 16.5h10" stroke="#fff" strokeWidth="0.9" />
          </>
        )}
        {code === "ca" && (
          <>
            <rect width="24" height="24" fill="#fff" />
            <rect width="6" height="24" fill="#d52b1e" />
            <rect x="18" width="6" height="24" fill="#d52b1e" />
            <path d="m12 6 1.2 2.4 1.4-.6-.5 3.3 1.7-1.6.6 1.2 1.6-.3-.9 2.1.8.6-3.3 2.3.3 1.3-2.9-.3V19h-.6v-2.6l-2.9.3.3-1.3-3.3-2.3.8-.6-.9-2.1 1.6.3.6-1.2 1.7 1.6-.5-3.3 1.4.6z" fill="#d52b1e" />
          </>
        )}
        {code === "gb" && (
          <>
            <rect width="24" height="24" fill="#012169" />
            <path d="M0 0 24 24M24 0 0 24" stroke="#fff" strokeWidth="4.5" />
            <path d="M0 0 24 24M24 0 0 24" stroke="#c8102e" strokeWidth="1.5" />
            <path d="M12 0v24M0 12h24" stroke="#fff" strokeWidth="6.5" />
            <path d="M12 0v24M0 12h24" stroke="#c8102e" strokeWidth="3.5" />
          </>
        )}
      </g>
    </svg>
  );
}
