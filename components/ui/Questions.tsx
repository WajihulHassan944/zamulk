"use client";

import { X } from "lucide-react";
import { Chips, Labelled, Problem, field } from "../auth/kit";
import { TownSelect } from "./TownSelect";
import type { Ask, Values } from "@/lib/profile";
import { areasIn } from "@/lib/search";
import { townName } from "@/lib/towns";

const SMALL = "h-[44px] w-full rounded-[11px] border border-[#d6e0ec] bg-white px-[13px] text-[16px] font-normal text-ink outline-none transition placeholder:text-muted focus:border-brand-400 focus:ring-4 focus:ring-brand-400/15 aria-invalid:border-[#d92d20] sm:text-[14.5px]";
const KEYS: Partial<Record<Ask["kind"], "numeric" | "tel" | "email" | "url">> = { year: "numeric", count: "numeric", tax: "numeric", phone: "tel", email: "email", web: "url" };
/** Only what can be typed there: figures for a year or a count, and not too long. */
const typed = (a: Ask, x: string) => (a.kind === "year" ? x.replace(/\D/g, "").slice(0, 4) : a.kind === "count" ? x.replace(/\D/g, "").slice(0, 6) : x.slice(0, a.kind === "long" ? 300 : 90));
const flip = (all: string[], one: string) => {
  if (all.includes(one)) return all.filter((x) => x !== one);
  // "Not yet" and the real answers do not go together
  const no = (x: string) => x === "Not yet" || x === "None yet";
  return [...all.filter((x) => no(x) === no(one)), one];
};

/** The questions of `lib/profile.ts`, drawn by their kind. `bad` holds what is wrong, by key. */
export function Questions({ asks, v, onChange, bad = {}, city = "", small }: { asks: Ask[]; v: Values; onChange: (next: Values) => void; bad?: Record<string, string>; /** whose areas can be chosen */ city?: string; /** two to a row, for the dashboards */ small?: boolean }) {
  const line = small ? SMALL : field;
  const button = `${line} flex items-center gap-[9px] text-left`;
  return (
    <div className={small ? "grid gap-[18px] sm:grid-cols-2" : "space-y-[20px]"}>
      {asks
        .filter((a) => !a.when || a.when(v))
        .map((a) => {
          const x = v[a.key];
          const one = typeof x === "string" ? x : "";
          const all = Array.isArray(x) ? x : [];
          const set = (next: string | string[]) => onChange({ [a.key]: next });
          const wide = small && ["many", "one", "areas", "towns", "long"].includes(a.kind) ? "sm:col-span-2" : "";
          if (["text", "phone", "email", "web", "year", "count", "tax", "long"].includes(a.kind))
            return (
              <div key={a.key} className={wide}>
                <Labelled label={a.label} optional={!a.need && !small} error={bad[a.key]}>
                  {a.kind === "long" ? (
                    <textarea value={one} onChange={(e) => set(typed(a, e.target.value))} placeholder={a.hint} rows={2} className={`${line} !h-auto resize-none py-[12px] leading-relaxed`} />
                  ) : (
                    <input value={one} onChange={(e) => set(typed(a, e.target.value))} inputMode={KEYS[a.kind]} type={a.kind === "email" ? "email" : a.kind === "phone" ? "tel" : "text"} placeholder={a.hint} aria-invalid={!!bad[a.key] || undefined} className={line} />
                  )}
                </Labelled>
              </div>
            );
          const areas = a.kind === "areas" ? [...new Set([...areasIn(city).map((s) => s.label).slice(0, 12), ...all])] : [];
          if (a.kind === "areas" && !areas.length) return null;
          return (
            <div key={a.key} className={wide} data-bad={bad[a.key] ? true : undefined}>
              <div className="mb-[8px] text-[13.5px] font-medium text-ink">{a.label}</div>
              {a.kind === "town" && <TownSelect label={a.label} buttonClass={button} first="Any city" value={one} onChange={set} />}
              {a.kind === "towns" && (
                <>
                  {all.length > 0 && (
                    <div className="mb-[8px] flex flex-wrap gap-[7px]">
                      {all.map((t) => (
                        <button key={t} type="button" onClick={() => set(all.filter((y) => y !== t))} aria-label={`Remove ${t}`} className="flex h-[36px] items-center gap-[7px] rounded-full border border-brand-600 bg-brand-50 pr-[11px] pl-[14px] text-[13.5px] font-medium text-brand-700">
                          {t} <X className="size-[14px]" />
                        </button>
                      ))}
                    </div>
                  )}
                  <TownSelect label={a.label} buttonClass={button} first="Add a city" value="" onChange={(slug) => slug && townName(slug) && set([...new Set([...all, townName(slug)!])])} />
                </>
              )}
              {(a.kind === "many" || a.kind === "areas") && <Chips small={small} label={a.label} options={a.options ?? areas} value={all} onChange={(o) => set(flip(all, o))} />}
              {a.kind === "one" && <Chips small={small} label={a.label} options={a.options ?? []} value={one ? [one] : []} onChange={(o) => set(o === one ? "" : o)} />}
              {bad[a.key] && <Problem>{bad[a.key]}</Problem>}
            </div>
          );
        })}
    </div>
  );
}

/** The problems that are left once these answers changed. */
export const without = (bad: Record<string, string>, next: object) => Object.fromEntries(Object.entries(bad).filter(([k]) => !(k in next)));
/** After a failed try: brings the first problem into view. */
export const showFirst = (form: HTMLElement | null) => requestAnimationFrame(() => form?.querySelector("[aria-invalid], [data-bad]")?.scrollIntoView({ block: "center", behavior: "smooth" }));
