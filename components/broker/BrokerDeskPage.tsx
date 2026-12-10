"use client";

import Image from "next/image";
import {
  ArrowRight,
  BellRing,
  CalendarDays,
  Check,
  ChevronDown,
  Gift,
  MapPinned,
  Coins,
  Smartphone,
  Star,
  User,
  Users,
  Building2,
  Calculator,
  WifiOff,
} from "lucide-react";
import { useState, type CSSProperties } from "react";
import { WhatsAppIcon } from "../icons";
import { delay } from "../motion-utils";
import { LaptopMockup, PhoneMockup } from "../BrokerDesk";
import { MotionRoot } from "../Motion";
import { useTween } from "../ui/useTween";
import { ProductTour } from "./ProductTour";

const LOGOS = [
  ["Enclave Properties", "/img/agencies/premium-estate.png"],
  ["Sapphire Estate", "/img/agencies/apex-properties.png"],
  ["Grand Associates", "/img/agencies/capital-realtors.png"],
  ["Zenith Links", "/img/agencies/zenith-links.png"],
  ["Bahria Associates", "/img/agencies/bahria-associates.png"],
];

const FEATURES = [
  { icon: WhatsAppIcon, title: "WhatsApp lead capture", sub: "Turn enquiries into tracked leads automatically.", tint: "text-[#1faa53]" },
  { icon: BellRing, title: "Freshness reminders", sub: "Re-confirm your listings and keep them live and trusted.", tint: "text-brand-600" },
  { icon: MapPinned, title: "Society / phase register", sub: "Organise by society, phase, sector and block.", tint: "text-brand-600" },
  { icon: Coins, title: "Commission splits", sub: "Auto-calculate and split commissions with your team.", tint: "text-[#d99a00]" },
  { icon: Users, title: "Role-based access", sub: "Control what each team member can see and do.", tint: "text-brand-600" },
  { icon: WifiOff, title: "Works offline on Android", sub: "Add leads and update listings even with poor internet.", tint: "text-brand-600" },
];

const PLANS = [
  { name: "Solo", icon: User, price: 2500, logins: "1 user login", features: ["Property register", "Leads & deals", "Publish listings", "Basic reports"] },
  { name: "Agency", icon: Users, price: 4000, logins: "Up to 3 user logins", popular: true, features: ["All Solo features", "Team & role management", "WhatsApp lead capture", "Commission splits"] },
  { name: "Agency Pro", icon: Building2, price: 8000, logins: "Up to 8 user logins", features: ["All Agency features", "Advanced reports & exports", "Priority support", "Custom onboarding"] },
];

const FAQ = [
  ["What is Broker Desk and who is it for?", "Broker Desk is Zamulk’s back office for property agencies: your register by society, phase, sector and block, your leads, deals, commissions and listings, all in one place and built for phones first."],
  ["Is there a setup fee?", "Only on the Agency plan: a one-time PKR 5,000 that covers importing your first 50 records and a training session for your team. Solo and Agency Pro have no setup fee."],
  ["Can I add my team members?", "Yes. Agency includes 3 logins and Agency Pro includes 8, each with its own role and permissions."],
  ["Do I need a separate app?", "No. Broker Desk runs in the browser and is designed for Android phones, so your team can start the same day without installing anything."],
];

