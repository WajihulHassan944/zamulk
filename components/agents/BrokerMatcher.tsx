"use client";

import Image from "next/image";
import { BadgeCheck, Check, Globe2, Home, KeyRound, Plus, Star, Tag, Target } from "lucide-react";
import { useMemo, useState, type CSSProperties } from "react";
import { AREAS, NEEDS, brokers, matchScore, type Need } from "@/lib/agents";
import { WhatsAppIcon } from "../icons";
import { useTween } from "../ui/useTween";

const NEED_ICON = { buy: Home, rent: KeyRound, sell: Tag, overseas: Globe2 } as const;
const ROW = 88; // px per ranked row
const SHOWN = 3;

/**
 * "Match me with a broker": three quick inputs re-rank a stack of brokers live.
 * Rows slide to their new rank (transform transition), match rings and numbers tween.
 */
export function BrokerMatcher() {
  const [need, setNeed] = useState<Need>("buy");
  const [area, setArea] = useState<string>("bt8");
  const [budget, setBudget] = useState(1.85); // crore

  const ranked = useMemo(
    () =>
      brokers
        .map((b) => ({ b, score: matchScore(b, need, area, budget) }))
        .sort((x, y) => y.score - x.score || x.b.replyMins - y.b.replyMins),
    [need, area, budget],
  );
  const rank = new Map(ranked.map((r, i) => [r.b.id, i]));
  const pct = ((budget - 0.5) / 4.5) * 100;

  return (
    <section data-reveal className="card relative mt-[-40px] grid grid-cols-1 gap-[24px] px-[16px] py-[18px] sm:px-[24px] lg:grid-cols-[1fr_1.18fr] lg:gap-[30px] lg:px-[28px] lg:py-[24px]" aria-label="Match me with a broker">
      <div>
        <div className="flex items-center gap-[12px]">
          <span className="grid size-[38px] place-items-center rounded-full bg-brand-50 text-brand-600">
            <Target className="size-[21px]" strokeWidth={2} />
          </span>
          <h2 className="font-display text-[20px] font-extrabold text-ink lg:text-[24px]">Match me with a broker</h2>
        </div>

        <Step n={1} title="What do you need?">
          {NEEDS.map((n) => {
            const I = NEED_ICON[n.id];
            return (
              <button key={n.id} onClick={() => setNeed(n.id)} aria-pressed={need === n.id} className={`chip ${need === n.id ? "is-solid" : ""}`}>
                <I className="size-[14px]" strokeWidth={2.1} /> {n.label}
              </button>
            );
          })}
        </Step>
        <Step n={2} title="Where?">
          {AREAS.map((a) => (
            <button key={a.id} onClick={() => setArea(a.id)} aria-pressed={area === a.id} className={`chip ${area === a.id ? "is-solid" : ""}`}>
              {a.label}
            </button>
          ))}
          <button className="chip text-brand-600">
            <Plus className="size-[14px]" /> More
          </button>
        </Step>
        <Step n={3} title="Your budget (PKR)">
          <div className="relative w-full pt-[30px]">
            <span className="budget-bubble" style={{ left: `${pct}%` }}>
              PKR {budget.toFixed(2)} Crore
            </span>
            <input
              type="range"
              min={0.5}
              max={5}
              step={0.05}
              value={budget}
              onChange={(e) => setBudget(+e.target.value)}
              aria-label="Budget in crore"
              aria-valuetext={`PKR ${budget.toFixed(2)} crore`}
              className="range-blue w-full"
              style={{ "--p": `${pct}%` } as CSSProperties}
            />
            <div className="mt-[8px] flex justify-between text-[12.5px] text-muted">
              <span>PKR 50 Lakh</span>
              <span>PKR 5 Crore</span>
            </div>
          </div>
        </Step>
      </div>

      <div>
        <p className="text-[13.5px] text-muted">Tell us what you need and we’ll connect you with the best-matched, responsive agents.</p>
        <div className="relative mt-[12px]" style={{ height: ROW * SHOWN - 10 }}>
          {ranked.map(({ b, score }) => {
            const i = rank.get(b.id)!;
            const reasons = [
              b.highlight,
              `Speaks ${b.langs.slice(0, 2).join(" & ")}${b.langs.length > 2 ? ` & ${b.langs[2]}` : ""}`,
              `Replies in ~${b.replyMins} min`,
            ];
            return (
              <div
                key={b.id}
                className={`match-row absolute inset-x-0 top-0 flex h-[78px] items-center gap-[10px] rounded-[14px] sm:gap-[14px] border border-line bg-white px-[12px] ${i === 0 ? "is-top" : ""}`}
                style={{ transform: `translateY(${i * ROW}px) scale(${i < SHOWN ? 1 : 0.96})`, opacity: i < SHOWN ? 1 : 0, zIndex: 10 - i, pointerEvents: i < SHOWN ? "auto" : "none" }}
                aria-hidden={i >= SHOWN}
              >
                <span className="relative size-[56px] shrink-0 overflow-hidden rounded-[12px]">
                  <Image src={b.photo} alt="" fill sizes="56px" className="object-cover" />
                </span>
                <div className="min-w-0 flex-1 sm:w-[118px] sm:flex-none sm:shrink-0">
                  <div className="flex items-center gap-[4px] text-[15px] font-bold whitespace-nowrap text-ink">
                    {b.name} <BadgeCheck className="size-[15px] fill-brand-500 text-white" />
                  </div>
                  <div className="mt-[2px] flex items-center gap-[4px] text-[12.5px] text-ink">
                    <Star className="size-[13px] fill-[#f5a623] text-[#f5a623]" /> {b.rating} <span className="text-muted">({b.reviews})</span>
                  </div>
                </div>
                <MatchRing score={score} />
                <ul className="hidden min-w-0 flex-1 space-y-[2px] text-[12px] text-ink/85 sm:block">
                  {reasons.map((r) => (
                    <li key={r} className="flex items-center gap-[5px] truncate">
                      <Check className="size-[12px] shrink-0 text-verified" strokeWidth={3} /> <span className="truncate">{r}</span>
                    </li>
                  ))}
                </ul>
                <button tabIndex={i < SHOWN ? 0 : -1} className="flex h-[34px] shrink-0 items-center gap-[6px] rounded-[9px] bg-[#1faa53] px-[11px] text-[12.5px] font-semibold text-white transition hover:brightness-105">
                  <WhatsAppIcon className="size-[15px]" /> <span className="hidden sm:inline">Connect</span>
                </button>
              </div>
            );
          })}
        </div>
        <div className="mt-[14px] flex flex-wrap items-center justify-between gap-[6px] rounded-[12px] bg-page px-[14px] py-[10px] text-[12.5px] sm:text-[13px]">
          <span className="text-muted">
            Ranked live from <b className="text-ink">{brokers.length * 4 + 3}</b> verified brokers by need, area, budget and reply speed.
          </span>
          <a href="#directory" className="font-semibold whitespace-nowrap text-brand-600 hover:underline">
            See all matches →
          </a>
        </div>
      </div>
    </section>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <div className="mt-[18px] flex gap-[14px]">
      <span className="grid size-[26px] shrink-0 place-items-center rounded-full bg-brand-600 text-[12.5px] font-bold text-white">{n}</span>
      <div className="min-w-0 flex-1">
        <div className="text-[14.5px] font-semibold text-ink">{title}</div>
        <div className="mt-[10px] flex flex-wrap gap-[8px]">{children}</div>
      </div>
    </div>
  );
}

function MatchRing({ score }: { score: number }) {
  const v = useTween(score, 500);
  return (
    <div className="relative size-[54px] shrink-0">
      <svg viewBox="0 0 54 54" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="27" cy="27" r="23" fill="none" stroke="#e6eef8" strokeWidth="4.5" />
        <circle cx="27" cy="27" r="23" fill="none" stroke="#16a34a" strokeWidth="4.5" strokeLinecap="round" pathLength={100} strokeDasharray={`${v} 100`} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center leading-none">
        <div>
          <div className="text-[14px] font-extrabold text-ink tabular-nums">{Math.round(v)}%</div>
          <div className="text-[9px] text-muted">match</div>
        </div>
      </div>
    </div>
  );
}
