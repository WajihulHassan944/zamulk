"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarDays, Coins, Flame, House, Layers, Phone, Users } from "lucide-react";
import { Card, Goal, Greeting, Initials, Kpi, MoreLink, PERIODS, Pills, Ranking, SampleNote, Split, Stats, Timeline, TrendChart, series, total, type Period } from "../dash/kit";
import { useDesk } from "./store";
import { useAccount } from "@/lib/account";
import { AGENDA, STAGES, TEAM, WA_FEED, fmtShort, regById, splitOf, type Stage } from "@/lib/desk";

const COLUMNS: Stage[] = ["Contacted", "Viewing", "Offer", "Closed"];
const GOAL = 14;

/** The agent's morning: what came in, what is due today, and where every deal stands. */
export function Dashboard() {
  const { register, leads, deals, staleCount, confirmAll, toast } = useDesk();
  const { user } = useAccount();
  const [period, setPeriod] = useState<Period>("Month");
  const [show, setShow] = useState<"All" | "Hot">("All");
  const s = series(period, 5, 1);
  const enquiries = total(s.now);
  const fresh = leads.filter((l) => l.stage === "New").length;
  const visits = AGENDA.filter((a) => a.kind === "Viewing").length;
  const earned = deals.filter((d) => d.month === "2026-12").reduce((t, d) => t + splitOf(d).agency, 0);
  const sources = Object.entries(leads.reduce<Record<string, number>>((m, l) => ({ ...m, [l.source]: (m[l.source] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);
  const open = leads.filter((l) => l.stage !== "New" && l.stage !== "Closed");
  const worth = [...new Set(open.map((l) => l.property))].map(regById).reduce((t, p) => t + (p?.purpose === "Sale" ? p.price : 0), 0);
  const closed = deals.filter((d) => d.status === "Paid" || d.step >= 3).length;
  const top = sources.slice(0, 3);
  const rest = sources.slice(3).reduce((t, [, n]) => t + n, 0);

  return (
    <div className="space-y-[16px] lg:space-y-[20px]">
      <Greeting name={user?.role === "agent" ? user.name : "Ali"} line={`${fresh} new leads, ${visits} visits today`}>
        <Pills label="Period" value={period} options={PERIODS} onChange={setPeriod} />
      </Greeting>

      <div className="grid grid-cols-2 gap-[12px] lg:grid-cols-4 lg:gap-[20px]">
        <Kpi icon={Users} label="New leads" value={String(fresh)} sub="Waiting for a reply" trend={[3, 5, 4, 6, 5, 7, 6, 8]} />
        <Kpi icon={Layers} label="Live listings" value={String(register.filter((r) => r.published).length)} sub={`${register.length} in your register`} trend={[5, 5, 6, 6, 7, 7, 8, 8]} />
        <Kpi icon={CalendarDays} label="Visits today" value={String(visits)} sub="Next at 11:00 AM" trend={[2, 1, 3, 2, 4, 2, 3, 3]} />
        <Kpi icon={Coins} label="Agency commission" value={fmtShort(earned)} sub="This month, PKR" trend={[2, 3, 3, 5, 4, 6, 7, 9]} />
      </div>

      <div className="grid grid-cols-1 items-start gap-[16px] lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-[20px] xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-[16px] lg:space-y-[20px]">
          <Card title="Enquiries" action={<MoreLink href="/desk/reports">Reports</MoreLink>}>
            <TrendChart {...s} unit="Enquiries" />
            <Stats items={[["Enquiries", enquiries.toLocaleString("en-US")], ["Replied", "94%"], ["Visits booked", String(Math.round(enquiries * 0.21))], ["Average reply", "9 min"]]} />
          </Card>

          <Card title="Deals in progress" note={`Homes worth PKR ${fmtShort(worth)}`} action={<Pills label="Which leads" value={show} options={["All", "Hot"] as const} onChange={setShow} />}>
            <div className="swipe-row -mx-[18px] flex gap-[12px] overflow-x-auto px-[18px] xl:mx-0 xl:grid xl:grid-cols-4 xl:px-0">
              {COLUMNS.map((c) => {
                const list = leads.filter((l) => l.stage === c && (show === "All" || l.hot));
                const last = c === STAGES[STAGES.length - 1];
                return (
                  <div key={c} className={`w-[210px] shrink-0 rounded-[14px] p-[10px] xl:w-auto ${last ? "bg-navy-800" : "bg-page"}`}>
                    <div className={`flex justify-between px-[4px] pb-[9px] text-[13.5px] font-medium ${last ? "text-white" : "text-ink"}`}>
                      <span className="flex items-center gap-[8px]">
                        <i aria-hidden className={`size-[8px] rounded-full ${last ? "bg-[#7fd6a4]" : "bg-brand-500"}`} /> {c}
                      </span>
                      <span className={last ? "text-white/70" : "text-muted"}>{list.length}</span>
                    </div>
                    <div className="space-y-[8px]">
                      {list.slice(0, 2).map((l) => (
                        <Link key={l.id} href={`/desk/leads?open=${l.id}`} className={`block rounded-[11px] p-[11px] transition ${last ? "bg-white/10 text-white hover:bg-white/15" : "bg-white text-ink ring-1 ring-line hover:ring-brand-400"}`}>
                          <span className="flex items-center gap-[8px]">
                            <Initials name={l.name} className="size-[28px] text-[11px]" />
                            <span className="min-w-0 flex-1 truncate text-[13.5px] font-semibold">{l.name}</span>
                            {l.hot && (
                              <span title="Hot lead" className="grid size-[22px] shrink-0 place-items-center rounded-full bg-[#fdecec] text-[#c2410c]">
                                <Flame className="size-[13px]" strokeWidth={2.2} aria-label="Hot lead" />
                              </span>
                            )}
                          </span>
                          <span className={`mt-[8px] block truncate text-[12.5px] ${last ? "text-white/75" : "text-muted"}`}>{l.need}</span>
                          <span className="mt-[2px] block truncate text-[12.5px]">{l.budget}</span>
                        </Link>
                      ))}
                      {!list.length && <p className={`px-[4px] py-[10px] text-[12.5px] ${last ? "text-white/70" : "text-muted"}`}>None right now</p>}
                      {list.length > 2 && (
                        <Link href="/desk/leads" className={`block py-[6px] text-center text-[12.5px] font-semibold hover:underline ${last ? "text-white" : "text-ink"}`}>
                          View all {list.length}
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <div className="grid gap-[16px] md:grid-cols-2 lg:gap-[20px]">
            <Card title="New messages" action={<MoreLink href="/desk/leads">Open leads</MoreLink>}>
              <ul>
                {WA_FEED.map((m) => {
                  const lead = leads.find((l) => l.name === m.name);
                  return (
                    <li key={m.name} className="border-t border-line first:border-0">
                      <Link href={lead ? `/desk/leads?open=${lead.id}` : "/desk/leads"} className="group flex items-center gap-[12px] py-[11px]">
                        <Initials name={m.name} className="size-[40px] text-[13.5px]" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[14px] font-semibold text-ink group-hover:text-brand-600">{m.name}</span>
                          <span className="block truncate text-[13px] text-muted">{m.msg}</span>
                        </span>
                        <span className="shrink-0 text-[12.5px] text-muted">{m.ago}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </Card>
            <Card title="Your team" action={<MoreLink href="/desk/team">Team</MoreLink>}>
              <Ranking unit="deals" items={TEAM.map((m) => ({ id: m.id, name: m.name, sub: `${m.leads} leads · replies in ${m.replyMins} min`, photo: m.photo, value: m.deals }))} />
            </Card>
          </div>
        </div>

        <div className="space-y-[16px] lg:space-y-[20px]">
          {staleCount > 0 && (
            <div className="flex items-center gap-[12px] rounded-[20px] bg-[#FFF6EA] p-[16px]">
              <p className="flex-1 text-[14px] leading-snug text-ink">
                <b className="font-semibold">{staleCount} listings</b> need a fresh check with the owner.
              </p>
              <button onClick={() => (confirmAll(), toast(`${staleCount} listings confirmed`))} className="h-[38px] shrink-0 rounded-full bg-white px-[15px] text-[13.5px] font-medium text-ink ring-1 ring-line hover:ring-brand-400">
                Confirm all
              </button>
            </div>
          )}
          <Card title="Today" note={`${AGENDA.length} things to do`}>
            <Timeline items={AGENDA.map((a) => ({ time: a.time, title: a.title, sub: a.who, ...(a.kind === "Viewing" ? { tag: "Visit", tone: "blue" as const, icon: House } : { tag: "Call", tone: "amber" as const, icon: Phone }) }))} />
          </Card>
          <Card title="Goal this quarter">
            <Goal done={closed} of={GOAL} noun="deals closed" chips={[`${Math.max(0, GOAL - closed)} to go`, `${deals.length - closed} in progress`]} />
          </Card>
          <Card title="Where leads come from" action={<MoreLink href="/desk/reports">Detail</MoreLink>}>
            <Split items={rest ? [...top, ["Other", rest]] : top} />
          </Card>
        </div>
      </div>
      <SampleNote />
    </div>
  );
}
