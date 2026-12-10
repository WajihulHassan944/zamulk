"use client";

import Image from "next/image";
import { BarChart3, Download, Target } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { TEAM } from "@/lib/desk";
import { useTween } from "../ui/useTween";
import { useDesk } from "./store";

const MONTHS = [
  { m: "Jul", v: 520_000 },
  { m: "Aug", v: 610_000 },
  { m: "Sep", v: 480_000 },
  { m: "Oct", v: 710_000 },
  { m: "Nov", v: 840_000 },
  { m: "Dec", v: 1_140_000 },
];
const RANGES = [
  { id: "30", label: "30 days", k: 1 },
  { id: "90", label: "90 days", k: 2.8 },
  { id: "365", label: "12 months", k: 10.5 },
] as const;
const SOURCES = [
  { s: "WhatsApp", leads: 96, conv: 9.4, c: "#1faa53" },
  { s: "Zamulk", leads: 71, conv: 7.0, c: "#1875e5" },
  { s: "Wanted", leads: 22, conv: 13.6, c: "#e11d48" },
  { s: "Walk-in", leads: 17, conv: 17.6, c: "#b45309" },
  { s: "Facebook", leads: 13, conv: 3.1, c: "#1877f2" },
];
const lakh = (n: number) => Math.round(n).toLocaleString("en-IN");

