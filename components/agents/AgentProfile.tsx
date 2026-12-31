"use client";

import Image from "next/image";
import Link from "next/link";
import { Building2, CalendarDays, Languages, MapPin, MessageCircle, Phone, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { WhatsAppIcon } from "@/components/icons";
import { MessageButton, requestContact } from "@/components/LeadGate";
import { Crumbs, SectionHead, Wrap } from "@/components/site/kit";
import { REVIEWS, agencyCovers, agentFor, agencyOf, agencyPath, areaLabel, brokers, firstName, soldBy, teamOf, type Agency, type Broker } from "@/lib/agents";
import { listings } from "@/lib/listings";
import { MotionRoot } from "../Motion";
import { NotVerifiedNotice } from "../NotVerified";
import { Face } from "./Face";
import { AgentCard, HomeCard, Mark, NotChecked, Rating, Tick, waBtn } from "./parts";
import { AgencyAbout, AgencyCover } from "./AgencyShow";
import { SoldStrip } from "./SoldStrip";

const GRID3 = "mt-[18px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 lg:grid-cols-3 lg:gap-[16px]";

const Fact = ({ icon: I, children }: { icon: LucideIcon; children: ReactNode }) => (
  <li className="flex items-center gap-[10px]">
    <I className="size-[16px] shrink-0 text-brand-600" strokeWidth={1.8} />
    <span>{children}</span>
  </li>
);

function Contact({ id, name, agency }: { id: string; name: string; agency: string }) {
  const ask = (title: string, via: "whatsapp" | "call") => requestContact({ id, agency, title, via });
  return (
    <div className="flex flex-wrap gap-[10px] text-[14px] max-sm:[&>*]:flex-1">
      <MessageButton id={id} agency={agency} title={`Talk to ${name}`} className="h-[46px] rounded-[10px] px-[20px] max-sm:basis-full" />
      <button type="button" onClick={() => ask(`Talk to ${name}`, "whatsapp")} className={`${waBtn} h-[46px] px-[20px]`}>
        <WhatsAppIcon className="size-[18px]" /> WhatsApp
      </button>
      <button type="button" onClick={() => ask(`Talk to ${name}`, "call")} className="flex h-[46px] items-center justify-center gap-[8px] rounded-[10px] border border-line px-[20px] font-medium text-ink transition-colors hover:border-brand-400">
        <Phone className="size-[16px]" strokeWidth={1.8} /> Call
      </button>
      <button type="button" onClick={() => ask(`A visit with ${name}`, "whatsapp")} className="flex h-[46px] items-center justify-center gap-[8px] rounded-[10px] border border-line px-[20px] font-medium whitespace-nowrap text-ink transition-colors hover:border-brand-400 max-sm:basis-full">
        <CalendarDays className="size-[16px]" strokeWidth={1.8} /> Book a visit
      </button>
    </div>
  );
}

/** One agent: who they are, what they sold this year, and what they have now. */
export function AgentProfile({ b }: { b: Broker }) {
  const ag = agencyOf(b);
  const first = firstName(b);
  const reviews = REVIEWS[b.id];
  const homes = listings.filter((l) => l.agency === b.agency && agentFor(l).id === b.id).slice(0, 3);
  const near = (x: Broker) => x.areas.filter((a) => b.areas.includes(a)).length * 2 + Number(x.city === b.city);
  const others = brokers
    .filter((x) => x.id !== b.id && x.verified)
    .sort((x, y) => near(y) - near(x))
    .slice(0, 3);

  return (
    <main className="pb-[44px] lg:pb-[64px]">
      <Wrap className="pt-[22px]">
        <Crumbs items={[["Agents", "/agents"], [b.name]]} />
        <div className="mt-[18px] flex flex-col gap-[20px] sm:flex-row sm:items-center lg:gap-[34px]">
          <div className="relative aspect-square w-[150px] shrink-0 overflow-hidden rounded-[18px] bg-page sm:w-[190px] lg:w-[220px]">
            <Face name={b.name} photo={b.photo} sizes="220px" priority className="text-[56px]" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-display flex items-center gap-[10px] [&>svg]:size-[24px] text-[32px] leading-[1.1] font-extrabold text-ink sm:text-[40px]">
              {b.name} {b.verified && <Tick />}
            </h1>
            {!b.verified && <div className="mt-[10px]"><NotChecked /></div>}
            <ul className="mt-[14px] grid gap-[8px] text-[14px] text-ink">
              <Fact icon={Building2}>
                <Link href={agencyPath(ag)} className="font-medium hover:text-brand-600 hover:underline">
                  {b.agency}
                </Link>
              </Fact>
              <Fact icon={MapPin}>{b.areas.map(areaLabel).join(", ")}</Fact>
              <Fact icon={Languages}>{b.langs.join(", ")}</Fact>
              <Fact icon={MessageCircle}>
                <span className="inline-flex flex-wrap items-center gap-x-[14px]">
                  Replies in about {b.replyMins} min {b.verified && <Rating value={b.rating} count={b.reviews} />}
                </span>
              </Fact>
            </ul>
          </div>
          <Contact id={`agent-${b.id}`} name={b.name} agency={b.agency} />
        </div>
        {!b.verified && <NotVerifiedNotice what="agent" id={b.id} />}
      </Wrap>

      {b.verified && (
        <Wrap className="sec-gap">
          <SectionHead title={`Homes ${first} sold this year`} sub={`${b.deals > 8 ? `The latest 8 of ${b.deals}. ` : ""}Slide along the months to see what sold, where and how fast.`} />
          <div className="mt-[18px]">
            <SoldStrip homes={soldBy(b).slice(-b.deals)} />
          </div>
        </Wrap>
      )}

      {(homes.length > 0 || reviews) && <Wrap className="sec-gap">
        <div className={`grid grid-cols-1 gap-[34px] ${homes.length && reviews ? "lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-[48px]" : ""}`}>
          {homes.length > 0 && (
            <div>
              <SectionHead title={`On the market with ${b.agency}`} />
              <div className={`mt-[18px] grid grid-cols-1 gap-[16px] ${homes.length > 2 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
                {homes.map((l) => (
                  <HomeCard key={l.id} l={l} />
                ))}
              </div>
            </div>
          )}
          {reviews && <div>
            <SectionHead title={`What people say about ${first}`} />
            <div className={`mt-[8px] ${homes.length ? "divide-y divide-line" : "grid gap-x-[48px] sm:grid-cols-2"}`}>
              {reviews.map((r) => (
                <blockquote key={r.who} className="py-[16px]">
                  <p className="text-[15px] leading-relaxed text-ink">{r.text}</p>
                  <footer className="mt-[8px] text-[13px] text-muted">
                    {r.who}, {r.did.charAt(0).toLowerCase() + r.did.slice(1)}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>}
        </div>
      </Wrap>}

      <Wrap className="sec-gap">
        <SectionHead title={`More agents near ${areaLabel(b.areas[0])}`} />
        <div className={GRID3}>
          {others.map((x, i) => (
            <AgentCard key={x.id} b={x} i={i} />
          ))}
        </div>
      </Wrap>
      <MotionRoot />
    </main>
  );
}

/** One agency: the office, the people in it and the homes they have now. */
export function AgencyProfile({ a }: { a: Agency }) {
  const team = teamOf(a);
  const homes = listings.filter((l) => l.agency === a.name).slice(0, team.length > 1 ? 6 : 3);
  const people = [...team, ...brokers.filter((b) => b.agency !== a.name && b.areas.some((x) => agencyCovers(a, x)))].slice(0, 3);
  return (
    <main className="pb-[44px] lg:pb-[64px]">
      <Wrap className="pt-[22px]">
        <Crumbs items={[["Agents", "/agents"], [a.name]]} />
        <div className="mt-[18px] grid grid-cols-1 gap-[22px] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-[44px]">
          <div className={`relative aspect-[16/9] overflow-hidden rounded-[18px] bg-page ${a.office ? "" : "grid place-items-center max-lg:hidden"}`}>
            {!a.office && <Mark a={a} className="!text-[56px]" />}
            {a.office && <AgencyCover slug={agencyPath(a).split("/").pop()!} office={a.office} name={a.name} />}
          </div>
          <div className="flex flex-col justify-center">
            {a.logo && <Image src={a.logo} alt="" width={64} height={52} className="h-[46px] w-auto self-start object-contain" />}
            <h1 className="font-display mt-[14px] flex items-center gap-[10px] text-[32px] leading-[1.1] font-extrabold text-ink sm:text-[40px]">
              {a.name} {a.verified && <Tick />}
            </h1>
            {!a.verified && <div className="mt-[10px]"><NotChecked /></div>}
            <ul className="mt-[14px] grid gap-[8px] text-[14px] text-ink">
              <Fact icon={MapPin}>{a.areas.map(areaLabel).join(", ")}</Fact>
              <Fact icon={Building2}>
                {a.listings} listings, {a.team} {a.team === 1 ? "agent" : "agents"}
              </Fact>
              <Fact icon={MessageCircle}>
                <span className="inline-flex flex-wrap items-center gap-x-[14px]">
                  Replies in about {a.replyMins} min {a.verified && <Rating value={a.rating} count={a.reviews} />}
                </span>
              </Fact>
            </ul>
            <div className="mt-[22px]">
              <Contact id={`agency-${agencyPath(a).split("/").pop()}`} name={a.name} agency={a.name} />
            </div>
          </div>
        </div>
        <AgencyAbout slug={agencyPath(a).split("/").pop()!} name={a.name} />
        {!a.verified && <NotVerifiedNotice what="agency" id={agencyPath(a).split("/").pop()!} />}
      </Wrap>

      <Wrap className="sec-gap">
        {homes.length ? (
          <div className="grid grid-cols-1 gap-[34px] lg:grid-cols-[minmax(0,1fr)_370px] lg:gap-[40px]">
            <div>
              <SectionHead title="On the market now" />
              <div className={`mt-[18px] grid grid-cols-1 gap-x-[16px] gap-y-[24px] ${homes.length % 3 ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
                {homes.map((l) => (
                  <HomeCard key={l.id} l={l} />
                ))}
              </div>
            </div>
            <div>
              <SectionHead title="Who you will talk to" />
              <div className="mt-[18px] grid gap-[14px]">
                {people.slice(0, Math.max(1, team.length)).map((b) => (
                  <AgentCard key={b.id} b={b} />
                ))}
              </div>
            </div>
          </div>
        ) : (
          <>
            <SectionHead title="Agents you can talk to" sub={team.length ? `${team.map((b) => b.name).join(" and ")} from ${a.name}, and others who cover the same areas.` : "They cover the same areas and reply quickly."} />
            <div className={GRID3}>
              {people.map((b, i) => (
                <AgentCard key={b.id} b={b} i={i} />
              ))}
            </div>
          </>
        )}
      </Wrap>
      <MotionRoot />
    </main>
  );
}
