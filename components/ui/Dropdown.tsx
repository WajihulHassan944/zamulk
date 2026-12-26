"use client";

import { ChevronDown, Check } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";

/** Small select-style popover used across filter bars. */
export function Dropdown<T extends string>({
  value,
  options,
  onChange,
  icon,
  className = "",
  align = "left",
  prefix,
  buttonClass,
  label,
}: {
  value: T;
  options: readonly { value: T; label: string; hint?: string }[];
  onChange: (v: T) => void;
  icon?: ReactNode;
  className?: string;
  align?: "left" | "right";
  prefix?: string;
  buttonClass?: string;
  /** Spoken name, for bars that show no visible label */
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const current = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  /** Up and down move through the list, opening it first if needed. */
  const onArrow = (e: ReactKeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    if (!open) return setOpen(true);
    const rows = [...(ref.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])];
    const from = rows.includes(document.activeElement as HTMLElement) ? rows.indexOf(document.activeElement as HTMLElement) : options.findIndex((o) => o.value === value);
    rows[Math.min(rows.length - 1, Math.max(0, from + (e.key === "ArrowDown" ? 1 : -1)))]?.focus();
  };

  return (
    <div ref={ref} onKeyDown={onArrow} className={`relative ${className}`}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        aria-label={label ? `${label}: ${current?.label ?? ""}` : undefined}
        onClick={() => setOpen((o) => !o)}
        className={
          buttonClass ??
          `field-btn flex h-[42px] w-full items-center gap-[9px] rounded-[10px] border bg-white px-[12px] text-left text-[13.5px] text-ink transition ${open ? "border-brand-400 ring-4 ring-brand-400/15" : "border-[#d9e1ec] hover:border-brand-400"}`
        }
      >
        {icon && <span className="shrink-0 text-ink/70">{icon}</span>}
        <span className="min-w-0 flex-1 truncate">
          {prefix && <span className="text-muted">{prefix} </span>}
          {current?.label}
        </span>
        <ChevronDown className={`size-[16px] shrink-0 text-ink/70 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ul
          id={id}
          role="listbox"
          className={`pop-in absolute top-[calc(100%+6px)] z-40 max-h-[min(300px,50vh)] min-w-full overflow-y-auto overscroll-contain rounded-[12px] border border-line bg-white p-[5px] shadow-float ${align === "right" ? "right-0" : "left-0"}`}
        >
          {options.map((o) => (
            <li key={o.value}>
              <button
                type="button"
                role="option"
                aria-selected={o.value === value}
                onClick={() => {
                  onChange(o.value);
                  setOpen(false);
                  ref.current?.querySelector("button")?.focus();
                }}
                className={`flex w-full items-center gap-[10px] rounded-[8px] px-[11px] py-[8px] text-left text-[13.5px] whitespace-nowrap transition-colors ${o.value === value ? "bg-brand-50 font-semibold text-brand-700" : "text-ink hover:bg-page"}`}
              >
                <span className="flex-1">
                  {o.label}
                  {o.hint && <span className="ml-2 text-[12px] font-normal text-muted">{o.hint}</span>}
                </span>
                {o.value === value && <Check className="size-[15px]" strokeWidth={2.6} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