export function Reports() {
  const { register, isStale, toast } = useDesk();
  const [range, setRange] = useState<(typeof RANGES)[number]["id"]>("30");
  const k = RANGES.find((r) => r.id === range)!.k;
  const [target, setTarget] = useState(800_000);
  const [hover, setHover] = useState<number | null>(null);
  const max = 1_300_000;
  const hit = MONTHS.filter((x) => x.v >= target).length;
  const totalLeads = Math.round(SOURCES.reduce((a, s) => a + s.leads, 0) * k);
  const tLeads = useTween(totalLeads, 700);

  const fresh = register.filter((r) => (r.status === "Available" || r.status === "Booked") && r.confirmedDays < 4).length;
  const due = register.filter((r) => (r.status === "Available" || r.status === "Booked") && r.confirmedDays >= 4 && !isStale(r)).length;
  const stale = register.filter(isStale).length;
  const health = [
    { label: "Fresh (under 4 days)", n: fresh, c: "#16a34a" },
    { label: "Due soon (4–6 days)", n: due, c: "#f59e0b" },
    { label: "Stale (7+ days)", n: stale, c: "#ef4444" },
  ];
  const hTotal = Math.max(1, fresh + due + stale);
  let acc = 0;

  return (
    <div className="desk-page">
      <div className="flex items-center gap-[14px]">
        <BarChart3 className="size-[34px] text-brand-600" strokeWidth={1.6} />
        <div>
          <h1 className="text-[26px] font-bold text-ink">Reports</h1>
          <p className="text-[14px] text-muted">Where your leads come from, who converts them and what it earns.</p>
        </div>
        <div className="relative grid h-[42px] grid-cols-3 rounded-[11px] sm:ml-auto border border-line bg-white p-[3px] text-[13.5px] font-semibold">
          <span className="seg-thumb absolute top-[3px] bottom-[3px] left-[3px] w-[calc((100%-6px)/3)] rounded-[8px]" style={{ transform: `translateX(${RANGES.findIndex((r) => r.id === range) * 100}%)` }} />
          {RANGES.map((r) => (
            <button key={r.id} onClick={() => setRange(r.id)} className={`relative z-10 px-[14px] ${range === r.id ? "text-white" : "text-ink/80"}`}>
              {r.label}
            </button>
          ))}
        </div>
        <button onClick={() => toast("Report emailed to ali@enclave.pk as PDF")} className="flex h-[42px] items-center gap-[8px] rounded-[11px] border border-line bg-white px-[16px] text-[14px] font-semibold text-ink transition hover:border-brand-400">
          <Download className="size-[16px]" /> Email PDF
        </button>
      </div>

      <div className="mt-[14px] grid grid-cols-1 gap-[14px] sm:mt-[16px] lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        {/* Commission by month with an adjustable target line */}
        <section className="desk-card p-[18px]">
          <header className="flex items-start">
            <div>
              <h2 className="text-[16px] font-bold text-ink">Commission by month</h2>
              <p className="text-[12.5px] text-muted">
                Target hit in <b className="text-ink">{hit} of 6</b> months · drag the target to plan
              </p>
            </div>
            <div className="ml-auto text-right">
              <div className="flex items-center justify-end gap-[5px] text-[12px] font-semibold text-muted">
                <Target className="size-[13px]" /> Monthly target
              </div>
              <div className="text-[18px] font-bold text-ink tabular-nums">PKR {lakh(target)}</div>
            </div>
          </header>
          <div className="relative mt-[14px] h-[220px]" onMouseLeave={() => setHover(null)}>
            <div className="absolute inset-0 flex items-end gap-[18px] px-[6px]">
              {MONTHS.map((x, i) => {
                const above = x.v >= target;
                return (
                  <div key={x.m} onMouseEnter={() => setHover(i)} className="relative flex h-full flex-1 flex-col justify-end">
                    {hover === i && (
                      <span className="pop-in absolute left-1/2 z-10 -translate-x-1/2 rounded-[8px] bg-ink px-[8px] py-[4px] text-center text-[11.5px] whitespace-nowrap text-white" style={{ bottom: `calc(${(x.v / max) * 100}% + 8px)` }}>
                        <b>PKR {lakh(x.v)}</b>
                        <span className="block text-white/70">{above ? `+${lakh(x.v - target)} over target` : `${lakh(target - x.v)} short`}</span>
                      </span>
                    )}
                    <span className={`bar-grow w-full rounded-t-[8px] transition-colors duration-300 ${above ? "bg-gradient-to-t from-verified to-[#4ade80]" : "bg-gradient-to-t from-[#9fb4cf] to-[#c7d5e6]"} ${hover === i ? "brightness-95" : ""}`} style={{ height: `${(x.v / max) * 100}%`, animationDelay: `${i * 70}ms` }} />
                  </div>
                );
              })}
            </div>
            <div className="pointer-events-none absolute right-0 left-0 border-t-2 border-dashed border-[#f59e0b] transition-[bottom] duration-150" style={{ bottom: `${(target / max) * 100}%` }}>
              <span className="absolute -top-[11px] right-0 rounded-[6px] bg-[#f59e0b] px-[6px] text-[10.5px] font-bold text-white">Target</span>
            </div>
          </div>
          <div className="mt-[6px] flex gap-[18px] px-[6px] text-center text-[12px] font-semibold text-muted">
            {MONTHS.map((x) => (
              <span key={x.m} className="flex-1">
                {x.m}
              </span>
            ))}
          </div>
          <input type="range" min={300_000} max={1_200_000} step={50_000} value={target} onChange={(e) => setTarget(+e.target.value)} aria-label="Monthly commission target" className="range-amber mt-[14px] w-full" style={{ "--p": `${((target - 300_000) / 900_000) * 100}%` } as CSSProperties} />
        </section>

        {/* Leads by source */}
        <section className="desk-card p-[18px]">
          <h2 className="text-[16px] font-bold text-ink">Leads by source</h2>
          <p className="text-[12.5px] text-muted">
            <b className="text-ink tabular-nums">{Math.round(tLeads)}</b> leads in {RANGES.find((r) => r.id === range)!.label} · bar = leads, % = closed
          </p>
          <ul className="mt-[14px] space-y-[13px]">
            {SOURCES.map((s, i) => {
              const n = Math.round(s.leads * k);
              return (
                <li key={s.s}>
                  <div className="flex items-baseline text-[13px]">
                    <span className="font-semibold text-ink">{s.s}</span>
                    <span className="ml-auto font-bold text-ink tabular-nums">{n}</span>
                    <span className={`ml-[10px] w-[52px] text-right text-[12px] font-semibold ${s.conv >= 9 ? "text-verified-dark" : "text-muted"}`}>{s.conv}%</span>
                  </div>
                  <div className="mt-[4px] h-[9px] overflow-hidden rounded-full bg-[#eef2f8]">
                    <span className="block h-full rounded-full transition-[width] duration-700" style={{ width: `${(s.leads / 96) * 100}%`, background: s.c, transitionDelay: `${i * 50}ms` }} />
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-[14px] rounded-[10px] bg-[#f1fbf5] px-[10px] py-[8px] text-[12.5px] text-ink/80">
            <b className="text-verified-dark">Walk-ins and Wanted</b> convert best. Respond to Wanted requests within an hour to keep that rate.
          </p>
        </section>
      </div>

      <div className="mt-[14px] grid grid-cols-1 gap-[14px] lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className="desk-card p-[18px]">
          <h2 className="text-[16px] font-bold text-ink">Agent performance</h2>
          <p className="text-[12.5px] text-muted">Faster first replies close more deals.</p>
          <div className="mt-[12px] grid grid-cols-[minmax(120px,1fr)_1fr_1fr_56px] gap-y-[10px] text-[12px] sm:grid-cols-[minmax(150px,1fr)_1fr_1fr_80px] sm:text-[13px]">
            <span className="text-[12px] font-semibold text-muted">Agent</span>
            <span className="text-[12px] font-semibold text-muted">Leads handled</span>
            <span className="text-[12px] font-semibold text-muted">Avg. first reply</span>
            <span className="text-right text-[12px] font-semibold text-muted">Close rate</span>
            {TEAM.map((m) => {
              const leads = Math.round(m.leads * k);
              const rate = Math.round((m.deals / m.leads) * 1000) / 10;
              return (
                <div key={m.id} className="contents">
                  <span className="flex items-center gap-[8px] font-semibold text-ink">
                    <span className="relative size-[28px] overflow-hidden rounded-full">
                      <Image src={m.photo} alt="" fill sizes="28px" className="object-cover" />
                    </span>
                    {m.name}
                  </span>
                  <span className="flex items-center gap-[8px] pr-[14px]">
                    <span className="h-[7px] flex-1 overflow-hidden rounded-full bg-[#eef2f8]">
                      <span className="block h-full rounded-full bg-brand-600 transition-[width] duration-700" style={{ width: `${(m.leads / 18) * 100}%` }} />
                    </span>
                    <span className="w-[32px] text-right tabular-nums">{leads}</span>
                  </span>
                  <span className="flex items-center gap-[8px] pr-[14px]">
                    <span className="h-[7px] flex-1 overflow-hidden rounded-full bg-[#eef2f8]">
                      <span className={`block h-full rounded-full ${m.replyMins <= 10 ? "bg-verified" : "bg-[#f59e0b]"}`} style={{ width: `${(m.replyMins / 20) * 100}%` }} />
                    </span>
                    <span className="w-[44px] text-right tabular-nums">{m.replyMins} min</span>
                  </span>
                  <span className={`text-right font-bold tabular-nums ${rate >= 25 ? "text-verified-dark" : "text-ink"}`}>{rate}%</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="desk-card p-[18px]">
          <h2 className="text-[16px] font-bold text-ink">Register health</h2>
          <p className="text-[12.5px] text-muted">How recently owners confirmed your live stock.</p>
          <div className="mt-[12px] flex items-center gap-[18px]">
            <svg viewBox="0 0 120 120" className="size-[120px] shrink-0 -rotate-90">
              <circle cx="60" cy="60" r="48" fill="none" stroke="#eef2f8" strokeWidth="16" />
              {health.map((h) => {
                const p = (h.n / hTotal) * 100;
                const off = acc;
                acc += p;
                return <circle key={h.label} cx="60" cy="60" r="48" fill="none" stroke={h.c} strokeWidth="16" pathLength={100} strokeDasharray={`${Math.max(0, p - (p > 0 ? 1 : 0))} 100`} strokeDashoffset={-off} className="donut-seg" />;
              })}
            </svg>
            <ul className="flex-1 space-y-[9px] text-[13px]">
              {health.map((h) => (
                <li key={h.label} className="flex items-center gap-[8px]">
                  <span className="size-[10px] rounded-full" style={{ background: h.c }} />
                  <span className="text-ink/80">{h.label}</span>
                  <span className="ml-auto font-bold text-ink tabular-nums">{h.n}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-[12px] text-[12.5px] text-muted">Stale listings lose their Verified badge on Zamulk after 14 days.</p>
        </section>
      </div>
    </div>
  );
}
