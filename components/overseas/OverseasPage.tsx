"use client";

import Image from "next/image";
import { useState } from "react";
import { Hammer, Landmark, Receipt, Scale, UserCheck, Wallet } from "lucide-react";
import { requestContact } from "../LeadGate";
import { MotionRoot } from "../Motion";
import { SectionHead, Wrap } from "../site/kit";
import { OverseasForm } from "./OverseasForm";
import { SampleReport } from "./SampleReport";

/** PKR per unit of each currency (indicative, for display only). */
const FX = { PKR: 1, AED: 75, SAR: 74, GBP: 355, USD: 280 } as const;
type Cur = keyof typeof FX;

const PACKAGES = [
  { name: "One visit", sub: "We check the property and send photos, video and a report.", pkr: 6000, per: "", cta: "Book a visit" },
  { name: "Every quarter", sub: "Four visits a year, with a report after each one.", pkr: 15000, per: "a quarter", cta: "Start quarterly visits", popular: true },
  { name: "Full care", sub: "We find tenants, collect rent, pay bills and handle repairs.", pkr: 0, per: "", cta: "Ask for a price" },
];

const SERVICES = [
  [UserCheck, "Tenant checks"],
  [Wallet, "Rent collection"],
  [Receipt, "Bill payments"],
  [Hammer, "Repairs"],
  [Scale, "Transfer and legal help"],
  [Landmark, "Sell or rent it out"],
] as const;

const STEPS = [
  ["You tell us", "Fill in the short form below or message us. Say where the property is and what you need."],
  ["We agree the work", "Someone from our team calls you at a time that suits your country. You get the price before anything starts."],
  ["We check it is yours", "You send a photo of the ownership paper and one contact here, like the tenant or a relative who has the keys."],
  ["We visit", "Our person goes to the property, takes dated photos and a video, and speaks to the tenant or guard."],
  ["You get the report", "It comes on WhatsApp after the visit: what is fine, what needs fixing and what it will cost."],
  ["You decide", "Tell us yes or no to each repair, bill or tenant. Nothing is paid or signed without your approval."],
];
const FROM_YOU = ["The address and a photo of the ownership paper", "One person here who has the keys", "Your WhatsApp number and a good time to call"];
const FROM_US = ["One named person who looks after your property", "Dated photos and video after every visit", "A receipt for every rupee we spend or collect"];
const NOT_US = ["We never ask you to transfer the property to us", "We never sell or rent it out without your written yes", "Legal papers are signed by you or your own attorney"];

const ask = (title: string) => requestContact({ id: "overseas", agency: "Zamulk", title, via: "whatsapp" });

