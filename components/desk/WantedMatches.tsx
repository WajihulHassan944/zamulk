"use client";

import Image from "next/image";
import { Check, Globe2, Send, Target, X, Zap } from "lucide-react";
import { useMemo, useState } from "react";
import { fmtShort, type RegItem } from "@/lib/desk";
import { requests, type WantedRequest } from "@/lib/wanted";
import { useTween } from "../ui/useTween";
import { useDesk } from "./store";

type Reason = { label: string; ok: boolean };
type Match = { r: RegItem; score: number; reasons: Reason[] };

/** "PKR 1.8 – 2.2 Crore" → [18000000, 22000000]; Lakh-per-month budgets map the same way. */
function budgetRange(b: string): [number, number] {
  const unit = /Crore/i.test(b) ? 1e7 : /Lakh/i.test(b) ? 1e5 : 1;
  const nums = (b.match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) => +n.replace(/,/g, ""));
  const [lo, hi] = nums.length > 1 ? nums : [nums[0] ?? 0, nums[0] ?? 0];
  // "70,000 – 1.2 Lakh": a raw first number stays in rupees.
  return [lo > 1000 ? lo : lo * unit, hi * unit];
}
function sizes(t: string) {
  const m = t.match(/(\d+)(?:\s*[–-]\s*(\d+))?\s*(Marla|Kanal)/i);
  if (!m) return null;
  return { lo: +m[1], hi: +(m[2] ?? m[1]), unit: m[3].toLowerCase() };
}

