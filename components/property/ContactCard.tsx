"use client";

import Image from "next/image";
import { BadgeCheck, CalendarDays, CheckCircle2, ChevronRight, Mail, Phone, PhoneCall, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { WhatsAppIcon } from "../icons";
import { requestContact } from "../LeadGate";

const TIMES = ["10:00 AM", "12:00 PM", "3:00 PM", "5:00 PM"];

/** Sticky agent card with an inline "Book a visit" picker for the next five days. */
export function ContactCard({ id, title, agency, agencyLogo, replyMins }: { id: string; title: string; agency: string; agencyLogo: string; replyMins: number }) {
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
        <a href="#" className="flex items-center gap-[12px] border-b border-line px-[18px] py-[14px] transition hover:bg-page">
          <span className="grid size-[46px] place-items-center rounded-[12px] bg-[#eef1f6]">
            <Image src={agencyLogo} alt="" width={30} height={30} className="h-[30px] w-auto object-contain" />
          </span>
          <span className="flex-1">
            <span className="flex items-center gap-[5px] text-[15.5px] font-bold text-ink">
              {agency} <BadgeCheck className="size-[17px] fill-brand-500 text-white" />
            </span>
            <span className="text-[12.5px] text-muted">Verified Agency · Since 2018</span>
          </span>
          <ChevronRight className="size-[18px] text-ink/60" />
        </a>
        <div className="flex items-center gap-[14px] px-[18px] pt-[16px]">
          <span className="relative size-[72px] shrink-0 overflow-hidden rounded-full ring-4 ring-brand-50">
            <Image src="/img/broker-1.jpg" alt="Hamza Saeed" fill sizes="72px" className="object-cover" />
          </span>
          <div>
            <div className="text-[16.5px] font-bold text-ink">Hamza Saeed</div>
            <div className="text-[13px] text-muted">Senior Property Consultant</div>
            <div className="mt-[5px] flex items-center gap-[6px] text-[13px] font-medium text-ink">
              <span className="live-dot" /> Replies in ~{replyMins} min
            </div>
          </div>
        </div>
        <div className="grid grid-cols-[1.4fr_1fr] gap-[10px] px-[18px] pt-[16px] pb-[18px]">
          <button onClick={() => requestContact({ id, agency, title, via: "whatsapp" })} className="flex h-[44px] items-center justify-center gap-[8px] rounded-[11px] bg-[#1faa53] text-[14.5px] font-semibold text-white shadow-[0_8px_18px_-10px_rgb(31_170_83/0.9)] transition hover:brightness-105 active:scale-[0.98]">
            <WhatsAppIcon className="size-[19px]" /> WhatsApp
          </button>
          <button onClick={() => requestContact({ id, agency, title, via: "call" })} className="flex h-[44px] items-center justify-center gap-[8px] rounded-[11px] border border-[#d9e1ec] bg-white text-[14.5px] font-semibold text-ink transition hover:border-brand-400">
            <Phone className="size-[16px] fill-ink" strokeWidth={1.5} /> Call
          </button>
        </div>
      </div>

      <div className="card px-[18px] pt-[16px] pb-[18px]">
        {booked ? (
          <div className="pop-in py-[12px] text-center">
            <CheckCircle2 className="mx-auto size-[46px] text-verified" strokeWidth={1.8} />
            <div className="mt-[10px] text-[16px] font-bold text-ink">Visit requested</div>
            <p className="mt-[4px] text-[13.5px] text-muted">
              {days[day]?.wd} {days[day]?.d}, {TIMES[time]}. Hamza will confirm on WhatsApp shortly.
            </p>
            <button onClick={() => setBooked(false)} className="mt-[12px] text-[13.5px] font-semibold text-brand-600 hover:underline">
              Change time
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-[10px]">
              <CalendarDays className="size-[20px] text-brand-600" />
              <span className="text-[16px] font-bold text-ink">Book a visit</span>
            </div>
            <p className="mt-[3px] text-[13px] text-muted">Select a date from the next 5 days</p>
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
            <button onClick={() => setBooked(true)} disabled={!days.length} className="btn-primary mt-[16px] h-[44px] w-full rounded-[11px] text-[14.5px] font-semibold">
              Confirm visit
            </button>
          </>
        )}
      </div>

      <div className="flex items-center gap-[10px] rounded-[14px] border border-[#cfeedd] bg-[#eefaf3] px-[16px] py-[12px] text-[13px] text-ink">
        <ShieldCheck className="size-[19px] shrink-0 text-verified" />
        Zamulk verified agency · Availability re-confirmed today
      </div>

      <div className="card divide-y divide-line">
        <button className="flex w-full items-center gap-[12px] px-[18px] py-[13px] text-[14px] font-semibold text-ink transition hover:bg-page">
          <Mail className="size-[17px] text-brand-600" /> Message agent <ChevronRight className="ml-auto size-[17px] text-ink/50" />
        </button>
        <button className="flex w-full items-center gap-[12px] px-[18px] py-[13px] text-[14px] font-semibold text-ink transition hover:bg-page">
          <PhoneCall className="size-[17px] text-brand-600" /> Request callback <ChevronRight className="ml-auto size-[17px] text-ink/50" />
        </button>
      </div>
    </div>
  );
}
