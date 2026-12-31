"use client";

import Image from "next/image";
import { ShieldAlert } from "lucide-react";
import { useState } from "react";
import { WhatsAppIcon } from "@/components/icons";
import { MessageButton, requestContact } from "@/components/LeadGate";
import { Crumbs, SectionHead, Wrap } from "@/components/site/kit";
import { PROJECT_NOTES, pkr, planOf, projects, type Project } from "@/lib/projects";
import { MotionRoot } from "../Motion";
import { PhotoSet } from "../ui/Photos";
import { photosFor } from "@/lib/photoSets";
import { PaymentPlan } from "./PaymentPlan";
import { Approved, ProjectCard } from "./ProjectCard";
import { ProjectChecks } from "./ProjectChecks";
import { Walkthrough3D, hasWalkthrough } from "./Walkthrough3D";

/** One project: what it is, what it costs, how to pay, and what it looks like inside. */
export function ProjectDetail({ p }: { p: Project }) {
  const [unit, setUnit] = useState(p.plans[0].unit);
  const price = (p.plans.find((x) => x.unit === unit) ?? p.plans[0]).price;
  const plan = planOf(p, price);
  const ready = p.keys.year === 0;
  const ask = (via: "whatsapp" | "call") => requestContact({ id: p.id, agency: p.developer, title: `${unit}, ${p.name}`, via });
  const near = (x: Project) => Number(x.city === p.city) * 2 + Number(x.developer === p.developer);
  const more = projects
    .filter((x) => x.id !== p.id && x.approved)
    .sort((a, b) => near(b) - near(a))
    .slice(0, 4);

  return (
    <main className="pb-[44px] lg:pb-[64px]">
      <Wrap className="pt-[22px]">
        <Crumbs items={[["Projects", "/projects"], [p.name]]} />
        <div className="mt-[18px] grid grid-cols-1 gap-[22px] lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-[44px]">
          <PhotoSet photos={photosFor(p.types.includes("Plots") ? "plot" : p.beds.length ? "flat" : unit, p.img)} title={p.name} ratio="aspect-[16/10]" />
          <div className="flex flex-col justify-center">
            <h1 className="font-display text-[32px] leading-[1.1] font-extrabold text-ink sm:text-[40px]">{p.name}</h1>
            <p className="mt-[8px] text-[14px] text-muted">
              {p.location} · by {p.developer}
            </p>
            <Approved p={p} className="mt-[12px]" />

            <div className="mt-[22px] text-[25px] leading-none font-semibold text-brand-600 tabular-nums">
              {pkr(plan.monthly)}
              <span className="text-[14px] font-medium">/mo*</span>
            </div>
            <div className="mt-[8px] text-[14px] text-muted">
              {unit}, {pkr(price)} in total
            </div>

            <dl className="mt-[20px] grid grid-cols-3 border-y border-line py-[14px]">
              {[
                ["Booking", pkr(plan.down)],
                ["Built", ready ? "Completed" : `${p.progress}%`],
                ["Keys", ready ? "Ready now" : `${p.keys.label}*`],
              ].map(([k, v], i) => (
                <div key={k} className={i ? "border-l border-line pl-[16px]" : ""}>
                  <dt className="text-[12.5px] text-muted">{k}</dt>
                  <dd className="mt-[2px] text-[15px] font-semibold text-ink tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-[20px] flex flex-wrap gap-[10px]">
              <MessageButton id={p.id} agency={p.developer} title={`${unit}, ${p.name}`} as="Developer" href={`/projects/${p.id}`} img={p.img} className="h-[46px] rounded-[11px] px-[20px] text-[14px]" />
              <button type="button" onClick={() => ask("whatsapp")} className="border border-[#bfe6cd] bg-[#e9f8ef] text-ink transition hover:bg-[#dbf4e5] flex h-[46px] items-center gap-[8px] rounded-[11px] px-[20px] text-[14px] font-medium">
                <WhatsAppIcon className="size-[18px]" /> Ask about this project
              </button>
              <button type="button" onClick={() => ask("call")} className="h-[46px] rounded-[11px] border border-brand-600 px-[20px] text-[14px] font-medium text-brand-600 transition-colors hover:bg-brand-50">
                Book a site visit
              </button>
            </div>
          </div>
        </div>
        {!p.approved && (
          <p className="mt-[18px] flex items-start gap-[12px] rounded-[14px] border border-[#f1d9ae] bg-[#FFF6EA] px-[16px] py-[13px] text-[14px] leading-[1.5] text-[#5e3a04]">
            <ShieldAlert aria-hidden className="mt-px size-[21px] shrink-0 text-[#b46a00]" strokeWidth={1.9} />
            <span>
              <b className="font-semibold">This project is not approved yet.</b> The developer has applied for the NOC. Do not pay a booking amount until it is issued.
            </span>
          </p>
        )}
      </Wrap>

      <Wrap className="sec-gap">
        <SectionHead title="What we checked" />
        <div className="mt-[16px]">
          <ProjectChecks p={p} />
        </div>
      </Wrap>

      <Wrap className="sec-gap">
        <SectionHead title="How you pay" />
        <div className="mt-[18px]">
          <PaymentPlan p={p} unit={unit} onUnit={setUnit} title={unit} />
        </div>
        <p className="mt-[12px] text-[12.5px] text-muted">*Estimates: equal instalments after the down payment. The developer confirms final terms and the date you get your keys.</p>
        {PROJECT_NOTES[p.id] && (
          <div className="mt-[20px] flex items-center gap-[14px]">
            <span className="relative size-[52px] shrink-0 overflow-hidden rounded-full">
              <Image src="/img/broker-5.jpg" alt="Ayesha Tariq" fill sizes="52px" className="object-cover" />
            </span>
            <p className="max-w-[760px] text-[14px] leading-relaxed text-ink">
              {PROJECT_NOTES[p.id]}
              <span className="block text-[13px] text-muted">Ayesha Tariq, investment advisor, Zamulk</span>
            </p>
          </div>
        )}
      </Wrap>

      {hasWalkthrough(p.id) && (
        <Wrap className="sec-gap">
          <Walkthrough3D projectId={p.id} />
        </Wrap>
      )}

      <Wrap className="sec-gap">
        <SectionHead title="Other projects" />
        <div className="mt-[18px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 lg:grid-cols-4 lg:gap-[16px]">
          {more.map((x, i) => (
            <ProjectCard key={x.id} p={x} i={i} />
          ))}
        </div>
      </Wrap>
      <MotionRoot />
    </main>
  );
}
