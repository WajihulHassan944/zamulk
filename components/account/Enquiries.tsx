"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { BadgeCheck, CalendarDays, Phone } from "lucide-react";
import { Inbox, Private, soft, useInbox, type Row } from "../dash/Inbox";
import { Initials, Nothing, SampleNote } from "../dash/kit";
import { requestContact } from "../LeadGate";
import { Sheet } from "../ui/Sheet";
import { EXAMPLES, VISIT_TIMES, account, useAccount, type Visit } from "@/lib/account";
import { PEOPLE, dayName, enquiry, personTalk, priceAround, useMarks, type Mark } from "@/lib/enquiries";
import { kindOf } from "@/lib/kinds";
import { formatPKR, listings, type Listing } from "@/lib/listings";
import { askId, useTalks, type Message } from "@/lib/messages";
import { pkr } from "@/lib/rates";
import { BUY } from "@/lib/routes";
import { useShortlist } from "@/lib/shortlist";

const DAY = 86_400_000;
const month = (l: Listing) => (l.purpose === "rent" ? " a month" : "");
const near = (off: number) => (Math.abs(off) < 1 ? "the same as" : off > 0 ? `${off}% above` : `${-off}% below`);

/** Every conversation: homes the person asked about, and people asking about what they are selling. */
export function Enquiries() {
  const inbox = useInbox();
  const people = inbox.tab === "people";
  const [now] = useState(() => Date.now());
  const { user } = useAccount();
  const asked = useAsked(user?.name ?? "You");
  const marks = useMarks();
  const switcher = (
    <div role="group" aria-label="Whose enquiries" className="grid h-[44px] w-full grid-cols-2 rounded-[12px] bg-white p-[4px] ring-1 ring-line sm:w-auto">
      {([[false, "I asked", asked.length], [true, "People asking me", PEOPLE.length]] as const).map(([v, l, n]) => (
        <button key={l} type="button" aria-pressed={people === v} onClick={() => inbox.go(v ? { tab: "people" } : {})} className={`rounded-[9px] px-[16px] text-[14px] whitespace-nowrap transition ${people === v ? "bg-brand-600 font-medium text-white" : "text-ink/75 hover:text-ink"}`}>
          {l} <span className={`ml-[3px] tabular-nums ${people === v ? "text-white/85" : "text-muted"}`}>{n}</span>
        </button>
      ))}
    </div>
  );
  if (people)
    return (
      <>
        <Inbox
          key="people"
          title="Enquiries"
          switcher={switcher}
          inbox={inbox}
          now={now}
          tab="people"
          side="seller"
          rows={PEOPLE.map((p): Row => {
            const home = EXAMPLES[p.home];
            return { id: p.id, title: p.name, sub: home.title, closed: marks[p.id]?.closed, seed: personTalk(p, now), t: { id: `person-${p.id}`, buyer: p.name, seller: user?.name ?? "You", as: "Owner", about: home.title, img: home.img } };
          })}
          head={(r) => <PersonHead id={r.id} mark={marks[r.id]} />}
          quick={() => ["Yes, it is still available.", "You can visit on Sunday, 4 to 6 PM.", "What is your best offer?"]}
          more={(r) => <Private id={r.id} mark={marks[r.id] ?? {}} now={now} />}
          empty={<Nothing text="When someone asks about your property, you talk to them here." href="/account/add" cta="Add a property" />}
        />
        <div className="mt-[16px]">
          <SampleNote />
        </div>
      </>
    );
  return (
    <Inbox
      key="asked"
      title="Enquiries"
      switcher={switcher}
      inbox={inbox}
      now={now}
      side="buyer"
      rows={asked}
      head={(r) => <HomeHead r={r} now={now} mark={marks[r.id] ?? {}} />}
      quick={(r) => questions(listings.find((l) => l.id === r.id))}
      more={(r) => <Private id={r.id} mark={marks[r.id] ?? {}} now={now} />}
      empty={<Nothing text="Message an agent from any property page and the conversation is kept here." href={BUY} cta="Browse homes" />}
      onSent={(r) => marks[r.id]?.closed && enquiry.change(r.id, { closed: undefined })}
    />
  );
}

