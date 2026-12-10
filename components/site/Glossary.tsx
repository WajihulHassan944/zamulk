"use client";

import { Search } from "lucide-react";
import { useState } from "react";

export function Glossary({ items }: { items: { term: string; def: string }[] }) {
  const [q, setQ] = useState("");
  const sorted = [...items].sort((a, b) => a.term.localeCompare(b.term));
  const shown = sorted.filter((g) => !q || (g.term + g.def).toLowerCase().includes(q.toLowerCase()));
  const letters = Array.from(new Set(sorted.map((g) => g.term[0].toUpperCase())));
  const groups = letters.map((L) => [L, shown.filter((g) => g.term[0].toUpperCase() === L)] as const).filter(([, g]) => g.length);

  return (
    <div>
      <div className="flex flex-col gap-[12px] lg:flex-row lg:items-center">
        <label className="auth-input flex h-[48px] items-center gap-[10px] px-[14px] lg:w-[360px]">
          <Search className="size-[17px] text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a term, e.g. NOC" className="min-w-0 flex-1 bg-transparent text-[14.5px] outline-none" />
        </label>
        <div className="flex flex-wrap gap-[4px] lg:ml-auto">
          {letters.map((L) => (
            <a key={L} href={`#g-${L}`} className="grid size-[32px] place-items-center rounded-[8px] border border-line bg-white text-[13px] font-bold text-ink transition hover:border-brand-300 hover:text-brand-600">
              {L}
            </a>
          ))}
        </div>
      </div>
      <div className="mt-[22px] space-y-[24px]">
        {groups.map(([L, g]) => (
          <section key={L} id={`g-${L}`} className="scroll-mt-[110px]">
            <div className="font-display text-[26px] font-extrabold text-brand-600">{L}</div>
            <dl className="mt-[8px] grid grid-cols-1 gap-[10px] md:grid-cols-2">
              {g.map((x) => (
                <div key={x.term} className="card p-[16px]">
                  <dt className="text-[15.5px] font-bold text-ink">{x.term}</dt>
                  <dd className="mt-[4px] text-[14px] leading-relaxed text-[#3d4b60]">{x.def}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
        {groups.length === 0 && <p className="rounded-[14px] bg-page p-[18px] text-[14px] text-muted">No terms match “{q}”.</p>}
      </div>
    </div>
  );
}
