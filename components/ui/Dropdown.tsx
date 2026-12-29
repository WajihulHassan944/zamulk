"use client";

import { ChevronDown, Check, Search } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";

const bare = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

type Option<T> = { value: T; label: string; hint?: string; /** other names people type: "pindi rwp" */ also?: string };
/** How well a choice fits what was typed: its name starts with it, then contains it, then another name does. */
function fit(o: Option<string>, typed: string) {
  const name = bare(o.label);
  const other = bare(o.also ?? "");
  if (name.startsWith(typed) || other.split(" ").includes(typed)) return 0;
  if (name.includes(typed)) return 1;
  return other.includes(typed) ? 2 : 9;
}

/** Small select-style popover used across filter bars. Long lists take `find`, a box to type in. */
export function Dropdown<T extends string>({
  value,
  options,
  onChange,
  icon,
  className = "",
  align = "left",
  prefix,
  buttonClass,
  menuClass = "",
  label,
  find,
}: {
  value: T;
  options: readonly Option<T>[];
  onChange: (v: T) => void;
  icon?: ReactNode;
  className?: string;
  align?: "left" | "right";
  prefix?: string;
  buttonClass?: string;
  /** Width or place of the open list */
  menuClass?: string;
  /** Spoken name, for bars that show no visible label */
  label?: string;
  /** What to type for in a long list: "Type a city" */
  find?: string;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const current = options.find((o) => o.value === value);
  const typed = bare(text);
  const shown =
    find && typed
      ? options
          .map((o) => ({ o, n: fit(o, typed) }))
          .filter((x) => x.n < 9)
          .sort((a, b) => a.n - b.n)
          .map((x) => x.o)
      : options;
  const choose = (v: T) => {
    onChange(v);
    setOpen(false);
    setText("");
    ref.current?.querySelector("button")?.focus();
  };

  useEffect(() => {
    if (!open) return;
    // At the bottom of a panel the list would open out of sight
    if (ref.current?.closest('[role="dialog"]')) ref.current.lastElementChild?.scrollIntoView({ block: "nearest" });
    const onDown = (e: PointerEvent) => {
      if (ref.current?.contains(e.target as Node)) return;
      setOpen(false);
      setText("");
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  /** Up and down move through the list, opening it first if needed. Escape closes the list, not the panel it sits in. */
  const onArrow = (e: ReactKeyboardEvent) => {
    if (e.key === "Escape" && open) {
      e.stopPropagation();
      setOpen(false);
      setText("");
      ref.current?.querySelector("button")?.focus();
    }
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
        <div className={`pop-in absolute top-[calc(100%+6px)] z-40 min-w-full overflow-hidden rounded-[12px] border border-line bg-white shadow-float ${align === "right" ? "right-0" : "left-0"} ${menuClass}`}>
          {find && (
            <label className="flex items-center gap-[8px] border-b border-line px-[13px]">
              <Search aria-hidden className="size-[15px] shrink-0 text-ink/60" />
              <input
                autoFocus
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key !== "Enter") return;
                  e.preventDefault();
                  if (shown[0]) choose(shown[0].value);
                }}
                aria-label={find}
                placeholder={find}
                autoComplete="off"
                className="h-[42px] w-full min-w-0 bg-transparent text-[16px] text-ink outline-none placeholder:text-muted sm:text-[13.5px]"
              />
            </label>
          )}
          <ul id={id} role="listbox" className="max-h-[min(300px,50vh)] overflow-y-auto overscroll-contain p-[5px]">
            {shown.map((o) => (
              <li key={o.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={o.value === value}
                  onClick={() => choose(o.value)}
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
            {!shown.length && <li className="px-[11px] py-[10px] text-[13.5px] text-muted">Nothing by that name.</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
