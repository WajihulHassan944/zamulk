"use client";

/** Every enquiries page is this one: people or homes on the left, the conversation on the right. */
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";
import { ArrowLeft, Bell, ChevronDown, Search } from "lucide-react";
import { Chat } from "./Chat";
import { Card, Initials, Nothing, PageTitle } from "./kit";
import { dayName, enquiry, isoDay, whenSaid, type Mark } from "@/lib/enquiries";
import { talkOf, useTalks, type Message, type Side, type Thread } from "@/lib/messages";

/** Wide enough for the list and the conversation side by side. Below this the conversation takes the whole page. */
const WIDE = 860;
const DAY = 86_400_000;
export const soft = "flex h-[42px] items-center justify-center gap-[8px] rounded-[11px] border border-line bg-white px-[14px] text-[14px] font-medium text-ink transition hover:border-brand-400";
export const field = "w-full rounded-[11px] border border-[#d9e1ec] bg-white px-[13px] text-[16px] text-ink outline-none placeholder:text-muted focus:border-brand-400 focus:ring-4 focus:ring-brand-400/15 sm:text-[14px]";
export const chip = "h-[36px] rounded-full border border-line px-[14px] text-left text-[13.5px] text-ink transition hover:border-brand-400 hover:text-brand-700";

/** What is open lives in the address (?tab=people&open=…), so it can be linked to and the phone's back button works. */
export function useInbox() {
  const params = useSearchParams();
  const opened = useRef(false);
  const tab = params.get("tab") ?? undefined;
  const go = (next: { tab?: string; open?: string }) => {
    const p = new URLSearchParams();
    if (next.tab) p.set("tab", next.tab);
    if (next.open) p.set("open", next.open);
    const to = p.size ? `?${p}` : window.location.pathname;
    // Side by side there is nothing to go back to; on a phone the conversation is a page of its own
    if (next.open && (document.querySelector<HTMLElement>("[data-inbox]")?.offsetWidth ?? 0) < WIDE) {
      window.history.pushState(null, "", to);
      opened.current = true;
      window.scrollTo(0, 0);
    } else window.history.replaceState(null, "", to);
  };
  const back = () => {
    if (opened.current) window.history.back();
    else go({ tab });
    opened.current = false;
  };
  return { open: params.get("open"), tab, go, back };
}

export type Row = { id: string; t: Thread; seed?: Message[]; title: string; sub: string; img?: string; /** why it is closed, or that it is */ closed?: string };