export function BrokerDeskPage() {
  const [yearly, setYearly] = useState(false);
  const [deals, setDeals] = useState(5);
  const [faq, setFaq] = useState<number | null>(0);
  const commission = deals * 185_000; // 1% of an average PKR 1.85 Crore deal
  const shownCommission = useTween(commission, 450);
  const share = (4000 / commission) * 100;

  return (
    <main className="pb-[30px]">
      {/* Hero */}
      <section className="bd-hero relative overflow-hidden text-white">
        <Image src="/img/broker-neon-bg.jpg" alt="" fill priority sizes="100vw" className="object-cover opacity-55" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#0b1f3a_0%,rgba(11,31,58,0.8)_100%)] lg:bg-[linear-gradient(90deg,#0b1f3a_0%,rgba(11,31,58,0.88)_40%,rgba(11,31,58,0.35)_100%)]" />
        <div className="relative mx-auto flex max-w-[1440px] flex-col px-[18px] pt-[32px] pb-[36px] sm:px-[32px] lg:h-[460px] lg:flex-row lg:items-center lg:px-[44px] lg:py-0">
          <div className="w-full lg:w-[480px] xl:w-[600px]">
            <div className="hero-rise flex items-center gap-[10px] text-[12px] font-bold tracking-[0.16em] text-[#7cc4ff]">
              <span className="h-[2px] w-[26px] rounded bg-[#7cc4ff]" /> BROKER DESK
            </div>
            <h1 className="font-display mt-[12px] text-[32px] leading-[1.06] font-extrabold sm:text-[40px] xl:text-[50px] xl:leading-[1.04]">
              <span className="mask-line">
                <span>Run your agency</span>
              </span>
              <span className="mask-line">
                <span style={{ animationDelay: "0.1s" }}>from your phone.</span>
              </span>
            </h1>
            <p className="hero-rise mt-[14px] max-w-[520px] text-[15px] leading-relaxed lg:text-[17px] text-white/80" style={{ animationDelay: "0.25s" }}>
              Property register, leads, deals &amp; commissions, listings and team: built for Pakistani agencies.
            </p>
            <div className="hero-rise mt-[22px] flex flex-wrap gap-[10px] lg:mt-[24px] lg:gap-[12px]" style={{ animationDelay: "0.35s" }}>
              <a href="#pricing" className="btn-primary flex h-[48px] items-center gap-[10px] rounded-[12px] px-[20px] text-[14.5px] font-semibold lg:h-[50px] lg:px-[24px] lg:text-[15px]">
                Start 14-day free trial <ArrowRight className="size-[17px]" />
              </a>
              <a href="#tour" className="flex h-[48px] items-center gap-[10px] rounded-[12px] bg-white px-[20px] text-[14.5px] lg:h-[50px] lg:px-[22px] lg:text-[15px] font-semibold text-ink transition hover:bg-brand-50">
                <CalendarDays className="size-[18px] text-brand-600" /> Book a demo
              </a>
            </div>
            <div className="hero-rise mt-[20px] flex flex-wrap items-center gap-x-[18px] gap-y-[8px] text-[13px] text-white/80 lg:mt-[22px] lg:text-[14px]" style={{ animationDelay: "0.45s" }}>
              <span className="flex items-center gap-[8px]">
                <Users className="size-[17px]" /> Used by 850+ agencies
              </span>
              <span className="hidden h-[16px] w-px bg-white/30 sm:block" />
              <span className="flex items-center gap-[8px]">
                <Smartphone className="size-[17px]" /> Works great on Android
              </span>
            </div>
          </div>
          <div className="pointer-events-none relative mx-auto mt-[28px] h-[380px] w-[700px] max-sm:hidden max-lg:origin-top max-lg:scale-[0.8] max-lg:-mb-[76px] lg:absolute lg:top-[48px] lg:right-[40px] lg:mt-0 lg:origin-top-right lg:scale-[0.72] xl:scale-100">
            <div className="absolute top-0 left-0 origin-top-left scale-[0.92]">
              <div className="bd-device">
                <LaptopMockup />
              </div>
            </div>
            <div className="absolute right-0 bottom-[10px] origin-bottom-right scale-[0.9]">
              <div className="bd-phone">
                <PhoneMockup />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Logos */}
      <div className="border-b border-line bg-white">
        <div className="swipe-row mx-auto flex h-[72px] max-w-[1380px] items-center gap-[26px] overflow-x-auto px-[16px] lg:h-[84px] lg:gap-[40px] lg:px-[30px]">
          <span className="w-[150px] shrink-0 text-[12.5px] leading-snug font-semibold text-ink lg:w-[170px] lg:text-[13.5px]">Trusted by leading agencies across Pakistan</span>
          <span className="h-[36px] w-px shrink-0 bg-line" />
          {LOGOS.map(([n, src], i) => (
            <span key={n} data-reveal="soft" className="flex shrink-0 items-center gap-[10px] text-[14px] font-bold whitespace-nowrap text-ink/80 lg:flex-1 lg:shrink lg:text-[15px]" style={delay(i * 80)}>
              <Image src={src} alt="" width={30} height={30} className="h-[28px] w-auto object-contain grayscale-[0.3]" /> {n}
            </span>
          ))}
        </div>
      </div>

      <ProductTour />

      {/* Features */}
      <section className="mx-auto mt-[30px] grid max-w-[1440px] grid-cols-2 gap-[10px] px-[14px] sm:grid-cols-3 sm:px-[24px] lg:gap-[14px] lg:px-[30px] xl:grid-cols-6">
        {FEATURES.map((f, i) => (
          <div key={f.title} data-reveal="soft" className="card hover-lift group px-[16px] py-[18px] text-center" style={delay(i * 60)}>
            <span className={`fx-lift mx-auto grid size-[46px] place-items-center rounded-[13px] bg-brand-50 ${f.tint}`}>
              <f.icon className="size-[23px]" />
            </span>
            <div className="mt-[12px] text-[14.5px] font-bold text-ink">{f.title}</div>
            <div className="mt-[4px] text-[12.5px] leading-snug text-muted">{f.sub}</div>
          </div>
        ))}
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto mt-[40px] grid max-w-[1440px] scroll-mt-[100px] grid-cols-1 items-start gap-[20px] px-[14px] sm:px-[24px] lg:grid-cols-[1fr_300px] lg:px-[30px] xl:mt-[46px] xl:grid-cols-[250px_1fr_300px]">
        <div data-reveal>
          <div className="eyebrow flex items-center gap-[10px]">
            <span className="h-[2px] w-[26px] rounded bg-brand-600" /> Pricing
          </div>
          <h2 className="font-display mt-[8px] text-[24px] leading-[1.12] font-extrabold text-ink xl:text-[30px]">Simple, transparent plans for every agency.</h2>
          <p className="mt-[10px] text-[14px] text-muted">Choose a plan that fits your team and grow with Zamulk. Every plan starts with a 14-day free trial.</p>
          <div className="relative mt-[18px] grid h-[42px] w-[230px] grid-cols-2 rounded-[11px] border border-line bg-white p-[3px]">
            <span className="seg-thumb absolute top-[3px] bottom-[3px] left-[3px] w-[calc(50%-3px)] rounded-[8px]" style={{ transform: yearly ? "translateX(100%)" : "none" }} />
            <button onClick={() => setYearly(false)} aria-pressed={!yearly} className={`relative z-10 text-[13.5px] font-semibold ${!yearly ? "text-white" : "text-ink"}`}>
              Monthly
            </button>
            <button onClick={() => setYearly(true)} aria-pressed={yearly} className={`relative z-10 text-[13.5px] font-semibold ${yearly ? "text-white" : "text-ink"}`}>
              Yearly
            </button>
          </div>
          <span className="mt-[8px] inline-flex rounded-full bg-[#e7f7ee] px-[9px] py-[2px] text-[12px] font-semibold text-verified-dark">Yearly: 2 months free</span>
        </div>

        <div className="grid grid-cols-1 gap-[22px] pt-[6px] sm:grid-cols-3 sm:gap-[14px] lg:col-span-2 xl:col-span-1 xl:pt-0">
          {PLANS.map((p, i) => (
            <PlanCard key={p.name} plan={p} yearly={yearly} i={i} />
          ))}
        </div>

        <div data-reveal className="card px-[20px] py-[18px]">
          <div className="flex items-center gap-[10px]">
            <Calculator className="size-[20px] text-brand-600" />
            <h3 className="text-[17px] font-bold text-ink">ROI calculator</h3>
          </div>
          <p className="mt-[4px] text-[12.5px] text-muted">See how quickly Broker Desk pays for itself.</p>
          <div className="mt-[16px] flex items-center justify-between text-[13px]">
            <span className="font-semibold text-ink">Deals per month</span>
            <span className="grid h-[30px] min-w-[40px] place-items-center rounded-[8px] border border-line px-[8px] font-bold text-ink tabular-nums">{deals}</span>
          </div>
          <input type="range" min={1} max={20} value={deals} onChange={(e) => setDeals(+e.target.value)} aria-label="Deals per month" className="range-blue mt-[10px] w-full" style={{ "--p": `${((deals - 1) / 19) * 100}%` } as CSSProperties} />
          <div className="mt-[16px] rounded-[12px] bg-page p-[12px]">
            <div className="text-[12px] text-muted">Monthly commission (1% of avg. PKR 1.85 Cr)</div>
            <div className="font-display text-[20px] font-extrabold text-ink tabular-nums">PKR {Math.round(shownCommission).toLocaleString("en-IN")}</div>
          </div>
          <div className="mt-[10px] rounded-[12px] border border-[#cfeedd] bg-[#eefaf3] p-[12px]">
            <div className="text-[12px] text-ink/80">Agency plan costs just</div>
            <div className="font-display text-[26px] leading-tight font-extrabold text-verified-dark tabular-nums">{share.toFixed(share < 1 ? 2 : 1)}%</div>
            <div className="text-[12px] text-ink/80">of the commission you manage with it.</div>
          </div>
        </div>
      </section>

      {/* Testimonials + FAQ */}
      <section className="mx-auto mt-[36px] grid max-w-[1440px] grid-cols-1 gap-[28px] px-[14px] sm:px-[24px] lg:mt-[40px] lg:grid-cols-2 lg:gap-[24px] lg:px-[30px]">
        <div data-reveal>
          <h2 className="font-display text-[20px] lg:text-[24px] font-extrabold text-ink">What agency owners say</h2>
          <div className="mt-[14px] grid grid-cols-1 gap-[12px] sm:grid-cols-2 sm:gap-[14px]">
            {[
              { img: "/img/broker-4.jpg", q: "Broker Desk has brought our entire inventory, leads and commissions into one place. Our team is faster and closing more deals.", n: "Ali Raza", a: "Enclave Properties" },
              { img: "/img/broker-2.jpg", q: "The freshness reminders and WhatsApp leads are a game changer. Our listings stay trusted and our agents stay on top of enquiries.", n: "Sara Khan", a: "Sapphire Estate" },
            ].map((t, i) => (
              <figure key={t.n} className="child-up card p-[18px]" style={delay(i * 100)}>
                <div className="flex gap-[2px]">
                  {Array.from({ length: 5 }, (_, k) => (
                    <Star key={k} className="size-[14px] fill-[#f5a623] text-[#f5a623]" />
                  ))}
                </div>
                <blockquote className="mt-[10px] text-[14px] leading-relaxed text-ink">“{t.q}”</blockquote>
                <figcaption className="mt-[14px] flex items-center gap-[10px]">
                  <span className="relative size-[40px] overflow-hidden rounded-full">
                    <Image src={t.img} alt="" fill sizes="40px" className="object-cover" />
                  </span>
                  <span>
                    <span className="block text-[14px] font-bold text-ink">{t.n}</span>
                    <span className="block text-[12.5px] text-muted">{t.a}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
        <div data-reveal>
          <h2 className="font-display text-[20px] font-extrabold text-ink lg:text-[24px]">Frequently asked questions</h2>
          <div className="card mt-[14px] divide-y divide-line px-[18px]">
            {FAQ.map(([q, a], i) => (
              <div key={q}>
                <button onClick={() => setFaq(faq === i ? null : i)} aria-expanded={faq === i} className="flex w-full items-center py-[13px] text-left text-[14.5px] font-semibold text-ink">
                  {q}
                  <ChevronDown className={`ml-auto size-[17px] shrink-0 transition-transform duration-300 ${faq === i ? "rotate-180" : ""}`} />
                </button>
                <div className={`collapse-row ${faq === i ? "is-open" : ""}`}>
                  <div className="min-h-0">
                    <p className="pb-[14px] text-[13.5px] leading-relaxed text-muted">{a}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto mt-[36px] max-w-[1440px] px-[14px] sm:px-[24px] lg:px-[30px]">
        <div data-reveal="soft" className="studio relative flex flex-col items-start gap-[18px] overflow-hidden rounded-[20px] px-[18px] py-[24px] text-white sm:px-[32px] lg:h-[130px] lg:flex-row lg:items-center lg:gap-0 lg:px-[44px] lg:py-0">
          <span aria-hidden="true" className="cta-sweep pointer-events-none absolute inset-0 bg-[linear-gradient(100deg,transparent_30%,rgba(255,255,255,0.14)_50%,transparent_70%)]" />
          <div>
            <h2 className="font-display text-[22px] font-extrabold lg:text-[28px]">Ready to run your agency smarter?</h2>
            <p className="mt-[4px] text-[14px] text-white/80 lg:text-[15px]">Start your 14-day free trial today, or book a personalised demo with our team.</p>
          </div>
          <div className="flex flex-wrap gap-[10px] lg:ml-auto lg:gap-[12px]">
            <a href="#pricing" className="btn-primary flex h-[48px] items-center gap-[8px] rounded-[12px] px-[22px] text-[15px] font-semibold">
              Start free trial <ArrowRight className="size-[16px]" />
            </a>
            <a href="#tour" className="flex h-[48px] items-center gap-[8px] rounded-[12px] border border-white/40 px-[22px] text-[15px] font-semibold transition hover:bg-white/10">
              <CalendarDays className="size-[17px]" /> Book a demo
            </a>
          </div>
        </div>
      </section>
      <MotionRoot />
    </main>
  );
}

function PlanCard({ plan, yearly, i }: { plan: (typeof PLANS)[number]; yearly: boolean; i: number }) {
  const monthly = yearly ? Math.round((plan.price * 10) / 12) : plan.price;
  const v = useTween(monthly, 500);
  return (
    <div data-reveal style={delay(i * 90)} className={`plan relative flex flex-col rounded-[18px] border bg-white px-[18px] pt-[20px] pb-[18px] ${plan.popular ? "plan--popular border-brand-400" : "border-line shadow-card"}`}>
      {plan.popular && <span className="absolute -top-[12px] left-1/2 -translate-x-1/2 rounded-full bg-brand-600 px-[12px] py-[3px] text-[11.5px] font-bold text-white">Most popular</span>}
      <div className="flex items-center gap-[8px] text-[17px] font-bold text-ink">
        <plan.icon className="size-[18px] text-brand-600" /> {plan.name}
      </div>
      <div className="mt-[8px] flex items-baseline gap-[5px]">
        <span className="font-display text-[28px] font-extrabold text-ink tabular-nums">PKR {Math.round(v).toLocaleString("en-IN")}</span>
        <span className="text-[13px] text-muted">/month</span>
      </div>
      <div className="h-[18px] text-[12px] text-verified-dark">{yearly ? `Billed PKR ${(plan.price * 10).toLocaleString("en-IN")} yearly` : ""}</div>
      <ul className="mt-[10px] space-y-[7px] text-[13px] text-ink">
        {[plan.logins, ...plan.features].map((f) => (
          <li key={f} className="flex items-center gap-[8px]">
            <Check className="size-[14px] shrink-0 text-brand-600" strokeWidth={3} /> {f}
          </li>
        ))}
      </ul>
      {plan.popular && (
        <div className="mt-[12px] flex items-start gap-[8px] rounded-[10px] bg-[#fff8e6] px-[10px] py-[8px] text-[12px] text-ink">
          <Gift className="mt-[1px] size-[15px] shrink-0 text-[#d99a00]" />
          <span>
            <b>One-time setup: PKR 5,000</b>
            <br />
            <span className="text-muted">incl. first 50 records &amp; training</span>
          </span>
        </div>
      )}
      <button className={`mt-auto h-[42px] rounded-[11px] text-[14px] font-semibold ${plan.popular ? "btn-primary" : "border border-brand-200 text-brand-600 transition hover:bg-brand-50"}`} style={{ marginTop: plan.popular ? 14 : undefined }}>
        Start free trial
      </button>
    </div>
  );
}