/** One line for each home, project or agent the person contacted. */
function useAsked(me: string): Row[] {
  const { leads } = useShortlist();
  const talks = useTalks();
  const marks = useMarks();
  const ids = [...new Set([...leads.map((l) => l.id), ...Object.keys(talks).filter((k) => k.startsWith("ask-")).map((k) => k.slice(4))])];
  return ids.flatMap((id): Row[] => {
    const l = listings.find((x) => x.id === id);
    const kept = talks[askId(id)]?.t;
    if (!l && !kept) return [];
    const seed: Message[] = [
      ...(marks[id]?.talk ?? []),
      ...leads.filter((x) => x.id === id && x.via !== "message").map((x): Message => ({ at: x.at, from: "buyer", text: x.via === "call" ? "You called" : (x.ask ?? "I’m interested in this."), via: x.via === "call" ? "call" : "WhatsApp" })),
    ];
    const t = l ? { id: askId(id), buyer: me, seller: l.agency, as: "Agency" as const, about: l.title, href: l.path, img: l.img } : kept!;
    return [{ id, t, seed, title: t.about, sub: l ? `${formatPKR(l.price)}${month(l)}, ${l.agency}` : t.seller, img: t.img, closed: marks[id]?.closed && `Closed: ${marks[id].closed.toLowerCase().replace(/^i /, "I ")}` }];
  });
}

/** What to ask, by what it is. The offer is left open to finish. */
function questions(l?: Listing) {
  if (!l) return ["Please send me more details.", "When can we talk?"];
  if (l.purpose === "rent") return ["Is it still available?", "What is the security deposit?", "When can I move in?"];
  return ["Is it still available?", kindOf(l.kind)?.group === "plots" ? "Is the plot balloted?" : "Can I see the papers?", "What is the final price?", "I can offer PKR "];
}

const REASONS = ["Already sold", "Over my budget", "I found another", "I took this one"];

