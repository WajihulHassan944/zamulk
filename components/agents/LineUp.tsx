"use client";

/**
 * Top of the Agents page. The visitor finishes one sentence, and the three agents who suit it
 * step forward out of a team photo; the rest stay behind, one tap away.
 */
import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { WhatsAppIcon } from "@/components/icons";
import { requestContact } from "@/components/LeadGate";
import { AREAS, LANGS, agentPath, areaLabel, brokers, firstName, suits, type Need, type Wish } from "@/lib/agents";
import { Dropdown } from "../ui/Dropdown";

const DO: { value: Need; label: string }[] = [
  { value: "buy", label: "buy a home" },
  { value: "rent", label: "rent a home" },
  { value: "sell", label: "sell my home" },
  { value: "overseas", label: "buy from abroad" },
];
const AREA = AREAS.map((a) => ({ value: a.id as string, label: a.label as string }));
const BUDGET = [
  ["0.6", "PKR 60 Lakh"],
  ["1", "PKR 1 Crore"],
  ["1.85", "PKR 1.85 Crore"],
  ["3", "PKR 3 Crore"],
  ["5", "PKR 5 Crore"],
  ["8", "PKR 8 Crore"],
].map(([value, label]) => ({ value, label }));
const LANG = LANGS.map((l) => ({ value: l, label: l }));

/** Slots in the photo, left to right: one person behind, three in front, two behind. */
const FRONT = [1, 2, 3];
const BACK = [0, 4, 5];

export function LineUp() {
  const [w, setW] = useState<Wish>({ need: "buy", area: "bt8", budget: 1.85, lang: "Urdu" });
  const ranked = brokers.map((b) => ({ b, ...suits(b, w) })).sort((x, y) => y.score - x.score);
  const fit = ranked.filter((r) => !r.misses.length).length;
  const front3 = ranked.slice(0, 3).map((r) => r.b.id);
  const behind = brokers.map((b) => b.id).filter((id) => !front3.includes(id));
  const slot = (id: string) => (front3.includes(id) ? FRONT[front3.indexOf(id)] : BACK[behind.indexOf(id)]);
  const note = [
    "Nobody covers all of this yet. These three come closest.",
    "One agent suits all of this. The other two come close.",
    "Two agents suit all of this. The third comes close.",
    "These three suit you best.",
  ][fit] ?? `${fit} agents suit you. The three best are in front.`;

  return (
    <>
      <div className="hero-rise relative z-20 mx-auto mt-[22px] flex w-fit max-w-full flex-wrap items-center justify-center gap-x-[8px] gap-y-[8px] rounded-[16px] border border-line bg-white px-[18px] py-[16px] text-[15.5px] text-ink shadow-soft sm:px-[26px] lg:mt-[28px] lg:text-[16.5px]" style={{ animationDelay: "0.15s" }}>
        <span>I want to</span>
        <Word label="What you need" value={w.need} options={DO} onChange={(need) => setW({ ...w, need })} />
        <span>in</span>
        <Word label="Area" value={w.area} options={AREA} onChange={(area) => setW({ ...w, area })} />
        {w.need !== "rent" && (
          <>
            <span>for about</span>
            <Word label="Price" value={String(w.budget)} options={BUDGET} onChange={(v) => setW({ ...w, budget: +v })} />
          </>
        )}
        <span>and speak</span>
        <Word label="Language" value={w.lang} options={LANG} onChange={(lang) => setW({ ...w, lang })} />
      </div>
      <p className="mt-[14px] text-center text-[13.5px] text-muted" aria-live="polite">
        {note}
      </p>

      <ul className="lineup hero-rise mx-auto mt-[20px] max-w-[1176px] lg:mt-[22px]" style={{ animationDelay: "0.25s" }}>
        {brokers.map((b) => {
          const at = ranked.findIndex((r) => r.b.id === b.id);
          const front = at < 3;
          return (
            <li key={b.id} data-slot={slot(b.id)} data-front={front || undefined} className="lineup-person">
              <Link href={agentPath(b)} aria-label={`View ${b.name}`} className="lineup-photo">
                <Image src={b.photo} alt="" fill priority sizes="(min-width: 768px) 230px, 120px" className="object-cover object-[50%_20%]" />
              </Link>
              <div className="lineup-name">
                <Link href={agentPath(b)} className="block truncate hover:text-brand-600">
                  {b.name}
                </Link>
              </div>
              <div className="lineup-more" inert={!front}>
                <Line className="text-muted">{b.agency}</Line>
                <Line className="lineup-reason text-ink">{ranked[at].reason}</Line>
                <Line className="lineup-reply text-muted">Replies in about {b.replyMins} min</Line>
                <button
                  type="button"
                  onClick={() => requestContact({ id: `agent-${b.id}`, agency: b.agency, title: `${DO.find((d) => d.value === w.need)!.label} in ${areaLabel(w.area)} with ${b.name}`, via: "whatsapp" })}
                  aria-label={`WhatsApp ${firstName(b)}`}
                  className="mt-[10px] flex h-[38px] w-full items-center justify-center gap-[7px] rounded-[10px] border border-[#9fdab8] bg-white text-[13.5px] font-medium text-[#12803e] transition-colors hover:bg-[#eefaf3]"
                >
                  <WhatsAppIcon className="size-[17px]" /> WhatsApp
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

const Line = ({ children, className }: { children: ReactNode; className: string }) => <div className={`text-[13px] leading-snug ${className}`}>{children}</div>;

/** A word in the sentence that opens a short list. */
function Word<T extends string>(p: { label: string; value: T; options: readonly { value: T; label: string }[]; onChange: (v: T) => void }) {
  return <Dropdown {...p} buttonClass="inline-flex items-center gap-[4px] border-b border-brand-600/60 pb-[2px] font-medium text-brand-600 transition-colors hover:border-brand-600 [&>svg]:text-brand-600" />;
}
