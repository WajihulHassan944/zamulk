/** A row of pills where one is chosen, each with how many it holds. */
export function Tabs<T extends string>({ label, value, options, onChange, className = "" }: { label: string; value: T; options: readonly { value: T; label: string; n?: number }[]; onChange: (v: T) => void; className?: string }) {
  return (
    <div role="group" aria-label={label} className={`flex flex-wrap gap-[8px] ${className}`}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)} className={`h-[38px] rounded-full border px-[15px] text-[13.5px] whitespace-nowrap transition ${value === o.value ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-line text-ink hover:border-brand-400"}`}>
          {o.label}
          {o.n !== undefined && <span className={`ml-[6px] tabular-nums ${value === o.value ? "" : "text-muted"}`}>{o.n}</span>}
        </button>
      ))}
    </div>
  );
}
