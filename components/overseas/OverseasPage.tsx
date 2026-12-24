"use client";

import Image from "next/image";
import { useState } from "react";
import { Hammer, Landmark, Receipt, Scale, UserCheck, Wallet } from "lucide-react";
import { requestContact } from "../LeadGate";
import { MotionRoot } from "../Motion";
import { SectionHead, Wrap } from "../site/kit";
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
  ["Tell us the property", "And what you want checked."],
  ["We visit", "Our team checks it and takes dated photos."],
  ["You get the report", "On WhatsApp, wherever you are."],
];

const ask = (title: string) => requestContact({ id: "overseas", agency: "Zamulk", title, via: "whatsapp" });

export function OverseasPage() {
  const [cur, setCur] = useState<Cur>("PKR");
  return (
    <main className="pb-[44px] lg:pb-[64px]">
      <Wrap className="pt-[24px] lg:pt-[40px]">
        <div className="grid overflow-hidden rounded-[22px] bg-[#EAF4FF] lg:grid-cols-2">
          <div className="self-center p-[20px] lg:p-[44px]">
            <h1 className="font-display text-[30px] leading-[1.1] font-bold text-ink lg:text-[46px]">Living abroad? We look after your property</h1>
            <p className="mt-[12px] text-[15px] text-ink/75 lg:text-[16.5px]">Visits, rent, bills and repairs in Pakistan, with a dated photo report on WhatsApp.</p>
            <div className="mt-[20px] flex flex-wrap gap-[10px]">
              <a href="#packages" className="btn-primary grid h-[48px] place-items-center rounded-[12px] px-[24px] text-[15px] font-semibold">See prices</a>
              <a href="#report" className="grid h-[48px] place-items-center rounded-[12px] border border-line bg-white px-[22px] text-[15px] font-semibold text-ink transition hover:border-brand-400">See a sample report</a>
            </div>
          </div>
          <div className="relative min-h-[230px] lg:min-h-[400px]">
            <Image src="/img/px/overseas.webp" alt="Checking on a property at home by video call" fill priority sizes="(min-width: 1024px) 680px, 100vw" className="object-cover" />
          </div>
        </div>
        <ol className="mt-[24px] grid gap-[16px] sm:grid-cols-3 lg:mt-[32px] lg:gap-[36px]">
          {STEPS.map(([t, s], i) => (
            <li key={t} className="flex gap-[14px]">
              <span className="grid size-[34px] shrink-0 place-items-center rounded-full bg-brand-50 text-[14px] font-semibold text-brand-700">{i + 1}</span>
              <span>
                <span className="block text-[15.5px] font-semibold text-ink">{t}</span>
                <span className="mt-[2px] block text-[14px] text-muted">{s}</span>
              </span>
            </li>
          ))}
        </ol>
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
      <MotionRoot />
    </main>
  );
}