export function OverseasPage() {
  const [cur, setCur] = useState<Cur>("PKR");
  return (
    <main className="pb-[44px] lg:pb-[64px]">
      <Wrap className="pt-[24px] lg:pt-[40px]">
        <div className="grid overflow-hidden rounded-[22px] bg-[#EAF4FF] lg:grid-cols-[1.35fr_1fr]">
          <div className="self-center p-[20px] lg:p-[44px]">
            <h1 className="font-display text-[30px] leading-[1.1] font-bold text-ink lg:text-[46px]">Living abroad? We look after your property</h1>
            <p className="mt-[12px] text-[15px] text-ink/75 lg:text-[16.5px]">Visits, rent, bills and repairs in Pakistan, with a dated photo report on WhatsApp.</p>
            <div className="mt-[20px] flex flex-wrap gap-[10px]">
              <a href="#how" className="btn-primary grid h-[48px] place-items-center rounded-[12px] px-[24px] text-[15px] font-semibold">How it works</a>
              <a href="#start" className="grid h-[48px] place-items-center rounded-[12px] border border-line bg-white px-[22px] text-[15px] font-semibold text-ink transition hover:border-brand-400">Tell us about your property</a>
            </div>
          </div>
          <div className="relative min-h-[260px] lg:min-h-[460px]">
            <Image src="/img/px/abroad.webp" alt="A man walking through an airport with his suitcase" fill priority sizes="(min-width: 1024px) 580px, 100vw" className="object-cover object-[50%_42%]" />
          </div>
        </div>
      </Wrap>

      <Wrap className="sec-gap">
        <SectionHead id="how" title="How it works" sub="From your first message to the report on your phone." />
        <ol className="mt-[18px] grid gap-x-[36px] gap-y-[22px] sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map(([t, s], i) => (
            <li key={t} className="flex gap-[14px]">
              <span className="grid size-[34px] shrink-0 place-items-center rounded-full bg-brand-50 text-[14px] font-semibold text-brand-700">{i + 1}</span>
              <span>
                <span className="block text-[15.5px] font-semibold text-ink">{t}</span>
                <span className="mt-[2px] block text-[14px] leading-relaxed text-muted">{s}</span>
              </span>
            </li>
          ))}
        </ol>
        <div className="mt-[28px] grid gap-[14px] md:grid-cols-3">
          {([["What we need from you", FROM_YOU], ["What you get from us", FROM_US], ["What we never do", NOT_US]] as const).map(([t, all]) => (
            <div key={t} className="rounded-[16px] border border-line p-[18px] lg:p-[22px]">
              <h3 className="text-[15.5px] font-semibold text-ink">{t}</h3>
              <ul className="mt-[10px] space-y-[8px] text-[14px] leading-relaxed text-muted">
                {all.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Wrap>

      <Wrap className="sec-gap">
        <SectionHead
          id="packages"
          title="Prices"
          action={
            <div className="flex rounded-[11px] border border-line p-[3px]" role="group" aria-label="Currency">
              {(Object.keys(FX) as Cur[]).map((c) => (
                <button key={c} type="button" aria-pressed={cur === c} onClick={() => setCur(c)} className={`h-[36px] rounded-[8px] px-[13px] text-[13.5px] font-medium ${cur === c ? "bg-brand-600 text-white" : "text-ink hover:bg-page"}`}>{c}</button>
              ))}
            </div>
          }
        />
        <div className="mt-[18px] grid gap-[14px] md:grid-cols-3 lg:gap-[18px]">
          {PACKAGES.map((p) => (
            <div key={p.name} className={`flex flex-col rounded-[18px] border p-[20px] lg:p-[26px] ${p.popular ? "border-brand-500 bg-brand-50/40" : "border-line"}`}>
              <h3 className="text-[17px] font-semibold text-ink">{p.name}</h3>
              <p className="mt-[8px] text-ink">
                <span className="font-display text-[28px] font-bold tabular-nums">{p.pkr ? `${cur} ${Math.round(p.pkr / FX[cur]).toLocaleString("en-US")}` : "Custom"}</span>
                {p.per && <span className="text-[14px] text-muted"> {p.per}</span>}
              </p>
              <p className="mt-[8px] text-[14px] leading-relaxed text-muted">{p.sub}</p>
              <div className="mt-auto pt-[18px]">
                <button type="button" onClick={() => ask(p.name)} className={`h-[44px] w-full rounded-[11px] text-[14.5px] font-semibold ${p.popular ? "btn-primary" : "border border-brand-600 text-brand-600 transition hover:bg-brand-50"}`}>{p.cta}</button>
              </div>
            </div>
          ))}
        </div>
        {cur !== "PKR" && <p className="mt-[12px] text-[12.5px] text-muted">Approximate. The final price is in PKR at the day’s rate.</p>}
        <ul className="mt-[20px] flex flex-wrap gap-x-[28px] gap-y-[12px] text-[14px] text-ink">
          {SERVICES.map(([I, t]) => (
            <li key={t} className="flex items-center gap-[8px]"><I className="size-[18px] text-brand-600" strokeWidth={1.8} /> {t}</li>
          ))}
        </ul>
      </Wrap>

      <Wrap className="sec-gap">
        <SectionHead id="report" title="A sample report" sub="Tap each step of the visit." />
        <SampleReport />
      </Wrap>

      <Wrap className="sec-gap">
        <div id="start" className="grid scroll-mt-[100px] items-start gap-[24px] rounded-[20px] border border-line p-[18px] sm:p-[28px] lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-[52px] lg:p-[40px]">
          <div>
            <h2 className="font-display text-[24px] leading-tight font-bold text-ink lg:text-[30px]">Tell us about your property</h2>
            <p className="mt-[10px] text-[14.5px] leading-relaxed text-muted">We call you back at a time that suits your country and give you the price first.</p>
          </div>
          <OverseasForm />
        </div>
      </Wrap>
      <MotionRoot />
    </main>
  );
}
