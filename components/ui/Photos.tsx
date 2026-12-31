"use client";

/** One way to look at photos everywhere: a cover with three more beside it, "View all", and a full screen viewer you can enlarge. */
import Image from "next/image";
import { ChevronLeft, ChevronRight, Images, LayoutGrid, Maximize2, X, ZoomIn, ZoomOut } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

const never = () => () => {};
const raw = (src: string) => src.startsWith("data:");
const tool = "grid size-[42px] shrink-0 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20 aria-pressed:bg-white aria-pressed:text-navy-900";

/** The full screen viewer. Arrow keys and swipes move, a tap on the photo enlarges it, the grid shows them all at once. */
export function PhotoViewer({ photos, title, start = 0, grid = false, onClose }: { photos: string[]; title: string; start?: number; /** open on all of them */ grid?: boolean; onClose: () => void }) {
  const [i, setI] = useState(start);
  const [all, setAll] = useState(grid);
  const [big, setBig] = useState(false);
  const from = useRef<number | null>(null);
  const shell = useRef<HTMLDivElement>(null);
  const pane = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  const there = useSyncExternalStore(never, () => true, () => false);
  const n = photos.length;
  const go = useCallback((d: number) => (setBig(false), setI((x) => (x + d + n) % n)), [n]);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    const was = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    shell.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        close.current();
      }
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key !== "Tab") return;
      const f = [...(shell.current?.querySelectorAll<HTMLElement>("button") ?? [])];
      const [first, last] = [f[0], f[f.length - 1]];
      if (e.shiftKey ? document.activeElement === first || document.activeElement === shell.current : document.activeElement === last) {
        e.preventDefault();
        (e.shiftKey ? last : first)?.focus();
      }
    };
    // Before any sheet underneath, so Escape closes only this
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = was;
      back?.focus?.();
    };
  }, [go, there]);
  // Enlarged: start in the middle of the photo
  useEffect(() => {
    const p = pane.current;
    if (big && p) p.scrollTo({ left: (p.scrollWidth - p.clientWidth) / 2, top: (p.scrollHeight - p.clientHeight) / 2 });
  }, [big]);

  if (!there) return null;
  return createPortal(
    <div ref={shell} tabIndex={-1} role="dialog" aria-modal="true" aria-label={`Photos of ${title}`} onClick={(e) => e.stopPropagation()} className="lightbox fixed inset-0 z-[110] flex flex-col bg-[#070f1d]/96 text-left outline-none backdrop-blur-sm">
      <div className="flex h-[64px] shrink-0 items-center gap-[8px] px-[14px] text-white lg:px-[26px]">
        <span className="text-[14px] font-semibold whitespace-nowrap tabular-nums">{all ? `${n} photos` : `${i + 1} / ${n}`}</span>
        <span className="ml-[6px] min-w-0 flex-1 truncate text-[14px] text-white/70">{title}</span>
        <button type="button" onClick={() => (setAll(!all), setBig(false))} aria-pressed={all} aria-label="View all photos" title="View all" className={tool}>
          <LayoutGrid className="size-[18px]" />
        </button>
        {!all && (
          <button type="button" onClick={() => setBig(!big)} aria-pressed={big} aria-label={big ? "Fit to screen" : "Enlarge"} title={big ? "Fit to screen" : "Enlarge"} className={tool}>
            {big ? <ZoomOut className="size-[18px]" /> : <ZoomIn className="size-[18px]" />}
          </button>
        )}
        <button type="button" onClick={onClose} aria-label="Close photos" title="Close" className={tool}>
          <X className="size-[20px]" />
        </button>
      </div>
      {all ? (
        <div className="min-h-0 flex-1 overflow-y-auto px-[14px] pb-[24px] lg:px-[26px]">
          <div className="mx-auto grid max-w-[1240px] grid-cols-2 gap-[8px] sm:grid-cols-3 lg:gap-[12px]">
            {photos.map((src, k) => (
              <button key={k} type="button" onClick={() => (setI(k), setAll(false))} aria-label={`Open photo ${k + 1}`} className="img-zoom relative aspect-[4/3] overflow-hidden rounded-[12px] bg-white/5">
                <Image src={src} alt="" fill sizes="(min-width: 640px) 400px, 50vw" unoptimized={raw(src)} className="object-cover" />
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="relative min-h-0 flex-1">
            <div
              ref={pane}
              className={`absolute inset-0 ${big ? "cursor-zoom-out overflow-auto" : "cursor-zoom-in overflow-hidden"}`}
              onClick={() => setBig(!big)}
              onTouchStart={(e) => (from.current = big ? null : e.touches[0].clientX)}
              onTouchEnd={(e) => {
                const d = from.current === null ? 0 : e.changedTouches[0].clientX - from.current;
                if (Math.abs(d) > 45) go(d < 0 ? 1 : -1);
              }}
            >
              <div className={`relative ${big ? "h-[220%] w-[220%]" : "size-full"}`}>
                <Image key={i} src={photos[i]} alt={`Photo ${i + 1} of ${title}`} fill sizes={big ? "220vw" : "100vw"} unoptimized={raw(photos[i])} className="lightbox-img object-contain" />
              </div>
            </div>
            {n > 1 && !big && (
              <>
                <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="lightbox-nav left-[10px] lg:left-[24px]">
                  <ChevronLeft className="size-[24px]" />
                </button>
                <button type="button" onClick={() => go(1)} aria-label="Next photo" className="lightbox-nav right-[10px] lg:right-[24px]">
                  <ChevronRight className="size-[24px]" />
                </button>
              </>
            )}
          </div>
          {n > 1 && (
            <div className="swipe-row flex shrink-0 gap-[8px] overflow-x-auto px-[16px] py-[14px] sm:justify-center lg:gap-[10px] lg:py-[18px]">
              {photos.map((src, k) => (
                <button key={k} type="button" onClick={() => (setBig(false), setI(k))} aria-label={`Photo ${k + 1}`} aria-current={k === i} className={`relative h-[48px] w-[72px] shrink-0 overflow-hidden rounded-[8px] transition lg:h-[56px] lg:w-[84px] ${k === i ? "opacity-100 ring-2 ring-white" : "opacity-50 hover:opacity-80"}`}>
                  <Image src={src} alt="" fill sizes="84px" unoptimized={raw(src)} className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>,
    document.body,
  );
}

/** The cover, three more under it, and a way to see every one. */
export function PhotoSet({ photos, title, ratio = "aspect-[16/9]", className = "" }: { photos: string[]; title: string; ratio?: string; className?: string }) {
  const [open, setOpen] = useState<{ at: number; grid?: boolean } | null>(null);
  if (!photos.length) return null;
  const side = photos.slice(1, 4);
  return (
    <div className={className}>
      <button type="button" onClick={() => setOpen({ at: 0 })} aria-label={`Enlarge the photo of ${title}`} className={`img-zoom group relative block w-full overflow-hidden rounded-[14px] bg-page ${ratio}`}>
        <Image src={photos[0]} alt={title} fill sizes="(min-width: 768px) 640px, 100vw" unoptimized={raw(photos[0])} className="object-cover" />
        <span className="absolute right-[10px] bottom-[10px] flex h-[32px] items-center gap-[6px] rounded-full bg-white/94 px-[11px] text-[12.5px] font-medium text-ink shadow-soft transition group-hover:text-brand-700">
          <Maximize2 className="size-[14px]" strokeWidth={2} /> Enlarge
        </span>
      </button>
      {side.length > 0 && (
        <div className="mt-[8px] grid grid-cols-3 gap-[8px]">
          {side.map((src, k) => {
            const last = k === side.length - 1;
            return (
              <button key={k} type="button" onClick={() => setOpen(last ? { at: k + 1, grid: true } : { at: k + 1 })} aria-label={last ? `View all ${photos.length} photos` : `Open photo ${k + 2}`} className="img-zoom relative aspect-[4/3] overflow-hidden rounded-[11px] bg-page">
                <Image src={src} alt="" fill sizes="220px" unoptimized={raw(src)} className="object-cover" />
                {last && (
                  <span className="absolute inset-0 grid place-content-center justify-items-center gap-[3px] bg-[#0b1f44]/55 text-[12.5px] font-semibold text-white">
                    <Images className="size-[18px]" /> View all {photos.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
      {open && <PhotoViewer photos={photos} title={title} start={open.at} grid={open.grid} onClose={() => setOpen(null)} />}
    </div>
  );
}
