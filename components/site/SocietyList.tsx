"use client";

import Link from "next/link";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useId, useState } from "react";
import type { Row } from "@/lib/browse";

const FIRST = 14;
const homes = (n: number) => `${n} ${n === 1 ? "home" : "homes"}`;

/** Every society of one city. Bahria Town, DHA and the like open their phases in place. */
export function SocietyList({ rows, city }: { rows: Row[]; city: string }) {
  const [open, setOpen] = useState<string | null>(null);
  const [maker, setMaker] = useState("");
  const [all, setAll] = useState(false);
  const id = useId();
  const makers = [...new Map(rows.flatMap((r) => (r.maker ? [[r.maker.slug, r.maker.name] as const] : []))).entries()].sort((a, b) => a[1].localeCompare(b[1]));
  const list = maker ? rows.filter((r) => r.maker?.slug === maker) : rows;
  const shown = all || maker ? list : list.slice(0, FIRST);
  const chip = (on: boolean) => `h-[36px] shrink-0 rounded-full border px-[14px] text-[13.5px] whitespace-nowrap transition ${on ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-line text-ink hover:border-brand-400"}`;
  return (
    <div>
      {makers.length > 1 && (
        <div role="group" aria-label={`Who made the societies of ${city}`} className="swipe-row -mx-[18px] flex items-center gap-[8px] overflow-x-auto px-[18px] sm:mx-0 sm:flex-wrap sm:px-0">
          <span className="shrink-0 pr-[2px] text-[13.5px] text-muted">Made by</span>
          {[["", "Anyone"] as const, ...makers].map(([slug, name]) => (
            <button key={slug} type="button" aria-pressed={maker === slug} onClick={() => setMaker(slug)} className={chip(maker === slug)}>
              {name}
            </button>
          ))}
        </div>
      )}
      <ul className="mt-[16px] grid grid-cols-1 items-start gap-[10px] md:grid-cols-2">
        {shown.map((r) => {
          const on = open === r.name;
          const line = [r.word, homes(r.n)].filter(Boolean).join(" · ");
          return (
            <li key={r.name} className={`rounded-[14px] border transition ${on ? "border-brand-400 md:col-span-2" : "border-line hover:border-brand-400"}`}>
              {r.parts ? (
                <button type="button" aria-expanded={on} aria-controls={`${id}-${r.href}`} onClick={() => setOpen(on ? null : r.name)} className="flex w-full items-center gap-[12px] px-[16px] py-[13px] text-left">
                  <Name r={r} line={line} />
                  <ChevronDown className={`size-[18px] shrink-0 text-brand-600 transition-transform ${on ? "rotate-180" : ""}`} />
                </button>
              ) : (
                <Link href={r.href} className="flex items-center gap-[12px] px-[16px] py-[13px]">
                  <Name r={r} line={line} />
                  <ChevronRight className="size-[17px] shrink-0 text-ink/45" />
                </Link>
              )}
              {r.parts && on && (
                <div id={`${id}-${r.href}`} className="border-t border-line px-[16px] py-[14px]">
                  <ul className="flex flex-wrap gap-[8px]">
                    {r.parts.map((p) => (
                      <li key={p.name}>
                        <Link href={p.href} className="flex h-[38px] items-center gap-[7px] rounded-full bg-page px-[15px] text-[13.5px] font-medium text-ink transition hover:bg-brand-50 hover:text-brand-700">
                          {p.name} <span className="font-normal text-muted tabular-nums">{p.n}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-[12px] flex flex-wrap gap-x-[18px] gap-y-[6px] text-[13.5px] font-medium">
                    <Link href={r.href} className="text-brand-600 hover:underline">
                      See all {homes(r.n)}
                    </Link>
                    {r.maker && (
                      <Link href={`/developers/${r.maker.slug}`} className="text-brand-600 hover:underline">
                        About {r.maker.name}
                      </Link>
                    )}
                  </p>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {shown.length < list.length && (
        <button type="button" onClick={() => setAll(true)} className="mt-[14px] h-[42px] rounded-[10px] border border-line px-[18px] text-[14px] font-medium text-ink transition hover:border-brand-400">
          Show all {list.length} societies
        </button>
      )}
    </div>
  );
}

function Name({ r, line }: { r: Row; line: string }) {
  return (
    <span className="min-w-0 flex-1">
      <span className="block truncate text-[15px] font-semibold text-ink">{r.name}</span>
      <span className="block truncate text-[13px] text-muted">
        {line}
        {r.maker && r.maker.name !== r.name && ` · Made by ${r.maker.name}`}
      </span>
    </span>
  );
}
