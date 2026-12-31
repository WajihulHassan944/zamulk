"use client";

/** The one layout of every admin list: search, tabs, rows. A row opens into everything we know about it. */
import Image from "next/image";
import Link from "next/link";
import { ExternalLink, Search } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Facts } from "../dash/Facts";
import { Card, Initials, Nothing, PageTitle, Status } from "../dash/kit";
import { PaperList } from "../ui/Papers";
import { PhotoSet } from "../ui/Photos";
import { Sheet } from "../ui/Sheet";
import { mark, useMarks } from "./data";
import type { Paper } from "@/lib/account";

/** `ask` lists reasons to choose from first, for a decision the other person will want explained. */
export type Act = { label: string; to: string; main?: boolean; ask?: string[] };
export type Line = {
  id: string; title: string; sub: string; more?: string; img?: string; person?: boolean; href?: string; status: string; group?: string; phone?: string;
  /** shown when the row is opened */
  facts?: [string, ReactNode][]; photos?: string[]; papers?: Paper[]; text?: string;
};
const ALL = "All";
const soft = "bg-white text-ink ring-1 ring-line hover:ring-brand-400";

/** `acts` says what can be done with a row in each status, `extra` adds more to an opened row. */
export function Module({ title, sub, hint, rows, tabs, by = "status", acts, onAct, empty = "Nothing here right now.", top, extra, first = "", start = ALL, notes }: { title: string; sub?: string; hint: string; rows: Line[]; tabs: readonly string[]; by?: "status" | "group"; acts?: Record<string, Act[]>; onAct?: (l: Line, to: string, why?: string) => void; empty?: string; /** beside the title */ top?: ReactNode; extra?: (l: Line, close: () => void) => ReactNode; /** what is typed in the search to begin with */ first?: string; /** the tab it begins on */ start?: string; /** where team notes are kept, when the title is not unique */ notes?: string }) {
  const [tab, setTab] = useState(start);
  const [text, setText] = useState(first);
  const [most, setMost] = useState(25);
  const [open, setOpen] = useState<{ id: string; ask?: Act } | null>(null);
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const list = rows.filter((l) => (tab === ALL || l[by] === tab) && words.every((w) => `${l.id} ${l.title} ${l.sub} ${l.more ?? ""}`.toLowerCase().includes(w)));
  const shown = rows.find((l) => l.id === open?.id);
  const act = (l: Line, a: Act) => (a.ask ? setOpen({ id: l.id, ask: a }) : onAct?.(l, a.to));
  return (
    <>
      <PageTitle title={title} sub={sub}>
        {top}
      </PageTitle>
      <Card>
        <div className="mb-[16px] flex flex-wrap items-center gap-[10px]">
          <label className="flex h-[42px] w-full items-center gap-[9px] rounded-full bg-page px-[15px] focus-within:ring-2 focus-within:ring-brand-400 sm:w-[270px]">
            <Search className="size-[16px] shrink-0 text-muted" />
            <input value={text} onChange={(e) => (setText(e.target.value), setMost(25))} aria-label={hint} placeholder={hint} className="w-full min-w-0 bg-transparent text-[16px] text-ink outline-none placeholder:text-muted sm:text-[14px]" />
          </label>
          <div role="group" aria-label="Show" className="swipe-row -mx-[18px] flex max-w-[calc(100%+36px)] gap-[6px] overflow-x-auto px-[18px] py-[2px] sm:mx-0 sm:max-w-full sm:flex-wrap sm:px-0">
            {[ALL, ...tabs].map((t) => {
              const n = t === ALL ? rows.length : rows.filter((l) => l[by] === t).length;
              return (
                <button key={t} type="button" aria-pressed={tab === t} onClick={() => (setTab(t), setMost(25))} className={`h-[36px] shrink-0 rounded-full px-[14px] text-[13.5px] whitespace-nowrap transition ${tab === t ? "bg-navy-800 font-medium text-white" : "text-ink/75 ring-1 ring-line hover:ring-brand-400"}`}>
                  {t} <span className={tab === t ? "text-white/70" : "text-muted"}>{n}</span>
                </button>
              );
            })}
          </div>
        </div>
        {list.length ? (
          <ul>
            {list.slice(0, most).map((l) => (
              <li key={l.id} className="flex flex-wrap items-center gap-x-[14px] gap-y-[10px] border-t border-line py-[13px] last:pb-0">
                <button type="button" onClick={() => setOpen({ id: l.id })} className="group flex min-w-0 flex-1 basis-[240px] items-center gap-[14px] text-left">
                  {l.img ? (
                    <span className={`relative shrink-0 overflow-hidden bg-page ${l.person ? "size-[42px] rounded-full" : "h-[54px] w-[74px] rounded-[10px]"}`}>
                      <Image src={l.img} alt="" fill sizes="74px" unoptimized={l.img.startsWith("data:")} className="object-cover" />
                    </span>
                  ) : (
                    l.person && <Initials name={l.title} className="size-[42px] text-[14px]" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14.5px] font-semibold text-ink group-hover:text-brand-600">{l.title}</span>
                    <span className="block text-[13px] leading-snug text-muted">{l.sub}</span>
                    {l.more && <span className="line-clamp-2 text-[13px] text-ink">{l.more}</span>}
                  </span>
                </button>
                <Status>{l.status}</Status>
                <span className="flex flex-wrap gap-[8px]">
                  {acts?.[l.status]?.map((a) => (
                    <button key={a.to} type="button" onClick={() => act(l, a)} aria-label={`${a.label}: ${l.title}`} className={`h-[36px] rounded-full px-[15px] text-[13.5px] ${a.main ? "btn-primary font-medium" : soft}`}>
                      {a.label}
                    </button>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <Nothing text={words.length ? `Nothing found for “${text}”.` : empty} />
        )}
        {list.length > most && (
          <button type="button" onClick={() => setMost(most + 50)} className="mt-[14px] h-[38px] rounded-full px-[16px] text-[13.5px] text-ink ring-1 ring-line hover:ring-brand-400">
            Show more ({list.length - most})
          </button>
        )}
      </Card>
      {shown && <Opened key={`${shown.id}${open?.ask?.to ?? ""}`} l={shown} ask={open?.ask} acts={acts?.[shown.status] ?? []} note={`note:${notes ?? title}:${shown.id}`} onAct={(to, why) => onAct?.(shown, to, why)} onClose={() => setOpen(null)} extra={extra?.(shown, () => setOpen(null))} />}
    </>
  );
}

function Opened({ l, ask, acts, note, onAct, onClose, extra }: { l: Line; ask?: Act; acts: Act[]; note: string; onAct: (to: string, why?: string) => void; onClose: () => void; extra?: ReactNode }) {
  const marks = useMarks();
  const [asking, setAsking] = useState(ask);
  const [why, setWhy] = useState("");
  const field = "w-full rounded-[11px] border border-[#d6e0ec] bg-white px-[13px] text-[16px] text-ink outline-none placeholder:text-muted focus:border-brand-400 focus:ring-4 focus:ring-brand-400/15 sm:text-[14.5px]";
  return (
    <Sheet
      title={l.title}
      onClose={onClose}
      footer={
        asking ? (
          <div className="flex w-full gap-[8px]">
            <button type="button" disabled={!why.trim()} onClick={() => (onAct(asking.to, why.trim()), setAsking(undefined))} className="h-[44px] flex-1 rounded-[11px] bg-[#b42318] text-[14px] font-semibold text-white disabled:opacity-50">
              {asking.label} and tell them
            </button>
            <button type="button" onClick={() => setAsking(undefined)} className="h-[44px] px-[14px] text-[14px] text-ink hover:underline">
              Cancel
            </button>
          </div>
        ) : acts.length || l.phone || l.href ? (
          <div className="flex flex-wrap gap-[8px]">
            {acts.map((a) => (
              <button key={a.to} type="button" onClick={() => (a.ask ? setAsking(a) : onAct(a.to))} className={`h-[44px] rounded-[11px] px-[18px] text-[14px] font-medium ${a.main ? "btn-primary" : soft}`}>
                {a.label}
              </button>
            ))}
            {l.phone && (
              <>
                <a href={`tel:${l.phone}`} className={`grid h-[44px] place-items-center rounded-[11px] px-[18px] text-[14px] font-medium ${soft}`}>
                  Call
                </a>
                <a href={`https://wa.me/${l.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className={`grid h-[44px] place-items-center rounded-[11px] px-[18px] text-[14px] font-medium ${soft}`}>
                  WhatsApp
                </a>
              </>
            )}
            {l.href && (
              <Link href={l.href} target="_blank" prefetch={false} className={`flex h-[44px] items-center gap-[7px] rounded-[11px] px-[18px] text-[14px] font-medium ${soft}`}>
                See it on Zamulk <ExternalLink className="size-[15px]" />
              </Link>
            )}
          </div>
        ) : undefined
      }
    >
      {asking && (
        <div className="mb-[18px]">
          <p className="text-[14px] font-medium text-ink">Tell them why</p>
          <div className="mt-[8px] flex flex-wrap gap-[7px]">
            {asking.ask?.map((w) => (
              <button key={w} type="button" aria-pressed={why === w} onClick={() => setWhy(w)} className={`min-h-[36px] rounded-full border px-[14px] text-left text-[13.5px] transition ${why === w ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-line text-ink hover:border-brand-400"}`}>
                {w}
              </button>
            ))}
          </div>
          <input value={why} onChange={(e) => setWhy(e.target.value)} aria-label="Reason" placeholder="Or write the reason" className={`${field} mt-[10px] h-[44px]`} />
        </div>
      )}
      {l.photos?.length ? <PhotoSet photos={l.photos} title={l.title} className="mb-[16px]" /> : null}
      <div className="flex items-start justify-between gap-[12px]">
        <p className="text-[14px] leading-relaxed text-ink">
          {l.sub}
          {l.more && <span className="block">{l.more}</span>}
        </p>
        <Status>{l.status}</Status>
      </div>
      {l.text && <p className="mt-[10px] text-[14px] leading-relaxed whitespace-pre-line text-ink">{l.text}</p>}
      {l.facts && <Facts rows={l.facts} className="mt-[12px] border-t border-line pt-[4px]" />}
      {l.papers && (
        <div className="mt-[18px]">
          <p className="mb-[8px] text-[14px] font-medium text-ink">Papers</p>
          <PaperList papers={l.papers} />
        </div>
      )}
      {extra}
      <label className="mt-[18px] block">
        <span className="text-[14px] font-medium text-ink">
          Team note <span className="font-normal text-muted">(only the Zamulk team sees it)</span>
        </span>
        <textarea defaultValue={marks[note] ?? ""} onBlur={(e) => mark(note, e.target.value.trim())} rows={2} placeholder="Anything the next person should know" className={`${field} mt-[6px] block resize-none py-[11px] leading-relaxed`} />
      </label>
    </Sheet>
  );
}
