"use client";

import Image from "next/image";
import { LoaderCircle, Maximize2, Play } from "lucide-react";
import { useRef, useState } from "react";
import { TOURS, TOUR_KINDS, tourPoster, tourUrl, type TourKind } from "@/lib/tours";

/** The tours themselves. Nothing heavy loads until someone presses play. */
export function Tours() {
  const [id, setId] = useState("fsd-home");
  const [on, setOn] = useState(false);
  const [kind, setKind] = useState<TourKind | "All">("All");
  // The tour whose first view has arrived. Its page loads first and the pictures a few seconds later.
  const [ready, setReady] = useState("");
  const stage = useRef<HTMLDivElement>(null);
  const t = TOURS.find((x) => x.id === id)!;
  const list = TOURS.filter((x) => kind === "All" || x.kind === kind);
  return (
    <div className="grid grid-cols-1 gap-[16px] lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-[22px]">
      <div>
      <div ref={stage} className="relative aspect-[4/5] scroll-mt-[100px] overflow-hidden rounded-[18px] bg-navy-900 sm:aspect-[16/9] lg:aspect-auto lg:h-[560px]">
        {on ? (
          <>
            <iframe key={t.id} src={tourUrl(t.id)} title={`360° tour of ${t.name}`} onLoad={() => window.setTimeout(() => setReady(t.id), 6000)} allow="fullscreen; gyroscope; accelerometer; xr-spatial-tracking" allowFullScreen className="absolute inset-0 size-full border-0" />
            <div aria-hidden={ready === t.id} className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${ready === t.id ? "opacity-0" : ""}`}>
              <Image src={tourPoster(t.id)} alt="" fill sizes="(min-width: 1024px) 980px, 100vw" className="object-cover" />
              <span className="absolute inset-0 bg-[rgb(6_20_45/0.45)]" />
              <span role="status" className="absolute inset-0 flex items-center justify-center gap-[11px] text-[15px] font-medium text-white">
                <LoaderCircle className="size-[22px] animate-spin" /> {ready !== t.id && "Opening the tour"}
              </span>
            </div>
          </>
        ) : (
          <button type="button" onClick={() => setOn(true)} className="group absolute inset-0 text-left text-white">
            <Image src={tourPoster(t.id)} alt="" fill priority sizes="(min-width: 1024px) 980px, 100vw" className="object-cover" />
            <span className="absolute inset-0 bg-[linear-gradient(180deg,rgb(6_20_45/0.08)_40%,rgb(6_20_45/0.72))]" />
            <span className="absolute top-1/2 left-1/2 grid size-[72px] -translate-1/2 place-items-center rounded-full bg-white text-brand-600 shadow-float transition group-hover:scale-105">
              <Play className="ml-[4px] size-[28px] fill-current" />
            </span>
            <span className="absolute inset-x-0 bottom-0 p-[18px] sm:p-[26px]">
              <span className="block text-[20px] font-semibold sm:text-[24px]">{t.name}</span>
              <span className="block text-[14px] text-white/85">
                {t.place} · {t.views.toLocaleString("en-US")} spots to stand on
              </span>
            </span>
          </button>
        )}
      </div>
      {on && (
        <div className="mt-[10px] flex items-center justify-between gap-[14px] text-[13px] text-muted">
          <p>Drag to look around. Tap an arrow to walk to the next spot.</p>
          <button type="button" onClick={() => stage.current?.requestFullscreen?.()} className="hidden shrink-0 items-center gap-[7px] text-[13.5px] font-medium text-brand-600 hover:underline sm:flex">
            <Maximize2 className="size-[15px]" /> Full screen
          </button>
        </div>
      )}
      </div>

      <div className="flex min-w-0 flex-col lg:h-[560px]">
      <div role="group" aria-label="Kind of tour" className="swipe-row -mx-[18px] flex shrink-0 gap-[7px] overflow-x-auto px-[18px] sm:mx-0 sm:px-0">
        {(["All", ...TOUR_KINDS] as const).map((k) => (
          <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={`h-[34px] shrink-0 rounded-full border px-[13px] text-[13px] whitespace-nowrap transition ${kind === k ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-line text-ink hover:border-brand-400"}`}>
            {k}
          </button>
        ))}
      </div>
      <ul className="mt-[12px] grid min-h-0 grid-cols-1 content-start gap-[8px] sm:grid-cols-2 lg:flex-1 lg:grid-cols-1 lg:overflow-y-auto lg:pr-[4px]">
        {list.map((x) => (
          <li key={x.id}>
            <button
              type="button"
              aria-pressed={x.id === id}
              onClick={() => {
                setId(x.id);
                setOn(true);
                if (window.innerWidth < 1024) stage.current?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className={`flex w-full items-center gap-[12px] rounded-[13px] border p-[7px] text-left transition ${x.id === id ? "border-brand-600 bg-[#f7fbff]" : "border-line hover:border-brand-400"}`}
            >
              <span className="relative h-[58px] w-[96px] shrink-0 overflow-hidden rounded-[8px] bg-page">
                <Image src={tourPoster(x.id)} alt="" fill sizes="96px" className="object-cover" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[14.5px] font-semibold text-ink">{x.name}</span>
                <span className="block truncate text-[13px] text-muted">{x.place}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      </div>
    </div>
  );
}
