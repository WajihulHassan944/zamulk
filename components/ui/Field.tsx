"use client";

import { useId, type ComponentProps, type ReactNode } from "react";

/** One labelled box, the same in every form. */
export const FIELD = "h-[46px] w-full rounded-[10px] border border-line bg-white px-[13px] text-[14.5px] text-ink outline-none transition placeholder:text-muted/80 focus:border-brand-500 aria-invalid:border-[#d92d20]";

export function Field({ label, error, hint, className = "", ...rest }: { label: string; error?: string; hint?: string } & ComponentProps<"input">) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-[6px] block text-[13.5px] font-medium text-ink">
        {label}
      </label>
      <input id={id} aria-invalid={!!error} aria-describedby={error || hint ? `${id}-note` : undefined} className={FIELD} {...rest} />
      {(error || hint) && (
        <p id={`${id}-note`} className={`mt-[5px] text-[12.5px] ${error ? "text-[#b42318]" : "text-muted"}`}>
          {error || hint}
        </p>
      )}
    </div>
  );
}

/** A box whose label is not tied to an input of its own: chips, a dropdown. */
export function Labelled({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={className} role="group" aria-label={label}>
      <div className="mb-[6px] text-[13.5px] font-medium text-ink">{label}</div>
      {children}
    </div>
  );
}

export function Choice<T extends string>({ options, value, onChange }: { options: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-[8px]">
      {options.map((o) => (
        <button key={o} type="button" aria-pressed={value === o} onClick={() => onChange(o)} className={`h-[40px] rounded-[10px] border px-[14px] text-[14px] transition ${value === o ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-line text-ink hover:border-brand-400"}`}>
          {o}
        </button>
      ))}
    </div>
  );
}