export function Inbox({ title, sub, switcher, filters, rows, side, inbox, now, tab, head, quick, tools, more, empty, onSent }: {
  title: string;
  sub?: string;
  switcher?: ReactNode;
  filters?: ReactNode;
  rows: Row[];
  side: Side;
  inbox: ReturnType<typeof useInbox>;
  now: number;
  /** kept in the address when something is opened */
  tab?: string;
  head: (r: Row) => ReactNode;
  quick?: (r: Row) => string[];
  tools?: (r: Row) => ReactNode;
  more?: (r: Row) => ReactNode;
  empty: ReactNode;
  onSent?: (r: Row, text: string) => void;
}) {
  const talks = useTalks();
  const [text, setText] = useState("");
  const all = rows
    .map((r) => {
      const said = talkOf(talks, r.t.id, r.seed);
      return { ...r, last: said.at(-1) };
    })
    .sort((a, b) => Number(!!a.closed) - Number(!!b.closed) || (b.last?.at ?? 0) - (a.last?.at ?? 0));
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const list = all.filter((r) => words.every((w) => `${r.title} ${r.sub} ${r.t.buyer} ${r.t.seller} ${r.t.about}`.toLowerCase().includes(w)));
  // An address that names something no longer here shows the list, never an empty page
  const opened = all.find((r) => r.id === inbox.open);
  const shown = opened ?? list[0] ?? all[0];
  return (
    <div data-inbox className="@container/page">
      <div className={opened ? "@max-[859px]/page:hidden" : ""}>
        <PageTitle title={title} sub={sub}>
          {switcher}
        </PageTitle>
        {filters}
      </div>
      {!shown ? (
        <Card>{empty}</Card>
      ) : (
        <div className="grid grid-cols-1 items-start gap-[16px] lg:gap-[20px] @min-[860px]/page:grid-cols-[minmax(300px,0.5fr)_minmax(0,1fr)]">
          <div className={`min-w-0 ${opened ? "@max-[859px]/page:hidden" : ""}`}>
            <Card>
              {all.length > 4 && <Find value={text} onChange={setText} hint="Search" />}
              {list.length ? (
                <ul className={`space-y-[2px] ${all.length > 4 ? "mt-[12px]" : ""}`}>
                  {list.map((r) => {
                    const on = r.id === shown.id;
                    const fresh = !r.closed && !!r.last && r.last.from !== side && r.last.from !== "zamulk" && side !== "zamulk" && r.last.via !== "call";
                    return (
                      <li key={r.id}>
                        <button type="button" onClick={() => inbox.go({ tab, open: r.id })} aria-current={on || undefined} className={`flex w-full gap-[12px] rounded-[14px] p-[10px] text-left transition hover:bg-page ${on ? "@min-[860px]/page:bg-brand-50" : ""} ${r.closed ? "opacity-65" : ""}`}>
                          {r.img ? (
                            <span className="relative size-[52px] shrink-0 overflow-hidden rounded-[11px] bg-page">
                              <Image src={r.img} alt="" fill sizes="52px" unoptimized={r.img.startsWith("data:")} className="object-cover" />
                            </span>
                          ) : (
                            <Initials name={r.title} className="size-[46px] text-[14.5px]" />
                          )}
                          <span className="min-w-0 flex-1">
                            <span className="flex items-baseline justify-between gap-[8px]">
                              <span className="truncate text-[14.5px] font-semibold text-ink">{r.title}</span>
                              <span className="shrink-0 text-[12px] text-muted">{r.last && whenSaid(r.last.at, now).replace("Today, ", "").replace(/^Yesterday,.*/, "Yesterday")}</span>
                            </span>
                            <span className="block truncate text-[13px] text-muted">{r.sub}</span>
                            <span className="mt-[3px] flex items-center gap-[7px]">
                              {fresh && <span className="size-[8px] shrink-0 rounded-full bg-brand-600" role="img" aria-label="Waiting for your reply" />}
                              <span className={`truncate text-[13px] ${fresh ? "font-medium text-ink" : "text-ink/70"}`}>
                                {r.closed ?? (r.last ? `${r.last.from === side && !r.last.via ? "You: " : ""}${r.last.text}` : "No messages yet")}
                              </span>
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <Nothing text={`Nothing for “${text}”.`} />
              )}
            </Card>
          </div>
          <div className={`min-w-0 @container/detail ${opened ? "" : "@max-[859px]/page:hidden"}`}>
            <button type="button" onClick={inbox.back} className="mb-[10px] flex h-[40px] items-center gap-[7px] text-[14.5px] font-medium text-ink hover:text-brand-600 @min-[860px]/page:hidden">
              <ArrowLeft className="size-[18px]" /> Back
            </button>
            <div key={shown.id} className="space-y-[14px]">
              <Card>
                {head(shown)}
                <div className="mt-[16px] border-t border-line pt-[16px]">
                  <Chat t={shown.t} seed={shown.seed} side={side} now={now} quick={quick?.(shown)} tools={tools?.(shown)} onSent={(s) => onSent?.(shown, s)} tall />
                </div>
              </Card>
              {more?.(shown)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function Find({ value, onChange, hint }: { value: string; onChange: (v: string) => void; hint: string }) {
  return (
    <label className="flex h-[42px] items-center gap-[9px] rounded-[11px] border border-[#d9e1ec] bg-white px-[12px] focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-400/15">
      <Search className="size-[16px] shrink-0 text-ink/70" strokeWidth={1.8} />
      <input value={value} onChange={(e) => onChange(e.target.value)} aria-label={hint} placeholder={hint} className="w-full min-w-0 bg-transparent text-[16px] text-ink outline-none placeholder:text-muted sm:text-[13.5px]" />
    </label>
  );
}

/** Something useful that most people do not need every time, so it stays folded. */
export function Fold({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <details className="group rounded-[20px] bg-white ring-1 ring-line/80">
      <summary className="flex cursor-pointer list-none items-center gap-[10px] px-[18px] py-[15px] text-[15px] font-semibold text-ink lg:px-[22px] [&::-webkit-details-marker]:hidden">
        {title}
        {note && <span className="min-w-0 truncate text-[13px] font-normal text-muted">{note}</span>}
        <ChevronDown aria-hidden className="ml-auto size-[18px] shrink-0 text-ink/60 transition-transform duration-200 group-open:rotate-180" />
      </summary>
      <div className="px-[18px] pb-[18px] lg:px-[22px] lg:pb-[22px]">{children}</div>
    </details>
  );
}

/** A private note and a reminder, for whoever is looking. */
export function Private({ id, mark, now }: { id: string; mark: Mark; now: number }) {
  const set = (follow: string | undefined) => enquiry.change(id, { follow }, follow ? `Reminder set for ${dayName(new Date(`${follow}T00:00`))}` : undefined);
  const due = !!mark.follow && mark.follow <= isoDay(new Date(now));
  return (
    <Fold title="Note and reminder" note={mark.follow ? (due ? "Time to follow up" : dayName(new Date(`${mark.follow}T00:00`))) : mark.note ? mark.note : "Only you see these"}>
      <textarea value={mark.note ?? ""} onChange={(e) => enquiry.change(id, { note: e.target.value })} aria-label="Your note" rows={2} placeholder="Anything to remember" className={`${field} block resize-none py-[11px] leading-relaxed`} />
      <div className="mt-[12px] flex flex-wrap items-center gap-[7px]">
        <Bell aria-hidden className="size-[16px] text-ink/60" strokeWidth={1.8} />
        {mark.follow ? (
          <>
            <span className="text-[14px] text-ink">Remind me {dayName(new Date(`${mark.follow}T00:00`))}</span>
            <button type="button" onClick={() => set(undefined)} className="text-[13.5px] font-medium text-brand-600 hover:underline">
              Remove
            </button>
          </>
        ) : (
          <>
            <span className="mr-[3px] text-[14px] text-ink">Remind me</span>
            {([["Tomorrow", 1], ["In 3 days", 3], ["Next week", 7]] as const).map(([l, d]) => (
              <button key={l} type="button" onClick={() => set(isoDay(new Date(now + d * DAY)))} className={chip}>
                {l}
              </button>
            ))}
          </>
        )}
      </div>
    </Fold>
  );
}
