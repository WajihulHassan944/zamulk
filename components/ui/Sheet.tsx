"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";

const never = () => () => {};
/** A panel over the page: slides up from the bottom on phones, sits in the middle on wider screens. */
export function Sheet({ title, onClose, footer, children }: { title: string; onClose: () => void; footer?: ReactNode; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  // False on the server and while its HTML is taken over: a sheet opened by an address like ?new=1 has nothing to attach to yet
  const there = useSyncExternalStore(never, () => true, () => false);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    const from = document.activeElement as HTMLElement | null;
    const was = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    box.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close.current();
      if (e.key !== "Tab") return;
      const all = [...(box.current?.querySelectorAll<HTMLElement>("button:not([disabled]), input, select, a[href]") ?? [])];
      const [first, last] = [all[0], all[all.length - 1]];
      const at = document.activeElement;
      const wrap = e.shiftKey ? at === first || at === box.current : at === last;
      if (!wrap) return;
      e.preventDefault();
      (e.shiftKey ? last : first)?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = was;
      from?.focus?.();
    };
  }, [there]);

  if (!there) return null;
  return createPortal(
    <div className="sheet-veil fixed inset-0 z-[95] flex items-end justify-center bg-[#0b1f44]/45 sm:items-center sm:p-[20px]" onClick={onClose}>
      <div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()} className="sheet flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-[20px] bg-white text-left shadow-float outline-none sm:max-h-[min(760px,88dvh)] sm:max-w-[560px] sm:rounded-[20px]">
        <div className="flex h-[58px] shrink-0 items-center justify-between border-b border-line pr-[12px] pl-[20px]">
          <h2 className="text-[17px] font-semibold text-ink">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-[38px] place-items-center rounded-full text-ink/70 transition hover:bg-page hover:text-ink">
            <X className="size-[19px]" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-[20px] py-[18px]">{children}</div>
        {footer && <div className="flex shrink-0 items-center gap-[12px] border-t border-line px-[20px] pt-[12px] pb-[max(12px,env(safe-area-inset-bottom))]">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
