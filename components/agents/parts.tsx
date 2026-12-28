"use client";

/** Small pieces shared by the Agents page, agent profiles and agency profiles. */
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { BadgeCheck, MapPin, ShieldAlert, Star } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { requestContact } from "@/components/LeadGate";
import { agencyPath, agentPath, areaLabel, areasFor, teamOf, type Agency, type Broker } from "@/lib/agents";
import { formatPKR, type Listing } from "@/lib/listings";
import { delay } from "../motion-utils";
import { Face } from "./Face";

export const waBtn = "flex items-center justify-center gap-[7px] rounded-[10px] border border-[#9fdab8] bg-white font-medium text-[#12803e] transition-colors hover:bg-[#eefaf3]";
export const lineBtn = "flex items-center justify-center rounded-[10px] border border-brand-600 font-medium text-brand-600 transition-colors hover:bg-brand-600 hover:text-white";
const card = "person-card relative flex flex-col rounded-[16px] border border-line bg-white p-[14px] transition-colors duration-300 hover:border-brand-400";

export const Tick = ({ label = "Checked by Zamulk" }: { label?: string }) => <BadgeCheck aria-label={label} className="size-[17px] shrink-0 fill-verified text-white" strokeWidth={2.2} />;

/** Said in words, because a missing tick is easy to miss. */
export const NotChecked = () => (
  <span className="inline-flex items-center gap-[5px] rounded-[6px] bg-[#FFF6EA] py-[2px] pr-[8px] pl-[6px] text-[12px] font-semibold whitespace-nowrap text-[#8A5300]">
    <ShieldAlert aria-hidden className="size-[14px]" strokeWidth={2} /> Not verified
  </span>
);

export function Rating({ value, count }: { value: number; count: number }) {
  return (
    <span className="inline-flex items-center gap-[5px] whitespace-nowrap">
      <Star className="size-[13px] fill-[#f6b01e] text-[#f6b01e]" />
      <b className="font-semibold text-ink">{value}</b> ({count})
    </span>
  );
}

const Facts = ({ children }: { children: ReactNode }) => <div className="mt-[14px] flex items-center justify-between gap-[10px] border-t border-line pt-[11px] text-[13px] text-muted [&_b]:font-semibold [&_b]:text-ink">{children}</div>;

function Actions({ href, view, name, agency, id }: { href: string; view: string; name: string; agency: string; id: string }) {
  return (
    <div className="mt-[12px] grid grid-cols-2 gap-[8px] text-[13.5px]">
      <Link href={href} className={`${lineBtn} h-[38px]`}>
        {view}
      </Link>
      <button type="button" onClick={() => requestContact({ id, agency, title: `Talk to ${name}`, via: "whatsapp" })} aria-label={`WhatsApp ${name}`} className={`${waBtn} h-[38px]`}>
        <WhatsAppIcon className="size-[17px]" /> WhatsApp
      </button>
    </div>
  );
}

export function AgentCard({ b, i = 0 }: { b: Broker; i?: number }) {
  return (
    <article className={card} style={delay(i * 50)}>
      <div className="flex gap-[14px]">
        <Link href={agentPath(b)} tabIndex={-1} aria-hidden className="relative h-[96px] w-[84px] shrink-0 overflow-hidden rounded-[12px] bg-page">
          <Face name={b.name} photo={b.photo} sizes="84px" className="text-[24px]" />
        </Link>
        <div className="min-w-0 flex-1 text-[13px] leading-[1.5] text-muted">
          <h3 className="flex items-center gap-[6px] text-[15.5px] leading-snug font-semibold text-ink">
            <Link href={agentPath(b)} className="truncate hover:text-brand-600">
              {b.name}
            </Link>
            {b.verified && <Tick />}
          </h3>
          <div className="truncate">{b.agency}</div>
          <div className="truncate">{b.areas.map(areaLabel).join(", ")}</div>
          <div className="flex items-center gap-[10px]">
            {b.verified ? <Rating value={b.rating} count={b.reviews} /> : <NotChecked />}
            <span className="truncate">{b.langs.join(", ")}</span>
          </div>
        </div>
      </div>
      <Facts>
        <span>{b.verified ? <><b>{b.deals}</b> deals this year</> : "New on Zamulk"}</span>
        <span>
          Replies in <b>{b.replyMins} min</b>
        </span>
      </Facts>
      <Actions href={agentPath(b)} view="View profile" name={b.name} agency={b.agency} id={`agent-${b.id}`} />
    </article>
  );
}

