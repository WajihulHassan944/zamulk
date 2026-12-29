"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { BadgeCheck, Bell, CalendarDays, Check, CircleX, MessageCircle, Phone, Scale, Tag, X } from "lucide-react";
import { Back, Figures, Find, Note, Remind, TwoPane, Write, chip, field, soft, useInbox } from "../dash/Inbox";
import { Card, Initials, Nothing, PageTitle, SampleNote, Status } from "../dash/kit";
import { WhatsAppIcon } from "../icons";
import { requestContact } from "../LeadGate";
import { CompareTable } from "../ListingDock";
import { Dropdown } from "../ui/Dropdown";
import { Sheet } from "../ui/Sheet";
import { Tabs } from "../ui/Tabs";
import { EXAMPLES, VISIT_TIMES, account, useAccount, type Visit } from "@/lib/account";
import { PEOPLE, STAGES, dayName, enquiry, isoDay, priceAround, stageOf, useMarks, whenSaid, type Mark, type Person, type Stage } from "@/lib/enquiries";
import { kindOf } from "@/lib/kinds";
import { formatPKR, listings, type Listing } from "@/lib/listings";
import { pkr } from "@/lib/rates";
import { BUY } from "@/lib/routes";
import { readMoney } from "@/lib/search";
import { MAX_COMPARE, useShortlist } from "@/lib/shortlist";

const DAY = 86_400_000;
const month = (l: Listing) => (l.purpose === "rent" ? " a month" : "");
const near = (off: number) => (Math.abs(off) < 1 ? "the same as" : off > 0 ? `${off}% above` : `${-off}% below`);

type Item = { id: string; l: Listing; mark: Mark; stage: Stage; visit?: Visit; said: { via: string; at: number; ask?: string }[] };

/** Everything the person asked about, one line for each home, and people asking about what they are selling. */
export function Enquiries() {
  const { box, open, tab: which, go, back } = useInbox();
  const tab = which === "people" ? "people" : "asked";
  const [now] = useState(() => Date.now());
  const { visits } = useAccount();
  const { leads } = useShortlist();
  const marks = useMarks();

  const items = [...new Set(leads.map((l) => l.id))].flatMap((id): Item[] => {
    const l = listings.find((x) => x.id === id);
    const visit = visits.find((v) => v.id === id);
    return l ? [{ id, l, visit, mark: marks[id] ?? {}, stage: stageOf(marks[id], !!visit), said: leads.filter((x) => x.id === id) }] : [];
  });
  return (
    <div ref={box} className="@container/page">
      <div className={open ? "@max-[859px]/page:hidden" : ""}>
        <PageTitle title="Enquiries">
          <div role="group" aria-label="Whose enquiries" className="grid h-[44px] w-full grid-cols-2 rounded-[12px] bg-white p-[4px] ring-1 ring-line sm:w-auto">
            {([["asked", "I asked", items.length], ["people", "People asking me", PEOPLE.length]] as const).map(([v, l, n]) => (
              <button key={v} type="button" aria-pressed={tab === v} onClick={() => go(v === "people" ? { tab: v } : {})} className={`rounded-[9px] px-[16px] text-[14px] whitespace-nowrap transition ${tab === v ? "bg-brand-600 font-medium text-white" : "text-ink/75 hover:text-ink"}`}>
                {l} <span className={`ml-[3px] tabular-nums ${tab === v ? "text-white/85" : "text-muted"}`}>{n}</span>
              </button>
            ))}
          </div>
        </PageTitle>
      </div>
      {tab === "asked" ? <Asked items={items} open={open} now={now} go={(id) => go({ open: id })} back={back} /> : <People open={open} now={now} go={(id) => go({ tab: "people", open: id })} back={back} />}
    </div>
  );
}

/* ---- Homes I asked about ---- */

