"use client";

/** The parts every enquiries page shares: the numbers on top, a list beside what is open, a note and a reminder. */
import { useSearchParams } from "next/navigation";
import { useRef, type ReactNode } from "react";
import { ArrowLeft, Bell, Search, Send } from "lucide-react";
import { Card } from "./kit";
import { dayName, enquiry, isoDay, type Mark } from "@/lib/enquiries";

/** Wide enough for the list and the opened enquiry side by side. Below this the enquiry takes the whole page. */
const WIDE = 860;
const DAY = 86_400_000;
export const soft = "flex h-[42px] items-center justify-center gap-[8px] rounded-[11px] border border-line bg-white px-[14px] text-[14px] font-medium text-ink transition hover:border-brand-400";
export const field = "w-full rounded-[11px] border border-[#d9e1ec] bg-white px-[13px] text-[16px] text-ink outline-none placeholder:text-muted focus:border-brand-400 focus:ring-4 focus:ring-brand-400/15 sm:text-[14px]";
export const chip = "h-[36px] rounded-full border border-line px-[14px] text-left text-[13.5px] text-ink transition hover:border-brand-400 hover:text-brand-700";

/** What is open lives in the address (?tab=people&open=…), so it can be linked to and the phone's back button works. */
export function useInbox() {
  const params = useSearchParams();
  const box = useRef<HTMLDivElement>(null);
  const opened = useRef(false);
  const tab = params.get("tab") ?? undefined;
  const go = (next: { tab?: string; open?: string }) => {
    const p = new URLSearchParams();
    if (next.tab) p.set("tab", next.tab);
    if (next.open) p.set("open", next.open);
    const to = p.size ? `?${p}` : window.location.pathname;
    // Side by side there is nothing to go back to; on a phone the enquiry is a page of its own
    if (next.open && (box.current?.offsetWidth ?? 0) < WIDE) {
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
  return { box, open: params.get("open"), tab, go, back };
}

/** The numbers that say what needs doing, on one quiet line. */
export function Figures({ items, hide }: { items: [n: number, what: string][]; hide: boolean }) {
  return (
    <dl className={`grid grid-cols-2 gap-y-[14px] rounded-[20px] bg-white px-[6px] py-[16px] ring-1 ring-line/80 sm:grid-cols-4 lg:py-[20px] ${hide ? "@max-[859px]/page:hidden" : ""}`}>
      {items.map(([n, what], i) => (
        <div key={what} className={`flex flex-col-reverse px-[14px] lg:px-[20px] ${i % 2 ? "border-l border-line" : i ? "sm:border-l sm:border-line" : ""}`}>
          <dt className="mt-[5px] text-[13px] leading-tight text-muted">{what}</dt>
          <dd className={`font-display text-[24px] leading-none font-bold tabular-nums lg:text-[28px] ${n ? "text-ink" : "text-ink/35"}`}>{n}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The list on the left and what is open on the right; one at a time where there is no room for both. */
export function TwoPane({ open, list, children }: { open: boolean; list: ReactNode; children: ReactNode }) {
  return (
    <div className="mt-[16px] grid grid-cols-1 items-start gap-[16px] lg:gap-[20px] @min-[860px]/page:mt-[20px] @min-[860px]/page:grid-cols-[minmax(320px,0.62fr)_minmax(0,1fr)]">
      <div className={`min-w-0 ${open ? "@max-[859px]/page:hidden" : ""}`}>{list}</div>
      <div className={`min-w-0 @container/detail ${open ? "@max-[859px]/page:-mt-[16px]" : "@max-[859px]/page:hidden"}`}>{children}</div>
    </div>
  );
}

export const Back = ({ onClick }: { onClick: () => void }) => (
  <button type="button" onClick={onClick} className="mb-[12px] flex h-[40px] items-center gap-[7px] text-[14.5px] font-medium text-ink hover:text-brand-600 @min-[860px]/page:hidden">
    <ArrowLeft className="size-[18px]" /> All enquiries
  </button>
);

export function Find({ value, onChange, hint }: { value: string; onChange: (v: string) => void; hint: string }) {
  return (
    <label className="flex h-[42px] items-center gap-[9px] rounded-[11px] border border-[#d9e1ec] bg-white px-[12px] focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-400/15">
      <Search className="size-[16px] shrink-0 text-ink/70" strokeWidth={1.8} />
      <input value={value} onChange={(e) => onChange(e.target.value)} aria-label={hint} placeholder={hint} className="w-full min-w-0 bg-transparent text-[16px] text-ink outline-none placeholder:text-muted sm:text-[13.5px]" />
    </label>
  );
}

export function Note({ id, mark }: { id: string; mark: Mark }) {
  return (
    <Card title="Your note">
      <textarea value={mark.note ?? ""} onChange={(e) => enquiry.change(id, { note: e.target.value })} aria-label="Your note" rows={3} placeholder="Anything to remember" className={`${field} block resize-none py-[11px] leading-relaxed`} />
      <p className="mt-[7px] text-[12.5px] text-muted">Only you can see this.</p>
    </Card>
  );
}

export function Remind({ id, mark, now }: { id: string; mark: Mark; now: number }) {
  const set = (follow: string | undefined) => enquiry.change(id, { follow }, follow ? `Reminder set for ${dayName(new Date(`${follow}T00:00`))}` : undefined);
  return (
    <Card title="Remind me">
      {mark.follow ? (
        <div className="flex items-center gap-[12px]">
          <span className="grid size-[42px] shrink-0 place-items-center rounded-[12px] bg-brand-50 text-brand-600">
            <Bell className="size-[19px]" strokeWidth={1.8} />
          </span>
          <span className="flex-1 text-[15px] font-semibold text-ink">
            {dayName(new Date(`${mark.follow}T00:00`))}
            {mark.follow <= isoDay(new Date(now)) && <span className="block text-[13px] font-normal text-[#8a5300]">Time to follow up</span>}
          </span>
          <button type="button" onClick={() => set(undefined)} className="text-[13.5px] font-medium text-brand-600 hover:underline">
            Remove
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-[7px]">
          {([["Tomorrow", 1], ["In 3 days", 3], ["Next week", 7]] as const).map(([l, d]) => (
            <button key={l} type="button" onClick={() => set(isoDay(new Date(now + d * DAY)))} className={chip}>
              {l}
            </button>
          ))}
          <input type="date" aria-label="Another day" min={isoDay(new Date(now))} onChange={(e) => e.target.value && set(e.target.value)} className="h-[36px] rounded-full border border-line bg-white px-[14px] text-[13.5px] text-ink" />
        </div>
      )}
    </Card>
  );
}

export function Write({ value, onChange, hint, onSend }: { value: string; onChange: (v: string) => void; hint: string; onSend: () => void }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) onSend();
      }}
      className="mt-[12px] flex gap-[8px]"
    >
      <input value={value} onChange={(e) => onChange(e.target.value)} aria-label={hint} placeholder={hint} className={`${field} h-[42px]`} />
      <button aria-label="Send" disabled={!value.trim()} className="btn-primary grid h-[42px] w-[46px] shrink-0 place-items-center rounded-[11px] disabled:opacity-50">
        <Send className="size-[16px]" />
      </button>
    </form>
  );
}
