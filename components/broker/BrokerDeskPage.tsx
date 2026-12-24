"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { BellRing, Check, ChevronDown, Coins, Layers, MonitorUp, Users, UsersRound } from "lucide-react";
import { MotionRoot } from "../Motion";
import { SectionHead, Wrap } from "../site/kit";

const START = "/sign-in?next=/desk";

const FEATURES = [
  [Layers, "Property register", "Every property by society, phase and block."],
  [UsersRound, "Leads", "Every enquiry in one list, so none is missed."],
  [Coins, "Deals and commission", "Splits worked out for you."],
  [MonitorUp, "Listings", "Publish to Zamulk in one click."],
  [BellRing, "Reminders", "Know which listings need a fresh check."],
  [Users, "Team", "Choose what each person can see."],
] as const;

const PLANS = [
  { name: "Solo", price: 2500, logins: "1 login", features: ["Register", "Leads and deals", "Listings", "Basic reports"] },
  { name: "Agency", price: 4000, logins: "3 logins", popular: true, note: "One-time setup: PKR 5,000", features: ["Everything in Solo", "Team roles", "WhatsApp leads", "Commission splits"] },
  { name: "Agency Pro", price: 8000, logins: "8 logins", features: ["Everything in Agency", "Full reports", "Priority support", "Custom onboarding"] },
];

const FAQ = [
  ["Is there a setup fee?", "Only on the Agency plan: PKR 5,000 once. It covers importing your first 50 records and training your team."],
  ["Can I add my team?", "Yes. Agency includes 3 logins and Agency Pro includes 8, each with its own role."],
  ["Do I need an app?", "No. It runs in the browser on your phone or computer."],
];

export function BrokerDeskPage() {
  const [yearly, setYearly] = useState(false);
  const [faq, setFaq] = useState(0);

  return (
    <main className="pb-[44px] lg:pb-[64px]">
      <Wrap className="pt-[24px] lg:pt-[40px]">
        <div className="grid items-center gap-[24px] overflow-hidden rounded-[22px] bg-[#EAF4FF] p-[20px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-[44px] lg:p-[44px]">
          <div>
            <h1 className="font-display text-[30px] leading-[1.1] font-bold text-ink lg:text-[46px]">Run your agency from one place</h1>
            <p className="mt-[12px] text-[15px] text-ink/75 lg:text-[16.5px]">Properties, leads, deals and commission. On your phone or computer.</p>
            <div className="mt-[20px] flex flex-wrap gap-[10px]">
              <Link href={START} className="btn-primary grid h-[48px] place-items-center rounded-[12px] px-[24px] text-[15px] font-semibold">Start free for 14 days</Link>
              <Link href="/desk" className="grid h-[48px] place-items-center rounded-[12px] border border-line bg-white px-[22px] text-[15px] font-semibold text-ink transition hover:border-brand-400">See the demo</Link>
            </div>
          </div>
          <Link href="/desk" className="block overflow-hidden rounded-[16px] border border-white bg-white shadow-soft" aria-label="Open the Broker Desk demo">
            <Image src="/img/broker-desk-dashboard.webp" alt="Broker Desk dashboard with leads, listings, visits and commission" width={1383} height={784} priority sizes="(min-width: 1024px) 680px, 100vw" className="h-auto w-full" />
          </Link>
        </div>
      </Wrap>

      <Wrap className="sec-gap">
        <SectionHead title="What you get" />
        <ul className="mt-[18px] grid gap-x-[36px] gap-y-[20px] sm:grid-cols-2 lg:grid-cols-3 lg:gap-y-[26px]">
          {FEATURES.map(([I, t, s]) => (
            <li key={t} className="flex gap-[14px]">
              <span className="grid size-[42px] shrink-0 place-items-center rounded-[12px] bg-brand-50 text-brand-600"><I className="size-[20px]" strokeWidth={1.8} /></span>
              <span>
                <span className="block text-[15.5px] font-semibold text-ink">{t}</span>
                <span className="mt-[2px] block text-[14px] text-muted">{s}</span>
              </span>
            </li>
          ))}
        </ul>
      </Wrap>

      <Wrap className="sec-gap">
        <SectionHead
          id="pricing"
          title="Prices"
          action={
            <div className="flex rounded-[11px] border border-line p-[3px]" role="group" aria-label="Billing">
              {([[false, "Monthly"], [true, "Yearly, 2 months free"]] as const).map(([v, l]) => (
                <button key={l} type="button" aria-pressed={yearly === v} onClick={() => setYearly(v)} className={`h-[36px] rounded-[8px] px-[16px] text-[13.5px] font-medium ${yearly === v ? "bg-brand-600 text-white" : "text-ink hover:bg-page"}`}>{l}</button>
              ))}
            </div>
          }
        />
        <div className="mt-[18px] grid gap-[14px] md:grid-cols-3 lg:gap-[18px]">
          {PLANS.map((p) => (
            <div key={p.name} className={`flex flex-col rounded-[18px] border p-[20px] lg:p-[26px] ${p.popular ? "border-brand-500 bg-brand-50/40" : "border-line"}`}>
              <h3 className="flex items-center justify-between text-[17px] font-semibold text-ink">
                {p.name}
                {p.popular && <span className="rounded-full bg-brand-600 px-[11px] py-[3px] text-[12px] font-medium text-white">Recommended</span>}
              </h3>
              <p className="mt-[8px] text-ink">
                <span className="font-display text-[28px] font-bold tabular-nums">PKR {(yearly ? p.price * 10 : p.price).toLocaleString("en-US")}</span>
                <span className="text-[14px] text-muted"> a {yearly ? "year" : "month"}</span>
              </p>
              <ul className="mt-[14px] space-y-[8px] text-[14px] text-ink">
                {[p.logins, ...p.features].map((f) => (
                  <li key={f} className="flex items-center gap-[9px]"><Check className="size-[16px] shrink-0 text-brand-600" strokeWidth={2.4} /> {f}</li>
                ))}
              </ul>
              {p.note && <p className="mt-[12px] text-[13px] text-muted">{p.note}</p>}
              <div className="mt-auto pt-[18px]">
                <Link href={START} className={`grid h-[44px] place-items-center rounded-[11px] text-[14.5px] font-semibold ${p.popular ? "btn-primary" : "border border-brand-600 text-brand-600 transition hover:bg-brand-50"}`}>Start free for 14 days</Link>
              </div>
            </div>
          ))}
        </div>
      </Wrap>

      <Wrap className="sec-gap">
        <SectionHead title="Questions" />
        <div className="mt-[14px] max-w-[860px] divide-y divide-line border-y border-line">
          {FAQ.map(([q, a], i) => (
            <div key={q}>
              <button type="button" onClick={() => setFaq(faq === i ? -1 : i)} aria-expanded={faq === i} className="flex w-full items-center justify-between gap-[12px] py-[15px] text-left text-[15px] font-medium text-ink">
                {q}
                <ChevronDown className={`size-[17px] shrink-0 text-muted transition-transform duration-300 ${faq === i ? "rotate-180" : ""}`} />
              </button>
              <div className={`collapse-row ${faq === i ? "is-open" : ""}`}>
                <div className="min-h-0"><p className="pb-[16px] text-[14px] leading-relaxed text-muted">{a}</p></div>
              </div>
            </div>
          ))}
        </div>
      </Wrap>
      <MotionRoot />
    </main>
  );
}