function Asked({ items, open, now, go, back }: { items: Item[]; open: string | null; now: number; go: (id: string) => void; back: () => void }) {
  const [text, setText] = useState("");
  const [stage, setStage] = useState<Stage | "All">("All");
  const [sort, setSort] = useState<"new" | "price" | "remind">("new");
  const [picked, setPicked] = useState<string[]>([]);
  const [table, setTable] = useState(false);
  if (!items.length)
    return (
      <Card>
        <Nothing text="Message or call an agent from any property page, and it is kept here with its price, your notes and your visit." href={BUY} cta="Browse homes" />
      </Card>
    );
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const list = items.filter((i) => (stage === "All" || i.stage === stage) && words.every((w) => `${i.l.title} ${i.l.society} ${i.l.city} ${i.l.agency}`.toLowerCase().includes(w)));
  if (sort === "price") list.sort((a, b) => a.l.price - b.l.price);
  else if (sort === "remind") list.sort((a, b) => (a.mark.follow ?? "9").localeCompare(b.mark.follow ?? "9"));
  const now_ = items.find((i) => i.id === open) ?? list[0];
  const today = isoDay(new Date(now));
  const count = (s: Stage) => items.filter((i) => i.stage === s).length;
  const chosen = picked.flatMap((id) => items.find((i) => i.id === id)?.l ?? []);
  return (
    <>
      <Figures
        hide={!!open}
        items={[
          [items.length, items.length === 1 ? "home asked about" : "homes asked about"],
          [count("Waiting"), "waiting for a reply"],
          [items.filter((i) => i.visit).length, "visits booked"],
          [items.filter((i) => i.mark.follow && i.mark.follow <= today && i.stage !== "Closed").length, "to follow up today"],
        ]}
      />
      <TwoPane
        open={!!open}
        list={
          <Card>
            <div className="grid grid-cols-[minmax(0,1fr)_142px] gap-[8px]">
              <Find value={text} onChange={setText} hint="Home, area or agency" />
              <Dropdown label="Order" value={sort} onChange={setSort} align="right" options={[{ value: "new", label: "Newest" }, { value: "price", label: "Lowest price" }, { value: "remind", label: "Reminders" }]} />
            </div>
            <Tabs className="mt-[12px] [&_button]:h-[34px] [&_button]:px-[12px] [&_button]:text-[13px]" label="How far it is" value={stage} onChange={setStage} options={(["All", ...STAGES] as const).map((s) => ({ value: s, label: s, n: s === "All" ? items.length : count(s) })).filter((o) => o.n || o.value === stage)} />
            {list.length ? (
              <ul className="mt-[12px] space-y-[4px]">
                {list.map((i) => {
                  const on = i.id === now_?.id;
                  const tick = picked.includes(i.id);
                  return (
                    <li key={i.id} className={`relative -mx-[8px] flex gap-[12px] rounded-[14px] p-[8px] transition ${on ? "@min-[860px]/page:bg-brand-50" : ""} hover:bg-page`}>
                      <span className="relative h-[72px] w-[84px] shrink-0 overflow-hidden rounded-[10px] bg-page">
                        <Image src={i.l.img} alt="" fill sizes="84px" className="object-cover" />
                      </span>
                      <button type="button" onClick={() => go(i.id)} aria-current={on || undefined} className="min-w-0 flex-1 text-left after:absolute after:inset-0 after:rounded-[14px]">
                        <span className="block truncate text-[14.5px] font-semibold text-ink">{i.l.title}</span>
                        <span className="block truncate text-[13px] text-muted">
                          <span className="font-medium text-ink">{formatPKR(i.l.price)}</span>
                          {month(i.l)}, {i.l.society}
                        </span>
                        <span className="mt-[7px] flex items-center gap-[8px]">
                          <Status>{i.stage}</Status>
                          <span className="truncate text-[12.5px] text-muted">{i.visit && i.stage === "Visit planned" ? i.visit.day : whenSaid(i.said[0].at, now).split(",")[0]}</span>
                          {i.mark.follow && <Bell className="size-[13px] shrink-0 text-brand-600" aria-label="Has a reminder" />}
                        </span>
                      </button>
                      <label className="relative z-10 -m-[6px] h-fit cursor-pointer p-[8px]" title="Compare">
                        <input type="checkbox" checked={tick} disabled={!tick && picked.length >= MAX_COMPARE} onChange={() => setPicked(tick ? picked.filter((x) => x !== i.id) : [...picked, i.id])} aria-label={`Compare ${i.l.title}`} className="block size-[17px] accent-brand-600 disabled:opacity-40" />
                      </label>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <Nothing text="No enquiry like that." />
            )}
            {items.length > 1 && (
              <div className="mt-[14px] flex h-[42px] items-center justify-between gap-[10px] border-t border-line pt-[14px]">
                <p className="text-[13px] text-muted">{picked.length < 2 ? `Tick 2 or ${MAX_COMPARE} homes to compare them` : `${picked.length} homes ticked`}</p>
                {picked.length > 1 && (
                  <button type="button" onClick={() => setTable(true)} className="btn-primary flex h-[38px] shrink-0 items-center gap-[7px] rounded-full px-[16px] text-[13.5px] font-semibold">
                    <Scale className="size-[15px]" /> Compare
                  </button>
                )}
              </div>
            )}
          </Card>
        }
      >
        {now_ && <Opened key={now_.id} i={now_} now={now} back={back} />}
      </TwoPane>
      {table && <CompareTable items={chosen} onClose={() => setTable(false)} />}
    </>
  );
}

const STEPS: { stage: Stage; label: string }[] = [
  { stage: "Waiting", label: "Asked" },
  { stage: "Replied", label: "Replied" },
  { stage: "Visit planned", label: "Visit" },
  { stage: "Offer made", label: "Offer" },
];
const REASONS = ["Already sold", "Over my budget", "Not the right one", "I found another", "I took this one"];
/** What to ask, by what it is. */
function questions(l: Listing) {
  if (l.purpose === "rent") return ["Is it still available?", "What is the security deposit?", "When can I move in?", "Can the rent come down?"];
  if (kindOf(l.kind)?.group === "plots") return ["Is it still available?", "What is the final price?", "Is the plot balloted?", "Are all charges paid?"];
  return ["Is it still available?", "What is the final price?", "Can I see the papers?", "Are there any dues left?"];
}
const CHECKS: Record<Listing["purpose"], [string, string][]> = {
  buy: [["papers", "Saw the original papers"], ["owner", "The owner’s CNIC matches them"], ["dues", "No dues left with the society"], ["price", "Final price agreed in writing"]],
  rent: [["seen", "Saw the place in person"], ["bills", "Agreed who pays the bills"], ["deposit", "Deposit written down"], ["paper", "Rent agreement signed"]],
};

function Opened({ i, now, back }: { i: Item; now: number; back: () => void }) {
  const { l, mark, stage, visit } = i;
  const [plan, setPlan] = useState(false);
  const [closing, setClosing] = useState(false);
  const say = (via: "whatsapp" | "call", ask?: string) => requestContact({ id: l.id, agency: l.agency, title: l.title, via, ask });
  const at = stage === "Closed" ? -1 : STEPS.findIndex((s) => s.stage === stage);
  const step = (s: Stage) => {
    if (s === "Visit planned") return setPlan(true);
    enquiry.change(i.id, { stage: s }, s === "Waiting" ? "Marked as waiting for a reply" : s === "Replied" ? "Marked as replied" : "Marked as offer made");
  };
  const facts = [l.area, l.beds && `${l.beds} bed`, l.baths && `${l.baths} bath`].filter(Boolean).join(", ");
  const past = [
    ...i.said.map((s) => ({ at: s.at, text: s.via === "call" ? `You called ${l.agency}` : s.ask ? `You asked: ${s.ask}` : `You messaged ${l.agency}`, icon: s.via === "call" ? Phone : MessageCircle })),
    ...(mark.log ?? []).map((x) => ({ ...x, icon: /^Closed/.test(x.text) ? CircleX : /offer/i.test(x.text) ? Tag : /visit/i.test(x.text) ? CalendarDays : /^Reminder/.test(x.text) ? Bell : Check })),
  ].sort((a, b) => b.at - a.at);
  return (
    <>
      <Back onClick={back} />
      <div className="space-y-[16px] lg:space-y-[20px]">
        <Card>
          <div className="flex gap-[18px] @max-[520px]/detail:flex-col">
            <Link href={l.path} className="relative h-[168px] w-[236px] shrink-0 overflow-hidden rounded-[14px] bg-page @max-[520px]/detail:h-[190px] @max-[520px]/detail:w-full">
              <Image src={l.img} alt="" fill sizes="(min-width: 640px) 240px, 90vw" className="object-cover transition duration-500 hover:scale-[1.03]" />
            </Link>
            <div className="min-w-0 flex-1">
              <h2 className="text-[19px] leading-snug font-semibold text-ink">
                <Link href={l.path} className="hover:text-brand-600">
                  {l.title}
                </Link>
              </h2>
              <p className="mt-[3px] text-[14px] text-muted">
                {facts}. {l.society}, {l.city}
              </p>
              <p className="font-display mt-[10px] text-[24px] leading-none font-bold text-brand-600">
                {formatPKR(l.price)}
                <span className="text-[14px] font-medium text-muted">{month(l)}</span>
              </p>
              <div className="mt-[16px] flex items-center gap-[10px]">
                <Initials name={l.agency} className="size-[38px] text-[13px]" />
                <span className="min-w-0">
                  <span className="flex items-center gap-[5px] text-[14px] font-semibold text-ink">
                    <span className="truncate">{l.agency}</span> {l.verified && <BadgeCheck className="size-[15px] shrink-0 fill-brand-600 text-white" aria-label="Verified" />}
                  </span>
                  <span className="block text-[13px] text-muted">Usually replies in {l.replyMins} min</span>
                </span>
              </div>
            </div>
          </div>
          <div className="mt-[18px] grid grid-cols-2 gap-[8px] @min-[480px]/detail:grid-cols-[1.2fr_1fr_1.2fr]">
            <button type="button" onClick={() => say("whatsapp")} className="flex h-[42px] items-center justify-center gap-[8px] rounded-[11px] bg-[#168a43] text-[14px] font-semibold text-white transition hover:bg-[#127538]">
              <WhatsAppIcon className="size-[18px]" /> WhatsApp
            </button>
            <button type="button" onClick={() => say("call")} className={soft}>
              <Phone className="size-[15px]" /> Call
            </button>
            <button type="button" onClick={() => setPlan(true)} className={`${soft} @max-[479px]/detail:col-span-2`}>
              <CalendarDays className="size-[16px]" strokeWidth={1.8} /> {visit ? `${visit.day}, ${visit.time}` : "Plan a visit"}
            </button>
          </div>
        </Card>

        <div className="grid items-start gap-[16px] lg:gap-[20px] @min-[660px]/detail:grid-cols-2">
          <div className="min-w-0 space-y-[16px] lg:space-y-[20px]">
            <Card title="Where it stands">
              {at < 0 ? (
                <div className="flex items-center justify-between gap-[12px]">
                  <p className="text-[14.5px] text-ink">Closed{mark.reason && `: ${mark.reason.toLowerCase().replace(/^i /, "I ")}`}</p>
                  <button type="button" onClick={() => enquiry.change(i.id, { stage: mark.offer ? "Offer made" : undefined, reason: undefined }, "Opened again")} className="shrink-0 text-[13.5px] font-medium text-brand-600 hover:underline">
                    Open again
                  </button>
                </div>
              ) : (
                <>
                  <ol className="flex">
                    {STEPS.map((s, n) => (
                      <li key={s.stage} className="relative flex-1">
                        {n > 0 && <span aria-hidden className={`absolute top-[14px] right-[calc(50%+19px)] left-[calc(-50%+19px)] h-[2px] rounded-full transition-colors duration-500 ${n <= at ? "bg-brand-600" : "bg-line"}`} />}
                        {/* A booked visit already says this much, so the steps before it are done */}
                        <button type="button" onClick={() => step(s.stage)} disabled={!!visit && n < 2} aria-current={n === at ? "step" : undefined} className="group relative flex w-full flex-col items-center gap-[7px]">
                          <span className={`grid size-[30px] place-items-center rounded-full border-2 text-[13px] font-semibold transition-colors duration-300 ${n <= at ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-white text-muted group-hover:border-brand-400"}`}>{n < at ? <Check className="size-[15px]" strokeWidth={3} /> : n + 1}</span>
                          <span className={`text-[13px] ${n === at ? "font-semibold text-ink" : "text-muted"}`}>{s.label}</span>
                        </button>
                      </li>
                    ))}
                  </ol>
                  {stage === "Offer made" && <Offer id={i.id} l={l} mark={mark} />}
                  {closing ? (
                    <div className="mt-[18px] border-t border-line pt-[14px]">
                      <p className="flex items-center justify-between text-[13.5px] text-muted">
                        Why are you closing it?
                        <button type="button" onClick={() => setClosing(false)} aria-label="Keep it open" className="grid size-[28px] place-items-center rounded-full hover:bg-page">
                          <X className="size-[15px]" />
                        </button>
                      </p>
                      <div className="mt-[8px] flex flex-wrap gap-[7px]">
                        {REASONS.map((r) => (
                          <button key={r} type="button" onClick={() => (enquiry.change(i.id, { stage: "Closed", reason: r, follow: undefined }, `Closed: ${r.toLowerCase().replace(/^i /, "I ")}`), setClosing(false))} className={chip}>
                            {r}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <button type="button" onClick={() => setClosing(true)} className="mt-[16px] text-[13.5px] font-medium text-muted hover:text-ink hover:underline">
                      Close this enquiry
                    </button>
                  )}
                </>
              )}
            </Card>
            <Ask l={l} say={(q) => say("whatsapp", q)} />
            <Card title="History">
              <ol className="space-y-[14px]">
                {past.map((p) => (
                  <li key={p.at + p.text} className="flex gap-[12px]">
                    <span className="grid size-[32px] shrink-0 place-items-center rounded-full bg-page text-ink/70">
                      <p.icon className="size-[15px]" strokeWidth={1.9} />
                    </span>
                    <span className="min-w-0 pt-[1px]">
                      <span className="block text-[14px] leading-snug text-ink">{p.text}</span>
                      <span className="block text-[12.5px] text-muted">{whenSaid(p.at, now)}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </Card>
          </div>
          <div className="min-w-0 space-y-[16px] lg:space-y-[20px]">
            <Around l={l} />
            <Checks id={i.id} l={l} mark={mark} />
            <Remind id={i.id} mark={mark} now={now} />
            <Note id={i.id} mark={mark} />
          </div>
        </div>
      </div>
      {plan && <PlanVisit l={l} visit={visit} now={now} onClose={() => setPlan(false)} />}
    </>
  );
}

function Offer({ id, l, mark }: { id: string; l: Listing; mark: Mark }) {
  const [text, setText] = useState("");
  const [edit, setEdit] = useState(!mark.offer);
  const typed = readMoney(text) ?? 0;
  const compare = (n: number) => `${near(Math.round((n / l.price - 1) * 100))} the asking price`;
  if (!edit && mark.offer)
    return (
      <div className="mt-[18px] flex items-center justify-between gap-[12px] rounded-[13px] bg-page px-[15px] py-[12px]">
        <p className="text-[13.5px] text-muted">
          <b className="block text-[16px] font-semibold text-ink">
            {pkr(mark.offer)}
            {month(l)}
          </b>
          {compare(mark.offer)}
        </p>
        <button type="button" onClick={() => setEdit(true)} className="shrink-0 text-[13.5px] font-medium text-brand-600 hover:underline">
          Change
        </button>
      </div>
    );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!typed) return;
        enquiry.change(id, { offer: typed }, `You offered ${pkr(typed)}`);
        setEdit(false);
      }}
      className="mt-[18px]"
    >
      <label className="block text-[13.5px] text-muted">
        Your offer
        <span className="mt-[6px] flex gap-[8px]">
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder={l.purpose === "rent" ? "e.g. 90 thousand" : "e.g. 2.9 crore"} className={`${field} h-[42px]`} />
          <button disabled={!typed} className="btn-primary h-[42px] shrink-0 rounded-[11px] px-[18px] text-[14px] font-semibold disabled:opacity-50">
            Save
          </button>
        </span>
      </label>
      <p className="mt-[6px] min-h-[19px] text-[13px] text-muted">{typed > 0 && `${pkr(typed)}, ${compare(typed)}`}</p>
    </form>
  );
}

function Ask({ l, say }: { l: Listing; say: (q: string) => void }) {
  const [text, setText] = useState("");
  return (
    <Card title="Ask the agent">
      <div className="flex flex-wrap gap-[7px]">
        {questions(l).map((q) => (
          <button key={q} type="button" onClick={() => say(q)} className={chip}>
            {q}
          </button>
        ))}
      </div>
      <Write value={text} onChange={setText} hint="Your own question" onSend={() => (say(text.trim()), setText(""))} />
      <p className="mt-[7px] text-[12.5px] text-muted">Opens WhatsApp with the question written for you.</p>
    </Card>
  );
}

/** Where this price sits among similar homes nearby. */
function Around({ l }: { l: Listing }) {
  const p = priceAround(l);
  // The price page works for houses and plots on sale
  if (!p)
    return l.purpose === "buy" && (l.type === "House" || l.type === "Plot") ? (
      <Card title="Is the price fair?">
        <p className="text-[14px] leading-relaxed text-muted">Too few like it on sale in {l.society} today to compare. Answer a few questions to see what it should cost.</p>
        <Link href="/property-assessment" className={`${soft} mt-[14px]`}>
          Work out the price
        </Link>
      </Card>
    ) : null;
  const spot = (n: number) => `${p.high === p.low ? 50 : ((n - p.low) / (p.high - p.low)) * 100}%`;
  return (
    <Card title="Is the price fair?">
      <p className="text-[14.5px] leading-relaxed text-ink">
        <b className="font-semibold">{Math.abs(p.off) < 1 ? "The same as" : near(p.off).replace(/^./, (c) => c.toUpperCase())}</b> similar {kindOf(l.kind)?.group === "homes" ? "homes" : kindOf(l.kind)?.group === "plots" ? "plots" : "property"} in {p.of}.
      </p>
      <div className="relative mt-[34px] h-[6px] rounded-full bg-[#dbe9fb]" aria-hidden>
        <span className="absolute top-[-4px] h-[14px] w-[2px] -translate-x-1/2 rounded-full bg-ink/45" style={{ left: spot(p.middle) }} />
        <span className="absolute top-1/2 size-[16px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-brand-600 shadow-[0_1px_4px_rgba(11,31,68,.35)]" style={{ left: spot(l.price) }} />
        <span className="absolute bottom-[15px] text-[12.5px] font-semibold whitespace-nowrap text-brand-700" style={{ left: spot(l.price), transform: `translateX(-${spot(l.price)})` }}>
          This one
        </span>
      </div>
      <div className="mt-[9px] flex justify-between text-[12.5px] text-muted tabular-nums">
        <span>{pkr(p.low)}</span>
        <span>{pkr(p.high)}</span>
      </div>
      <p className="mt-[12px] border-t border-line pt-[12px] text-[13px] leading-relaxed text-muted">
        Most ask about <span className="font-medium text-ink">{pkr(p.middle)}</span>
        {month(l)} for this size, going by {p.n} on Zamulk today.
      </p>
    </Card>
  );
}

function Checks({ id, l, mark }: { id: string; l: Listing; mark: Mark }) {
  const done = mark.checks ?? [];
  const all = CHECKS[l.purpose];
  return (
    <Card title="Before you pay" note={`${done.length} of ${all.length}`}>
      <ul className="-my-[4px]">
        {all.map(([k, label]) => (
          <li key={k}>
            <label className="flex cursor-pointer items-center gap-[11px] py-[8px] text-[14px] text-ink">
              <input type="checkbox" checked={done.includes(k)} onChange={() => enquiry.change(id, { checks: done.includes(k) ? done.filter((x) => x !== k) : [...done, k] })} className="size-[18px] shrink-0 accent-brand-600" />
              <span className={done.includes(k) ? "text-muted line-through decoration-muted/50" : ""}>{label}</span>
            </label>
          </li>
        ))}
      </ul>
    </Card>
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
            <button type="button" onClick={() => (account.cancelVisit(l.id), enquiry.change(l.id, {}, "Visit cancelled"), onClose())} className="h-[44px] px-[12px] text-[14px] font-medium text-muted hover:text-ink">
              Cancel visit
            </button>
          )}
          <button type="button" onClick={() => (account.bookVisit({ id: l.id, day, time }), enquiry.change(l.id, {}, `Visit asked for ${day}, ${time}`), onClose())} className="btn-primary h-[44px] flex-1 rounded-[11px] text-[14.5px] font-semibold">
            {day}, {time}
          </button>
        </>
      }
    >
      <p className="text-[14px] text-muted">
        {l.title}. {l.agency} confirms it on WhatsApp.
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

/* ---- People asking about my property ---- */

const stageFor = (p: Person, m?: Mark): Stage => m?.stage ?? p.stage ?? "Waiting";
/** The seller owes the answer here, so waiting means new. */
const word = (s: Stage) => (s === "Waiting" ? "New" : s);
const agoOf = (hours: number) => (hours < 1 ? `${Math.max(1, Math.round(hours * 60))} min ago` : hours < 24 ? `${Math.round(hours)} h ago` : hours < 48 ? "Yesterday" : `${Math.round(hours / 24)} days ago`);

function People({ open, now, go, back }: { open: string | null; now: number; go: (id: string) => void; back: () => void }) {
  const marks = useMarks();
  const [text, setText] = useState("");
  const [stage, setStage] = useState<Stage | "All">("All");
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const count = (s: Stage) => PEOPLE.filter((p) => stageFor(p, marks[p.id]) === s).length;
  const list = PEOPLE.filter((p) => (stage === "All" || stageFor(p, marks[p.id]) === stage) && words.every((w) => `${p.name} ${p.city} ${EXAMPLES[p.home].title} ${p.wants}`.toLowerCase().includes(w)));
  const p = PEOPLE.find((x) => x.id === open) ?? list[0];
  return (
    <>
      <Figures hide={!!open} items={[[PEOPLE.length, "people asking"], [count("Waiting"), "to answer"], [count("Visit planned"), "visits planned"], [count("Offer made"), count("Offer made") === 1 ? "offer to look at" : "offers to look at"]]} />
      <TwoPane
        open={!!open}
        list={
          <Card>
            <Find value={text} onChange={setText} hint="Name, city or property" />
            <Tabs className="mt-[12px] [&_button]:h-[34px] [&_button]:px-[12px] [&_button]:text-[13px]" label="How far it is" value={stage} onChange={setStage} options={(["All", ...STAGES] as const).map((s) => ({ value: s, label: s === "All" ? s : word(s), n: s === "All" ? PEOPLE.length : count(s) })).filter((o) => o.n || o.value === stage)} />
            {list.length ? (
              <ul className="mt-[12px] space-y-[4px]">
                {list.map((x) => (
                  <li key={x.id} className={`relative -mx-[8px] flex gap-[12px] rounded-[14px] p-[10px] transition hover:bg-page ${x.id === p?.id ? "@min-[860px]/page:bg-brand-50" : ""}`}>
                    <Initials name={x.name} className="size-[42px] text-[14px]" />
                    <button type="button" onClick={() => go(x.id)} aria-current={x.id === p?.id || undefined} className="min-w-0 flex-1 text-left after:absolute after:inset-0 after:rounded-[14px]">
                      <span className="flex items-baseline justify-between gap-[8px]">
                        <span className="truncate text-[14.5px] font-semibold text-ink">{x.name}</span>
                        <span className="shrink-0 text-[12.5px] text-muted">{agoOf(x.hours)}</span>
                      </span>
                      <span className="block truncate text-[13px] text-muted">{x.said.findLast((s) => !s.me)?.text}</span>
                      <span className="mt-[6px] flex items-center gap-[8px]">
                        <Status>{word(stageFor(x, marks[x.id]))}</Status>
                        <span className="truncate text-[12.5px] text-muted">{EXAMPLES[x.home].title}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <Nothing text="Nobody like that." />
            )}
          </Card>
        }
      >
        {p && <OpenedPerson key={p.id} p={p} mark={marks[p.id] ?? {}} now={now} back={back} />}
      </TwoPane>
      <SampleNote />
    </>
  );
}

const ANSWERS = ["Yes, it is still available.", "You can visit on Sunday, 4 to 6 PM.", "The price is a little negotiable.", "Please send me your best offer."];

function OpenedPerson({ p, mark, now, back }: { p: Person; mark: Mark; now: number; back: () => void }) {
  const home = EXAMPLES[p.home];
  const stage = stageFor(p, mark);
  const [text, setText] = useState("");
  const rent = home.purpose === "Rent" ? " a month" : "";
  const said = [...p.said.map((s) => ({ me: !!s.me, text: s.text, when: agoOf(s.hours) })), ...(mark.replies ?? []).map((r) => ({ me: true, text: r.text, when: whenSaid(r.at, now) }))];
  const send = (t: string) => {
    enquiry.change(p.id, { replies: [...(mark.replies ?? []), { at: Date.now(), text: t }], stage: stage === "Waiting" ? "Replied" : stage });
    setText("");
  };
  return (
    <>
      <Back onClick={back} />
      <div className="space-y-[16px] lg:space-y-[20px]">
        <Card>
          <div className="flex flex-wrap items-center gap-[14px]">
            <Initials name={p.name} className="size-[54px] text-[17px]" />
            <span className="min-w-0 flex-1 basis-[160px]">
              <h2 className="text-[19px] leading-snug font-semibold text-ink">{p.name}</h2>
              <span className="block text-[13.5px] text-muted">{p.city}</span>
            </span>
            <Dropdown<Stage> label={`Status of ${p.name}`} className="w-[158px]" align="right" value={stage} onChange={(to) => enquiry.change(p.id, { stage: to })} options={STAGES.map((s) => ({ value: s, label: word(s) }))} />
          </div>
          <dl className="mt-[18px] grid gap-x-[20px] gap-y-[12px] border-t border-line pt-[16px] @min-[520px]/detail:grid-cols-[1.4fr_1fr_1fr]">
            {[["Looking for", p.wants], ["Budget", `${pkr(p.budget)}${rent}`], ["Wants to move", p.ready]].map(([k, v]) => (
              <div key={k}>
                <dt className="text-[13px] text-muted">{k}</dt>
                <dd className="mt-[2px] text-[14px] font-medium text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <div className="grid items-start gap-[16px] lg:gap-[20px] @min-[660px]/detail:grid-cols-[1.35fr_1fr]">
          <Card title="Messages">
            <ol className="space-y-[12px]" aria-live="polite">
              {said.map((s, n) => (
                <li key={n} className={`flex flex-col ${s.me ? "items-end" : "items-start"}`}>
                  <span className={`max-w-[86%] rounded-[16px] px-[14px] py-[9px] text-[14px] leading-snug ${s.me ? "rounded-br-[5px] bg-brand-600 text-white" : "rounded-bl-[5px] bg-page text-ink"}`}>{s.text}</span>
                  <span className="mt-[4px] text-[12px] text-muted">{s.when}</span>
                </li>
              ))}
            </ol>
            <div className="mt-[18px] flex flex-wrap gap-[7px] border-t border-line pt-[16px]">
              {ANSWERS.map((a) => (
                <button key={a} type="button" onClick={() => setText(a)} className={chip}>
                  {a}
                </button>
              ))}
            </div>
            <Write value={text} onChange={setText} hint="Write a reply" onSend={() => send(text.trim())} />
          </Card>
          <div className="min-w-0 space-y-[16px] lg:space-y-[20px]">
            <Card title="About">
              <div className="flex items-center gap-[12px]">
                <span className="relative h-[60px] w-[80px] shrink-0 overflow-hidden rounded-[10px] bg-page">
                  <Image src={home.img} alt="" fill sizes="80px" className="object-cover" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[14.5px] font-semibold text-ink">{home.title}</span>
                  <span className="block text-[13px] text-muted">
                    {pkr(home.price)}
                    {rent}
                  </span>
                </span>
              </div>
              {p.offer && (
                <p className="mt-[14px] rounded-[13px] bg-page px-[15px] py-[12px] text-[13.5px] text-muted">
                  <b className="block text-[16px] font-semibold text-ink">Offers {pkr(p.offer)}</b>
                  {near(Math.round((p.offer / home.price - 1) * 100))} your price
                </p>
              )}
            </Card>
            <Remind id={p.id} mark={mark} now={now} />
            <Note id={p.id} mark={mark} />
          </div>
        </div>
      </div>
    </>
  );
}
