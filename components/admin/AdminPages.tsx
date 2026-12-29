"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { BadgeCheck, Clock3, Flag, House, UserPlus, Users, UsersRound } from "lucide-react";
import { Card, Goal, Greeting, Initials, Kpi, MoreLink, PERIODS, Pills, Ranking, SampleNote, Split, Stats, Status, Timeline, TrendChart, series, total, type Period } from "../dash/kit";
import { decide, useAgents, useQueue, verify } from "./data";
import { Waiting } from "./Modules";
import { brokers } from "@/lib/agents";
import { formatPKR, listings } from "@/lib/listings";

type Item = ReturnType<typeof useQueue>[number];

const LEADING = [...brokers].sort((a, b) => b.deals - a.deals).slice(0, 4).map((b) => ({ id: b.id, name: b.name, sub: `${b.agency} · replies in ${b.replyMins} min`, photo: b.photo, value: b.deals }));
/** Example activity until there is a server. */
const ACTIVITY = [
  { time: "18 min", title: "Reported as sold", sub: "2 bed flat, E-11 Islamabad", tag: "Check", tone: "red", icon: Flag },
  { time: "42 min", title: "New listing", sub: "1 Kanal house, DHA Phase 6", tag: "Listing", tone: "amber", icon: House },
  { time: "1 hour", title: "New agency", sub: "Capital Realtors", tag: "Agent", tone: "blue", icon: BadgeCheck },
  { time: "2 hours", title: "New seller joined", sub: "Citi Housing, Faisalabad", tag: "Account", tone: "green", icon: UserPlus },
] as const;

function Listing({ l }: { l: Item }) {
  return (
    <li className="flex flex-wrap items-center gap-x-[14px] gap-y-[10px] border-t border-line py-[13px] first:border-0 first:pt-0 last:pb-0">
      <span className="relative h-[58px] w-[80px] shrink-0 overflow-hidden rounded-[11px] bg-page">
        <Image src={l.img} alt="" fill sizes="80px" unoptimized={l.img.startsWith("data:")} className="object-cover" />
      </span>
      <span className="min-w-0 flex-1 basis-[180px]">
        <span className="block truncate text-[15px] font-medium text-ink">{l.title}, {formatPKR(l.price)}{l.purpose === "Rent" && " a month"}</span>
        <span className="block truncate text-[13px] text-muted">{l.place} · {l.by} · {l.added}</span>
      </span>
      {l.status === "In review" ? (
        <span className="flex gap-[8px]">
          <button onClick={() => decide(l.id, "Rejected")} className="h-[38px] rounded-full bg-white px-[16px] text-[13.5px] text-ink ring-1 ring-line hover:ring-brand-400">
            Reject
          </button>
          <button onClick={() => decide(l.id, "Live")} className="btn-primary h-[38px] rounded-full px-[18px] text-[13.5px] font-medium">
            Approve
          </button>
        </span>
      ) : (
        <Status>{l.status}</Status>
      )}
    </li>
  );
}

function Agents({ only }: { only?: "waiting" }) {
  const list = useAgents().filter((a) => !only || !a.verified);
  if (!list.length) return <p className="text-[14px] text-muted">Everyone is verified.</p>;
  return (
    <ul>
      {list.map((a) => (
        <li key={a.id} className="flex items-center gap-[12px] border-t border-line py-[12px] first:border-0 first:pt-0 last:pb-0">
          {a.photo ? (
            <span className="relative size-[42px] shrink-0 overflow-hidden rounded-full">
              <Image src={a.photo} alt="" fill sizes="42px" unoptimized={a.photo.startsWith("data:")} className="object-cover" />
            </span>
          ) : (
            <Initials name={a.name} className="size-[42px] text-[14px]" />
          )}
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-[5px] text-[14.5px] font-medium text-ink">
              {a.name} {a.verified && <BadgeCheck className="size-[16px] fill-brand-600 text-white" aria-label="Verified" />}
            </span>
            <span className="block truncate text-[13px] text-muted">{a.agency}{!only && ` · ${a.deals} deals`}</span>
          </span>
          <button onClick={() => verify(a.id, !a.verified)} className="h-[36px] rounded-full bg-white px-[15px] text-[13.5px] text-ink ring-1 ring-line hover:ring-brand-400">
            {a.verified ? "Remove badge" : "Verify"}
          </button>
        </li>
      ))}
    </ul>
  );
}