function matchesFor(q: WantedRequest, register: RegItem[]): Match[] {
  const [lo, hi] = budgetRange(q.budget);
  const sz = sizes(q.title + " " + q.tags.join(" "));
  const want = /plot/i.test(q.title) ? "Plot" : /apartment|flat/i.test(q.title) ? "Flat" : /commercial|shop/i.test(q.title) ? "Commercial" : /house/i.test(q.title) ? "House" : null;
  return register
    .filter((r) => r.status === "Available" || r.status === "Booked")
    .map((r) => {
      const purpose = (q.purpose === "BUY") === (r.purpose === "Sale") && (!want || r.type === want);
      const society = q.place.toLowerCase().includes(r.society.split(" ")[0].toLowerCase());
      const phase = society && new RegExp(`(ph(ase)?\\s*${r.phase.replace(/\D/g, "")})\\b`, "i").test(q.title + q.place);
      const rs = sizes(r.area);
      const size = !!sz && !!rs && sz.unit === rs.unit && rs.lo >= sz.lo && rs.lo <= (sz.hi === sz.lo && q.title.includes("+") ? 99 : sz.hi);
      const budget = r.price >= lo * 0.9 && r.price <= hi * 1.05;
      const score = Math.min(99, (purpose ? 34 : 0) + (society ? 24 : 0) + (phase ? 10 : 0) + (size ? 17 : 0) + (budget ? 14 : r.price <= hi * 1.2 ? 5 : 0));
      return {
        r,
        score,
        reasons: [
          { label: `${want ?? r.type} for ${q.purpose === "BUY" ? "sale" : "rent"}`, ok: purpose },
          { label: phase ? `${r.society} ${r.phase}` : r.society, ok: society },
          { label: r.area, ok: size },
          { label: "In budget", ok: budget },
        ],
      };
    })
    .filter((m) => m.score >= 50)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

export function WantedMatches() {
  const { register, toast } = useDesk();
  const rows = useMemo(() => requests.map((q) => ({ q, matches: matchesFor(q, register) })).sort((a, b) => (b.matches[0]?.score ?? 0) - (a.matches[0]?.score ?? 0)), [register]);
  const [sel, setSel] = useState(rows[0].q.id);
  const [sent, setSent] = useState<Record<string, string[]>>({});
  const [dismissed, setDismissed] = useState<string[]>([]);
  const cur = rows.find((x) => x.q.id === sel) ?? rows[0];
  const visible = rows.filter((x) => !dismissed.includes(x.q.id));
  const strong = visible.filter((x) => (x.matches[0]?.score ?? 0) >= 80).length;

  const send = (qid: string, pids: string[]) => {
    setSent((s) => ({ ...s, [qid]: [...new Set([...(s[qid] ?? []), ...pids])] }));
    toast(`${pids.length === 1 ? "Listing" : `${pids.length} listings`} sent · the buyer sees your Verified badge`);
  };

  return (
    <div className="desk-page">
      <div className="flex items-center gap-[14px]">
        <Target className="size-[34px] text-brand-600" strokeWidth={1.6} />
        <div>
          <h1 className="text-[26px] font-bold text-ink">Wanted matches</h1>
          <p className="text-[14px] text-muted">
            Buyer and tenant requests from Zamulk, matched to your register · <b className="font-semibold text-verified-dark">{strong} strong matches</b>
          </p>
        </div>
        <span className="ml-auto flex items-center gap-[6px] rounded-[10px] bg-[#fff7e6] px-[12px] py-[8px] text-[12.5px] font-semibold text-[#b45309]">
          <Zap className="size-[14px]" /> First 3 responders get 4× more replies
        </span>
      </div>

      <div className="mt-[14px] grid grid-cols-1 items-start gap-[14px] sm:mt-[16px] lg:grid-cols-[340px_minmax(0,1fr)] xl:grid-cols-[400px_minmax(0,1fr)]">
        <ul className="space-y-[8px]">
          {visible.map(({ q, matches }, i) => {
            const best = matches[0]?.score ?? 0;
            const done = (sent[q.id] ?? []).length > 0;
            return (
              <li key={q.id} className="tour-row" style={{ animationDelay: `${i * 30}ms` }}>
                <button
                  onClick={() => {
                    setSel(q.id);
                    /* stacked layout: bring the matches into view */
                    if (window.innerWidth < 1024) requestAnimationFrame(() => document.getElementById("wanted-matches")?.scrollIntoView({ behavior: "smooth", block: "start" }));
                  }}
                  className={`desk-card flex w-full items-start gap-[10px] p-[12px] text-left transition hover:-translate-y-px ${sel === q.id ? "ring-2 ring-brand-500" : ""}`}>
                  <span className="grid size-[38px] shrink-0 place-items-center rounded-full text-[13px] font-bold text-white" style={{ background: q.tint }}>
                    {q.initials}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-[6px]">
                      <span className={`rounded-[5px] px-[5px] text-[10px] font-bold ${q.purpose === "BUY" ? "bg-brand-50 text-brand-700" : "bg-[#efe9fd] text-[#6d28d9]"}`}>{q.purpose}</span>
                      <span className="text-[11.5px] text-muted">{q.ago}</span>
                      {done && (
                        <span className="pop-in ml-auto flex items-center gap-[3px] text-[11.5px] font-semibold text-verified-dark">
                          <Check className="size-[12px]" strokeWidth={3} /> Responded
                        </span>
                      )}
                    </span>
                    <span className="mt-[2px] block text-[13.5px] leading-snug font-semibold text-ink">{q.title}</span>
                    <span className="block text-[12.5px] font-semibold text-ink/70">{q.budget}</span>
                    {q.flag && (
                      <span className={`mt-[4px] inline-flex items-center gap-[4px] rounded-[6px] px-[6px] py-px text-[11px] font-semibold ${q.flag.tone === "urgent" ? "bg-[#fdecec] text-[#dc2626]" : "bg-[#e8f3ff] text-brand-700"}`}>
                        {q.flag.tone === "overseas" && <Globe2 className="size-[11px]" />} {q.flag.text}
                      </span>
                    )}
                  </span>
                  <ScoreRing score={best} size={44} />
                </button>
              </li>
            );
          })}
        </ul>

        <section id="wanted-matches" key={cur.q.id} className="desk-card tick-in scroll-mt-[72px] p-[14px] sm:p-[18px] lg:sticky lg:top-[88px]">
          <div className="flex items-start gap-[12px]">
            <span className="grid size-[48px] shrink-0 place-items-center rounded-full text-[16px] font-bold text-white" style={{ background: cur.q.tint }}>
              {cur.q.initials}
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-[19px] font-bold text-ink">{cur.q.title}</h2>
              <p className="text-[13px] text-muted">
                {cur.q.place} · {cur.q.budget} · {cur.q.responses} agents responded
              </p>
              <div className="mt-[6px] flex flex-wrap gap-[5px]">
                {cur.q.tags.map((t) => (
                  <span key={t} className="rounded-[7px] bg-page px-[8px] py-[2px] text-[12px] font-semibold text-ink/75">
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <button
              onClick={() => {
                setDismissed((d) => [...d, cur.q.id]);
                setSel(visible.find((x) => x.q.id !== cur.q.id)?.q.id ?? sel);
                toast("Request hidden from your matches");
              }}
              aria-label="Not a fit"
              title="Not a fit"
              className="grid size-[32px] place-items-center rounded-[8px] text-muted hover:bg-page"
            >
              <X className="size-[17px]" />
            </button>
          </div>

          <h3 className="mt-[18px] text-[14.5px] font-bold text-ink">From your register ({cur.matches.length})</h3>
          {cur.matches.length === 0 && <p className="mt-[8px] rounded-[12px] bg-page p-[16px] text-[13px] text-muted">Nothing in your register fits yet. We’ll alert you the moment you add one that does.</p>}
          <ul className="mt-[8px] space-y-[10px]">
            {cur.matches.map((m, i) => {
              const isSent = (sent[cur.q.id] ?? []).includes(m.r.id);
              return (
                <li key={m.r.id} className="flex items-center gap-[14px] rounded-[14px] border border-line p-[10px]">
                  <span className="relative h-[74px] w-[104px] shrink-0 overflow-hidden rounded-[10px]">
                    <Image src={m.r.img} alt="" fill sizes="104px" className="object-cover" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-bold text-ink">
                      {m.r.name} · Plot {m.r.plot}
                      <span className="ml-[8px] font-semibold text-ink/70">PKR {fmtShort(m.r.price)}</span>
                    </span>
                    <span className="block text-[12.5px] text-muted">
                      {m.r.society} {m.r.phase}, {m.r.sector}
                    </span>
                    <span className="mt-[6px] flex flex-wrap gap-[5px]">
                      {m.reasons.map((r, j) => (
                        <span key={r.label} className={`pop-in flex items-center gap-[3px] rounded-[7px] px-[7px] py-px text-[11.5px] font-semibold ${r.ok ? "bg-[#e7f7ee] text-verified-dark" : "bg-page text-muted"}`} style={{ animationDelay: `${150 + i * 120 + j * 70}ms` }}>
                          {r.ok ? <Check className="size-[11px]" strokeWidth={3.5} /> : <X className="size-[11px]" />} {r.label}
                        </span>
                      ))}
                    </span>
                  </span>
                  <ScoreRing score={m.score} size={54} delay={i * 120} />
                  {isSent ? (
                    <span className="pop-in flex w-[92px] items-center justify-center gap-[4px] text-[12.5px] font-semibold text-verified-dark">
                      <Check className="size-[14px]" strokeWidth={3} /> Sent
                    </span>
                  ) : (
                    <button onClick={() => send(cur.q.id, [m.r.id])} className="flex h-[36px] w-[92px] items-center justify-center gap-[5px] rounded-[10px] border border-line text-[13px] font-semibold text-ink transition hover:border-brand-400 hover:bg-brand-50">
                      <Send className="size-[14px]" /> Send
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          {cur.matches.length > 1 && (
            <button
              onClick={() => send(cur.q.id, cur.matches.map((m) => m.r.id))}
              disabled={cur.matches.every((m) => (sent[cur.q.id] ?? []).includes(m.r.id))}
              className="btn-primary mt-[14px] flex h-[42px] w-full items-center justify-center gap-[8px] rounded-[11px] text-[14px] font-semibold disabled:opacity-50"
            >
              <Send className="size-[16px]" /> Respond with all {cur.matches.length} matches
            </button>
          )}
        </section>
      </div>
    </div>
  );
}

function ScoreRing({ score, size, delay = 0 }: { score: number; size: number; delay?: number }) {
  const v = useTween(score, 900 + delay);
  const r = size / 2 - 4;
  const C = 2 * Math.PI * r;
  const color = score >= 80 ? "#16a34a" : score >= 60 ? "#1875e5" : "#94a3b8";
  return (
    <span className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }} aria-label={`${score}% match`}>
      <svg viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e7edf5" strokeWidth="4" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - v / 100)} />
      </svg>
      <span className="text-[12px] font-bold tabular-nums" style={{ color }}>
        {score ? `${Math.round(v)}%` : "—"}
      </span>
    </span>
  );
}
