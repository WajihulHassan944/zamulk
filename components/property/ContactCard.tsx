"use client";

import Link from "next/link";
import { BadgeCheck, CalendarDays, CheckCircle2, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { WhatsAppIcon } from "../icons";
import { SafeNote } from "../dash/SafeNote";
import { MessageButton, requestContact } from "../LeadGate";
import { account, VISIT_TIMES as TIMES } from "@/lib/account";
import { agentFor, agentPath } from "@/lib/agents";
import { Face } from "../agents/Face";
import { NotChecked } from "../agents/parts";


/** Sticky agent card with an inline "Book a visit" picker for the next five days. */
export function ContactCard({ id, title, agency, city, replyMins }: { id: string; title: string; agency: string; city: string; replyMins: number }) {
  const b = agentFor({ agency, city });
  const [days, setDays] = useState<{ wd: string; d: string }[]>([]);
  const [day, setDay] = useState(0);
  const [time, setTime] = useState(1);
  const [booked, setBooked] = useState(false);

  // Dates are computed on the client so a statically built page never shows stale days.
  useEffect(() => {
    const t = new Date();
    const next = Array.from({ length: 5 }, (_, i) => {
      const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + i + 1);
      return {
        wd: d.toLocaleDateString("en-GB", { weekday: "short" }),
        d: d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
      };
    });
    const id = requestAnimationFrame(() => setDays(next));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div className="space-y-[14px]">
      <div className="card overflow-hidden">
        <Link href={agentPath(b)} className="flex items-center gap-[14px] px-[18px] pt-[18px]">
          <span className="relative size-[60px] shrink-0 overflow-hidden rounded-full">
            <Face name={b.name} photo={b.photo} sizes="60px" className="text-[19px]" />
          </span>
          <span className="min-w-0">
            <span className="flex items-center gap-[5px] text-[16px] font-semibold text-ink">
              {b.name} {b.verified && <BadgeCheck className="size-[16px] fill-brand-600 text-white" aria-label="Verified agent" />}
            </span>
            <span className="block truncate text-[13px] text-muted">{agency}</span>
            <span className="mt-[2px] block text-[13px] text-muted">Replies in about {replyMins} min</span>
            {!b.verified && <span className="mt-[6px] block"><NotChecked /></span>}
          </span>
        </Link>
        <div className="grid grid-cols-[1.4fr_1fr] gap-[10px] px-[18px] pt-[16px] pb-[18px]">
          <MessageButton id={id} agency={agency} title={title} label="Message on Zamulk" className="col-span-2 h-[46px] rounded-[11px] text-[14.5px]" />
          <button onClick={() => requestContact({ id, agency, title, via: "whatsapp" })} className="flex h-[44px] items-center justify-center gap-[8px] rounded-[11px] border border-[#bfe6cd] bg-[#e9f8ef] text-[14.5px] font-semibold text-ink transition hover:bg-[#dbf4e5]">
            <WhatsAppIcon className="size-[19px] text-[#1faa53]" /> WhatsApp
          </button>
          <button onClick={() => requestContact({ id, agency, title, via: "call" })} className="flex h-[44px] items-center justify-center gap-[8px] rounded-[11px] border border-[#d9e1ec] bg-white text-[14.5px] font-semibold text-ink transition hover:border-brand-400">
            <Phone className="size-[16px] fill-ink" strokeWidth={1.5} /> Call
          </button>
          <SafeNote className="col-span-2 mt-[4px]" />
        </div>
      </div>

      <div id="visit" className="card scroll-mt-[100px] px-[18px] pt-[16px] pb-[18px]">
        {booked ? (
          <div className="pop-in py-[12px] text-center">
            <CheckCircle2 className="mx-auto size-[46px] text-verified" strokeWidth={1.8} />
            <div className="mt-[10px] text-[16px] font-semibold text-ink">Visit requested</div>
            <p className="mt-[4px] text-[13.5px] text-muted">
              {days[day]?.wd} {days[day]?.d}, {TIMES[time]}. {b.name.split(" ")[0]} will confirm on WhatsApp. It’s saved in <Link href="/account/visits" className="text-brand-600 hover:underline">your account</Link>.
            </p>
            <button onClick={() => setBooked(false)} className="mt-[12px] text-[13.5px] font-semibold text-brand-600 hover:underline">
              Change time
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-[10px]">
              <CalendarDays className="size-[20px] text-brand-600" />
              <span className="text-[16px] font-semibold text-ink">Book a visit</span>
            </div>
            <div className="mt-[12px] grid grid-cols-5 gap-[6px]">
              {(days.length ? days : Array.from({ length: 5 }, () => null)).map((d, i) => (
                <button
                  key={i}
                  onClick={() => setDay(i)}
                  disabled={!d}
                  aria-pressed={day === i}
                  className={`slot h-[50px] flex-col leading-tight ${day === i ? "is-on" : ""}`}
                >
                  {d ? (
                    <>
                      <span className="text-[12.5px] font-semibold">{d.wd}</span>
                      <span className="text-[12px] opacity-80">{d.d}</span>
                    </>
                  ) : (
                    <span className="h-[10px] w-[24px] rounded bg-line" />
                  )}
                </button>
              ))}
            </div>
            <p className="mt-[14px] text-[13px] text-muted">Select a time</p>
            <div className="mt-[8px] grid grid-cols-4 gap-[6px]">
              {TIMES.map((t, i) => (
                <button key={t} onClick={() => setTime(i)} aria-pressed={time === i} className={`slot h-[36px] text-[12.5px] font-semibold ${time === i ? "is-on" : ""}`}>
                  {t}
                </button>
              ))}
            </div>
            <button onClick={() => {
              account.bookVisit({ id, day: `${days[day].wd} ${days[day].d}`, time: TIMES[time] });
              setBooked(true);
            }} disabled={!days.length} className="btn-primary mt-[16px] h-[44px] w-full rounded-[11px] text-[14.5px] font-semibold">
              Confirm visit
            </button>
          </>
        )}
      </div>
    </div>
  );
}