function HomeHead({ r, now, mark }: { r: Row; now: number; mark: Mark }) {
  const l = listings.find((x) => x.id === r.id);
  const visit = useAccount().visits.find((v) => v.id === r.id);
  const [plan, setPlan] = useState(false);
  const [closing, setClosing] = useState(false);
  const around = l && priceAround(l);
  const what = (
    <>
      {r.img && (
        <span className="relative h-[84px] w-[112px] shrink-0 overflow-hidden rounded-[13px] bg-page max-sm:h-[72px] max-sm:w-[92px]">
          <Image src={r.img} alt="" fill sizes="112px" className="object-cover transition duration-500 group-hover:scale-[1.04]" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 text-[16.5px] leading-snug font-semibold text-ink group-hover:text-brand-600">{r.title}</span>
        {l && (
          <span className="mt-[2px] block truncate text-[13.5px] text-muted">
            <b className="font-semibold text-ink">
              {formatPKR(l.price)}
              {month(l)}
            </b>
            , {l.society}
          </span>
        )}
        <span className="mt-[3px] flex items-center gap-[5px] text-[13.5px] text-muted">
          <span className="truncate">{r.t.seller}</span> {l?.verified && <BadgeCheck className="size-[15px] shrink-0 fill-brand-600 text-white" aria-label="Verified" />}
        </span>
      </span>
    </>
  );
  return (
    <>
      {r.t.href ? (
        <Link href={r.t.href} className="group flex items-center gap-[14px]">
          {what}
        </Link>
      ) : (
        <div className="group flex items-center gap-[14px]">{what}</div>
      )}
      {around && <p className="mt-[12px] text-[13.5px] text-muted">The price is {near(around.off)} similar {kindOf(l.kind)?.group === "plots" ? "plots" : "homes"} in {around.of}.</p>}
      {mark.closed ? (
        <p className="mt-[14px] flex items-center justify-between gap-[12px] rounded-[12px] bg-page px-[14px] py-[10px] text-[14px] text-ink">
          Closed: {mark.closed.toLowerCase().replace(/^i /, "I ")}
          <button type="button" onClick={() => enquiry.change(r.id, { closed: undefined })} className="shrink-0 font-medium text-brand-600 hover:underline">
            Open again
          </button>
        </p>
      ) : closing ? (
        <div className="mt-[14px] flex flex-wrap items-center gap-[7px]">
          <span className="text-[13.5px] text-muted">Why?</span>
          {REASONS.map((x) => (
            <button key={x} type="button" onClick={() => (enquiry.change(r.id, { closed: x, follow: undefined }), setClosing(false))} className="h-[34px] rounded-full border border-line px-[13px] text-[13px] text-ink hover:border-brand-400">
              {x}
            </button>
          ))}
          <button type="button" onClick={() => setClosing(false)} className="px-[6px] text-[13px] font-medium text-brand-600 hover:underline">
            Keep it open
          </button>
        </div>
      ) : (
        <div className="mt-[14px] flex flex-wrap items-center gap-[8px]">
          {l && (
            <>
              <button type="button" onClick={() => setPlan(true)} className={`${soft} !h-[38px] max-sm:flex-1`}>
                <CalendarDays className="size-[16px]" strokeWidth={1.8} /> {visit ? `${visit.day}, ${visit.time}` : "Plan a visit"}
              </button>
              <button type="button" onClick={() => requestContact({ id: l.id, agency: l.agency, title: l.title, via: "call" })} className={`${soft} !h-[38px]`}>
                <Phone className="size-[15px]" /> Call
              </button>
            </>
          )}
          <button type="button" onClick={() => setClosing(true)} className="ml-auto px-[4px] text-[13.5px] font-medium text-muted hover:text-ink hover:underline">
            Close
          </button>
        </div>
      )}
      {plan && l && <PlanVisit l={l} visit={visit} now={now} onClose={() => setPlan(false)} />}
    </>
  );
}

function PersonHead({ id, mark }: { id: string; mark?: Mark }) {
  const p = PEOPLE.find((x) => x.id === id)!;
  const home = EXAMPLES[p.home];
  const rent = home.purpose === "Rent" ? " a month" : "";
  return (
    <>
      <div className="flex items-center gap-[13px]">
        <Initials name={p.name} className="size-[50px] text-[16px]" />
        <span className="min-w-0 flex-1">
          <h2 className="text-[17px] leading-snug font-semibold text-ink">{p.name}</h2>
          <span className="block text-[13.5px] text-muted">{p.city}</span>
        </span>
        <button type="button" onClick={() => enquiry.change(id, { closed: mark?.closed ? undefined : "Closed" })} className="px-[4px] text-[13.5px] font-medium text-muted hover:text-ink hover:underline">
          {mark?.closed ? "Open again" : "Close"}
        </button>
      </div>
      <p className="mt-[13px] text-[14px] leading-[1.6] text-ink">
        {p.wants}. Budget {pkr(p.budget)}
        {rent}, wants to move {p.ready.toLowerCase().replace("january", "January")}.
        {p.offer && (
          <b className="block font-semibold">
            Offers {pkr(p.offer)}, {near(Math.round((p.offer / home.price - 1) * 100))} your price.
          </b>
        )}
      </p>
    </>
  );
}

function PlanVisit({ l, visit, now, onClose }: { l: Listing; visit?: Visit; now: number; onClose: () => void }) {
  const days = Array.from({ length: 8 }, (_, n) => dayName(new Date(now + (n + 1) * DAY)));
  const [day, setDay] = useState(visit && days.includes(visit.day) ? visit.day : days[0]);
  const [time, setTime] = useState(visit?.time ?? VISIT_TIMES[1]);
  const slot = (on: boolean) => `h-[42px] rounded-[10px] border text-[13.5px] transition ${on ? "border-brand-600 bg-brand-600 font-medium text-white" : "border-line text-ink hover:border-brand-400"}`;
  return (
    <Sheet
      title={visit ? "Change your visit" : "Plan a visit"}
      onClose={onClose}
      footer={
        <>
          {visit && (
            <button type="button" onClick={() => (account.cancelVisit(l.id), onClose())} className="h-[44px] px-[12px] text-[14px] font-medium text-muted hover:text-ink">
              Cancel visit
            </button>
          )}
          <button type="button" onClick={() => (account.bookVisit({ id: l.id, day, time }), onClose())} className="btn-primary h-[44px] flex-1 rounded-[11px] text-[14.5px] font-semibold">
            {day}, {time}
          </button>
        </>
      }
    >
      <p className="text-[14px] text-muted">
        {l.title}. {l.agency} confirms the time.
      </p>
      <div role="group" aria-label="Day" className="mt-[14px] grid grid-cols-3 gap-[7px] sm:grid-cols-4">
        {days.map((d) => (
          <button key={d} type="button" aria-pressed={d === day} onClick={() => setDay(d)} className={slot(d === day)}>
            {d}
          </button>
        ))}
      </div>
      <div role="group" aria-label="Time" className="mt-[16px] grid grid-cols-2 gap-[7px] sm:grid-cols-4">
        {VISIT_TIMES.map((t) => (
          <button key={t} type="button" aria-pressed={t === time} onClick={() => setTime(t)} className={slot(t === time)}>
            {t}
          </button>
        ))}
      </div>
    </Sheet>
  );
}
