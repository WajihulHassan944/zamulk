import type { ReactNode } from "react";

/** Labels and values, two to a row where there is room. A long value takes the whole row. */
export function Facts({ rows, className = "" }: { rows: [string, ReactNode][]; className?: string }) {
  return (
    <dl className={`grid gap-x-[26px] text-[14px] sm:grid-cols-2 ${className}`}>
      {rows.map(([k, v]) => {
        const long = typeof v === "string" && v.length > 32;
        return (
          <div key={k} className={`flex justify-between gap-[14px] border-b border-line/70 py-[9px] ${long ? "flex-col gap-y-[2px] sm:col-span-2" : ""}`}>
            <dt className="shrink-0 text-muted">{k}</dt>
            <dd className={`min-w-0 break-words text-ink ${long ? "leading-relaxed" : "text-right font-medium"}`}>{v}</dd>
          </div>
        );
      })}
    </dl>
  );
}