export function AdminDashboard() {
  const [period, setPeriod] = useState<Period>("Month");
  const queue = useQueue();
  const agents = useAgents();
  const waiting = queue.filter((l) => l.status === "In review");
  const s = series(period, 42, 4);
  const cities = Object.entries(listings.reduce<Record<string, number>>((m, l) => ({ ...m, [l.city]: (m[l.city] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);
  return (
    <div className="space-y-[16px] lg:space-y-[20px]">
      <Greeting name="Admin" line={`${waiting.length} listings to check`}>
        <Pills label="Period" value={period} options={PERIODS} onChange={setPeriod} />
      </Greeting>
      <div className="grid grid-cols-2 gap-[12px] lg:grid-cols-4 lg:gap-[20px]">
        <Kpi icon={Clock3} label="To check" value={String(waiting.length)} sub="Listings waiting" />
        <Kpi icon={House} label="Live listings" value={String(listings.length)} sub={`Across ${cities.length} cities`} trend={[30, 31, 33, 34, 36, 37, 39, 41]} />
        <Kpi icon={Users} label="Verified agents" value={String(agents.filter((a) => a.verified).length)} sub={`${agents.filter((a) => !a.verified).length} waiting`} />
        <Kpi icon={UsersRound} label="New accounts" value={String(Math.round(total(s.now) * 0.12))} sub={`This ${period.toLowerCase()}`} trend={s.now.slice(0, 8)} />
      </div>
      <div className="grid grid-cols-1 items-start gap-[16px] lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-[20px] xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-[16px] lg:space-y-[20px]">
          <Card title="Listings to check" note={`${waiting.length} waiting`} action={<MoreLink href="/admin/listings">All listings</MoreLink>}>
            {waiting.length ? <ul>{waiting.slice(0, 4).map((l) => <Listing key={l.id} l={l} />)}</ul> : <p className="text-[14px] text-muted">All done. New listings appear here.</p>}
          </Card>
          <Card title="Enquiries on the site">
            <TrendChart {...s} unit="Enquiries" />
            <Stats items={[["Enquiries", total(s.now).toLocaleString("en-US")], ["WhatsApp", "71%"], ["Calls", "29%"], ["Average reply", "11 min"]]} />
          </Card>
          <div className="grid gap-[16px] md:grid-cols-2 lg:gap-[20px]">
            <Card title="Latest activity">
              <Timeline items={[...ACTIVITY]} />
            </Card>
            <Card title="Leading agents" action={<MoreLink href="/admin/agents">All agents</MoreLink>}>
              <Ranking unit="deals" items={LEADING} />
            </Card>
          </div>
        </div>
        <div className="space-y-[16px] lg:space-y-[20px]">
          <Card title="Also waiting">
            <Waiting />
          </Card>
          <Card title="Agents to verify" action={<MoreLink href="/admin/agents">All agents</MoreLink>}>
            <Agents only="waiting" />
          </Card>
          <Card title="Checked within a day">
            <Goal done={46} of={50} noun="listings checked in 24 hours" chips={["4 took longer"]} />
          </Card>
          <Card title="Listings by city">
            <Split items={[...cities.slice(0, 3), ["Other", cities.slice(3).reduce((t, [, n]) => t + n, 0)]]} />
          </Card>
        </div>
      </div>
      <SampleNote />
    </div>
  );
}

const TABS = ["In review", "Live", "Rejected"] as const;
export function AdminListings() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("In review");
  const q = useSearchParams().get("q")?.toLowerCase() ?? "";
  const found = useQueue().filter((l) => `${l.title} ${l.place} ${l.by} ${l.id}`.toLowerCase().includes(q));
  const list = found.filter((l) => l.status === tab);
  return (
    <div className="space-y-[18px]">
      <div className="flex flex-wrap items-center justify-between gap-[12px]">
        <div>
          <h1 className="font-display text-[26px] font-bold text-ink lg:text-[32px]">Listings</h1>
          {q && (
            <p className="mt-[4px] text-[14px] text-muted">
              {found.length} found for “{q}” ({TABS.map((t) => `${found.filter((l) => l.status === t).length} ${t.toLowerCase()}`).join(", ")}) ·{" "}
              <Link href="/admin/listings" className="font-medium text-brand-600 hover:underline">
                Clear
              </Link>
            </p>
          )}
        </div>
        <Pills label="Status" value={tab} options={TABS} onChange={setTab} />
      </div>
      <Card>{list.length ? <ul>{list.map((l) => <Listing key={l.id} l={l} />)}</ul> : <p className="py-[14px] text-center text-[14px] text-muted">Nothing here right now.</p>}</Card>
    </div>
  );
}

export function AdminAgents() {
  return (
    <div className="space-y-[18px]">
      <h1 className="font-display text-[26px] font-bold text-ink lg:text-[32px]">Agents</h1>
      <Card>
        <Agents />
      </Card>
    </div>
  );
}
