"use client";

import { ChevronDown, CircleUser, Compass, MessageCircle, Megaphone, Scale, Search, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { WhatsAppIcon } from "../icons";
import { CONTACT } from "@/lib/site";

type Faq = { cat: string; q: string; a: string };
const CAT_ICON: Record<string, typeof Search> = { Searching: Compass, Agents: Users, Assessment: Scale, Listing: Megaphone, Account: CircleUser };

/** FAQ page body: category rail + search on the left, grouped accordion on the right. */
export function HelpCentre({ items }: { items: Faq[] }) {
  const cats = useMemo(() => Array.from(new Set(items.map((f) => f.cat))), [items]);
  const [cat, setCat] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(items[0]?.q ?? null);
  const match = (f: Faq) => (!cat || f.cat === cat) && (!q || (f.q + f.a).toLowerCase().includes(q.toLowerCase()));
  const groups = cats.map((c) => ({ c, list: items.filter((f) => f.cat === c && match(f)) })).filter((g) => g.list.length);

  return (
    <div className="grid grid-cols-1 gap-[22px] lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="lg:sticky lg:top-[110px] lg:self-start">
        <label className="flex h-[48px] items-center gap-[10px] rounded-[14px] bg-white px-[14px] ring-1 ring-line focus-within:ring-2 focus-within:ring-brand-400">
          <Search className="size-[17px] text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search questions" aria-label="Search questions" className="min-w-0 flex-1 bg-transparent text-[14px] outline-none" />
        </label>
        <nav aria-label="Topics" className="swipe-row mt-[12px] flex gap-[6px] overflow-x-auto lg:flex-col lg:overflow-visible">
          {[null, ...cats].map((c) => {
            const I = c ? (CAT_ICON[c] ?? Compass) : MessageCircle;
            const n = c ? items.filter((f) => f.cat === c).length : items.length;
            const on = cat === c;
            return (
              <button key={c ?? "all"} onClick={() => setCat(c)} aria-pressed={on} className={`flex h-[42px] shrink-0 items-center gap-[10px] rounded-[12px] px-[12px] text-left text-[13.5px] font-semibold transition ${on ? "bg-brand-600 text-white" : "bg-white text-ink ring-1 ring-line hover:ring-brand-300 lg:bg-transparent lg:ring-0 lg:hover:bg-white"}`}>
                <I className={`size-[16px] ${on ? "text-white" : "text-brand-600"}`} strokeWidth={1.8} />
                <span className="flex-1">{c ?? "All topics"}</span>
                <span className={`rounded-full px-[7px] text-[11.5px] ${on ? "bg-white/20" : "bg-page text-muted"}`}>{n}</span>
              </button>
            );
          })}
        </nav>
        <div className="mt-[14px] hidden rounded-[16px] bg-[linear-gradient(160deg,#0b1f44,#123a7a_55%,#1765c9)] p-[16px] text-white lg:block">
          <div className="text-[15px] font-bold">Can’t find an answer?</div>
          <p className="mt-[4px] text-[13px] text-white/75">A real person replies on WhatsApp, usually within minutes.</p>
          <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer" className="mt-[12px] flex h-[40px] items-center justify-center gap-[7px] rounded-[11px] bg-[#25d366] text-[13.5px] font-semibold text-white transition hover:brightness-105">
            <WhatsAppIcon className="size-[15px]" /> Ask on WhatsApp
          </a>
        </div>
      </aside>

      <div className="min-w-0">
        {groups.map(({ c, list }) => {
          const I = CAT_ICON[c] ?? Compass;
          return (
            <section key={c} className="mb-[22px]">
              <h2 className="font-display flex items-center gap-[10px] text-[17px] font-extrabold text-ink">
                <span className="grid size-[32px] place-items-center rounded-full bg-brand-50 text-brand-600">
                  <I className="size-[16px]" strokeWidth={1.8} />
                </span>
                {c}
              </h2>
              <div className="mt-[10px] divide-y divide-line overflow-hidden rounded-[18px] border border-line bg-white">
                {list.map((f) => {
                  const on = open === f.q;
                  return (
                    <div key={f.q}>
                      <button onClick={() => setOpen(on ? null : f.q)} aria-expanded={on} className="flex w-full items-center gap-[12px] px-[18px] py-[15px] text-left transition hover:bg-[#f8fbff]">
                        <span className={`min-w-0 flex-1 text-[15px] font-semibold ${on ? "text-brand-700" : "text-ink"}`}>{f.q}</span>
                        <ChevronDown className={`size-[18px] shrink-0 text-muted transition-transform duration-300 ${on ? "rotate-180 text-brand-600" : ""}`} />
                      </button>
                      <div className={`collapse-row ${on ? "is-open" : ""}`}>
                        <div className="min-h-0">
                          <p className="px-[18px] pb-[16px] text-[14px] leading-relaxed text-[#3d4b60]">{f.a}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
        {groups.length === 0 && (
          <p className="card px-[18px] py-[30px] text-center text-[14px] text-muted">
            No questions match “{q}”.{" "}
            <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer" className="font-semibold text-brand-600 hover:underline">
              Ask us on WhatsApp
            </a>
          </p>
        )}
      </div>
    </div>
  );
}
