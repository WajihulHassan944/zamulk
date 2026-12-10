"use client";

import { ChevronDown, Search } from "lucide-react";
import { useMemo, useState } from "react";

type Faq = { cat: string; q: string; a: string };

/** Searchable, filterable accordion. Only one answer open at a time keeps it calm. */
export function FaqList({ items, searchable = true }: { items: Faq[]; searchable?: boolean }) {
  const cats = useMemo(() => ["All", ...Array.from(new Set(items.map((f) => f.cat)))], [items]);
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(items[0]?.q ?? null);
  const shown = items.filter((f) => (cat === "All" || f.cat === cat) && (!q || (f.q + f.a).toLowerCase().includes(q.toLowerCase())));

  return (
    <div>
      {searchable && (
        <div className="flex flex-col gap-[12px] lg:flex-row lg:items-center">
          <label className="auth-input flex h-[48px] items-center gap-[10px] px-[14px] lg:w-[360px]">
            <Search className="size-[17px] text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search questions" className="min-w-0 flex-1 bg-transparent text-[14.5px] outline-none" />
          </label>
          <div className="swipe-row flex gap-[8px] overflow-x-auto lg:ml-auto">
            {cats.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                aria-pressed={cat === c}
                className={`h-[36px] shrink-0 rounded-full border px-[14px] text-[13px] font-semibold transition ${cat === c ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-white text-ink hover:border-brand-300"}`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="mt-[18px] divide-y divide-line overflow-hidden rounded-[18px] border border-line bg-white">
        {shown.map((f) => {
          const on = open === f.q;
          return (
            <div key={f.q}>
              <button onClick={() => setOpen(on ? null : f.q)} aria-expanded={on} className="flex w-full items-center gap-[12px] px-[18px] py-[16px] text-left transition hover:bg-[#f8fbff]">
                <span className="hidden shrink-0 rounded-full bg-brand-50 px-[9px] py-[3px] text-[11px] font-bold text-brand-700 sm:inline">{f.cat}</span>
                <span className="min-w-0 flex-1 text-[15px] font-semibold text-ink">{f.q}</span>
                <ChevronDown className={`size-[18px] shrink-0 text-muted transition-transform duration-300 ${on ? "rotate-180 text-brand-600" : ""}`} />
              </button>
              <div className={`collapse-row ${on ? "is-open" : ""}`}>
                <div className="min-h-0">
                  <p className="px-[18px] pb-[18px] text-[14px] leading-relaxed text-[#3d4b60] sm:pl-[calc(18px+0px)]">{f.a}</p>
                </div>
              </div>
            </div>
          );
        })}
        {shown.length === 0 && <p className="px-[18px] py-[30px] text-center text-[14px] text-muted">No questions match. Try another word, or message us on WhatsApp.</p>}
      </div>
    </div>
  );
}