const TINT = ["bg-[#EAF4FF]", "bg-[#E9F8F1]", "bg-[#FFF6EA]"];

export function Faces({ a }: { a: Agency }) {
  const team = teamOf(a);
  return (
    <span className="flex items-center text-[13px] text-muted">
      {team.map((b) => (
        <span key={b.id} className="relative -mr-[8px] size-[32px] overflow-hidden rounded-full bg-page ring-2 ring-white">
          <Face name={b.name} photo={b.photo} sizes="32px" className="text-[11px]" />
        </span>
      ))}
      <span className={team.length ? "ml-[18px]" : ""}>
        {a.team} {a.team === 1 ? "agent" : "agents"}
      </span>
    </span>
  );
}

/** An agency's mark, or its initials while it has none. */
export function Mark({ a, className = "" }: { a: Agency; className?: string }) {
  if (a.logo) return <Image src={a.logo} alt="" width={40} height={36} className="h-[34px] w-[40px] object-contain mix-blend-multiply" />;
  return <span aria-hidden className={`text-[17px] font-semibold text-[#5b6b82] ${className}`}>{a.name.split(" ").slice(0, 2).map((w) => w[0]).join("")}</span>;
}

export function AgencyCard({ a, i = 0, area, city }: { a: Agency; i?: number; area?: string; city?: string }) {
  return (
    <article className={card} style={delay(i * 50)}>
      <div className="flex items-center gap-[14px]">
        <span className={`grid size-[60px] shrink-0 place-items-center rounded-[12px] ${a.verified ? TINT[i % 3] : "bg-page"}`}>
          <Mark a={a} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="flex items-center gap-[6px] text-[15.5px] leading-snug font-semibold text-ink">
            <Link href={agencyPath(a)} className="truncate hover:text-brand-600">
              {a.name}
            </Link>
            {a.verified && <Tick />}
          </h3>
          <div className="mt-[3px] flex items-center gap-[5px] text-[13px] text-muted">
            <MapPin className="size-[14px] shrink-0 text-brand-600" strokeWidth={1.8} />
            <span className="truncate">{areasFor(a, area, city).join(", ")}</span>
          </div>
        </div>
      </div>
      <div className="mt-[13px] flex items-center justify-between gap-[10px] text-[13px] text-muted">
        <Faces a={a} />
        {a.verified ? <Rating value={a.rating} count={a.reviews} /> : <NotChecked />}
      </div>
      <Facts>
        <span>
          <b>{a.listings}</b> listings
        </span>
        <span>
          Replies in <b>{a.replyMins} min</b>
        </span>
      </Facts>
      <Actions href={agencyPath(a)} view="View agency" name={a.name} agency={a.name} id={`agency-${agencyPath(a).split("/").pop()}`} />
    </article>
  );
}

/** A home in a profile: photo, price, what it is and where. */
export function HomeCard({ l }: { l: Listing }) {
  return (
    <Link href={l.path} className="img-zoom group block">
      <span className="relative block aspect-[16/10] overflow-hidden rounded-[12px] bg-page">
        <Image src={l.img} alt="" fill sizes="(min-width: 1024px) 300px, 70vw" className="object-cover" />
      </span>
      <span className="mt-[10px] block text-[15.5px] font-semibold text-ink tabular-nums">
        {formatPKR(l.price)}
        {l.purpose === "rent" && <span className="text-[13px] font-normal text-muted"> a month</span>}
      </span>
      <span className="mt-[1px] block truncate text-[13.5px] text-ink group-hover:text-brand-600">{l.title}</span>
      <span className="block truncate text-[13px] text-muted">
        {l.block}, {l.society}
      </span>
    </Link>
  );
}
