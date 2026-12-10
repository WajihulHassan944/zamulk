"use client";

import Image from "next/image";
import { AlertCircle, Check, CheckCircle2, ChevronsLeftRight, FileText, Download } from "lucide-react";
import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { useTween } from "../ui/useTween";

type Pin = { x: number; y: number; label: string; tone?: "warn" | "ok" };
type Step = { id: string; title: string; time: string; photo: string; caption: string; pins: Pin[]; score: number; pos?: string };

export const REPORT_PHOTOS = {
  arrival: "/img/insp-arrival.jpg",
  exterior: "/img/listing-2.jpg",
  damp: "/img/insp-damp.jpg",
  meter: "/img/insp-meter.jpg",
  street: "/img/insp-street.jpg",
  before: "/img/insp-before.jpg",
};

const STEPS: Step[] = [
  { id: "arrive", title: "Arrived at property", time: "10:05 AM", photo: REPORT_PHOTOS.arrival, caption: "Gate locked, keys collected from the caretaker.", pins: [{ x: 46, y: 74, label: "Main gate secure", tone: "ok" }, { x: 80, y: 44, label: "House number plate", tone: "ok" }], score: 90 },
  { id: "exterior", title: "Exterior & surroundings", time: "10:15 AM", photo: REPORT_PHOTOS.exterior, caption: "Boundary wall, façade and lawn checked.", pins: [{ x: 30, y: 40, label: "Façade paint fading", tone: "warn" }, { x: 72, y: 74, label: "Lawn maintained", tone: "ok" }], score: 86 },
  { id: "rooms", title: "Rooms & condition", time: "10:40 AM", photo: REPORT_PHOTOS.damp, caption: "All 5 rooms opened, aired and photographed.", pins: [{ x: 55, y: 62, label: "Damp patch, rear wall", tone: "warn" }, { x: 8, y: 30, label: "Windows intact", tone: "ok" }], score: 82, pos: "50% 75%" },
  { id: "utilities", title: "Utilities & meters", time: "11:05 AM", photo: REPORT_PHOTOS.meter, caption: "Electricity, gas and water lines tested.", pins: [{ x: 30, y: 36, label: "Meter reading 4,567 kWh", tone: "ok" }, { x: 66, y: 62, label: "Gas meter sealed, no leak", tone: "ok" }], score: 84 },
  { id: "street", title: "Neighbours / encroachment check", time: "11:40 AM", photo: REPORT_PHOTOS.street, caption: "Plot boundaries matched against the society map.", pins: [{ x: 74, y: 62, label: "Boundary wall matches map", tone: "ok" }, { x: 30, y: 82, label: "Green belt clear", tone: "ok" }], score: 82 },
  { id: "sent", title: "Report sent to you", time: "12:30 PM", photo: REPORT_PHOTOS.exterior, caption: "Dated photos, a 3-min video and next steps sent on WhatsApp.", pins: [], score: 82 },
];

/** The overseas signature moment: a timeline of the visit driving an annotated photo, a before/after wipe and a live score. */
export function SampleReport() {
  const [idx, setIdx] = useState(2);
  const [wipe, setWipe] = useState(50);
  const step = STEPS[idx];
  const score = useTween(step.score, 700);
  const wipeRef = useRef<HTMLDivElement>(null);

  const drag = (e: PointerEvent<HTMLDivElement>) => {
    if (e.type === "pointermove" && e.buttons !== 1) return;
    const r = wipeRef.current!.getBoundingClientRect();
    setWipe(Math.min(96, Math.max(4, ((e.clientX - r.left) / r.width) * 100)));
  };

  return (
    <div className="mt-[16px] grid grid-cols-1 gap-[14px] md:grid-cols-[260px_minmax(0,1fr)] lg:mt-[18px] lg:gap-[16px] xl:grid-cols-[290px_minmax(0,1fr)_300px]">
      {/* Timeline */}
      <ol className="card relative px-[14px] py-[12px]">
        <span aria-hidden="true" className="absolute top-[34px] bottom-[34px] left-[29px] w-[2px] bg-[#e3eaf3]" />
        <span aria-hidden="true" className="absolute top-[34px] left-[29px] w-[2px] bg-verified transition-[height] duration-500" style={{ height: `calc(${(idx / (STEPS.length - 1)) * 100}% - ${(idx / (STEPS.length - 1)) * 68}px)` }} />
        {STEPS.map((s, i) => {
          const done = i < idx || (i === STEPS.length - 1 && idx === i);
          const on = i === idx;
          return (
            <li key={s.id}>
              <button onClick={() => setIdx(i)} aria-current={on ? "step" : undefined} className={`relative flex w-full items-center gap-[12px] rounded-[10px] px-[6px] py-[10px] text-left transition-colors ${on ? "bg-brand-50" : "hover:bg-page"}`}>
                <span className={`relative z-10 grid size-[22px] shrink-0 place-items-center rounded-full border-2 transition-colors ${done ? "border-verified bg-verified text-white" : on ? "border-brand-600 bg-white" : "border-[#c8d3e1] bg-white"}`}>
                  {done ? <Check className="size-[12px]" strokeWidth={3.5} /> : on && <span className="size-[8px] rounded-full bg-brand-600" />}
                </span>
                <span className={`flex-1 text-[13.5px] leading-snug ${on ? "font-bold text-brand-700" : "font-medium text-ink"}`}>{s.title}</span>
                <span className="text-[12px] text-muted tabular-nums">{s.time}</span>
              </button>
            </li>
          );
        })}
      </ol>

      {/* Photo with annotation pins */}
      <div className="card p-[10px]">
        <div className="relative h-[230px] overflow-hidden rounded-[12px] bg-page sm:h-[300px]">
          <div key={step.id} className="report-photo absolute inset-0">
            {step.id === "sent" ? (
              <ReportSummary />
            ) : (
              <>
                <Image src={step.photo} alt={step.caption} fill sizes="740px" className="object-cover" style={{ objectPosition: step.pos ?? "50% 50%" }} />
                <span className="absolute top-[10px] left-[10px] rounded-[7px] bg-black/55 px-[8px] py-[3px] text-[11.5px] font-medium text-white backdrop-blur">22 Nov 2026 · {step.time}</span>
                {step.pins.map((p, i) => (
                  <span key={p.label} className={`report-pin ${p.x > 60 ? "is-left" : ""} ${p.x >= 35 && p.x <= 65 ? "is-mid" : ""}`} style={{ left: `${p.x}%`, top: `${p.y}%`, animationDelay: `${250 + i * 180}ms` } as CSSProperties}>
                    <span className={`report-pin-dot ${p.tone === "warn" ? "is-warn" : ""}`} />
                    <span className="report-pin-label">
                      {p.tone === "warn" ? <AlertCircle className="size-[13px] text-[#d97706]" /> : <CheckCircle2 className="size-[13px] text-verified" />} {p.label}
                    </span>
                  </span>
                ))}
              </>
            )}
          </div>
        </div>
        <div className="mt-[10px] flex items-center gap-[8px]">
          {STEPS.slice(0, 5).map((s, i) => (
            <button key={s.id} onClick={() => setIdx(i)} aria-label={s.title} className={`relative h-[50px] flex-1 overflow-hidden rounded-[8px] ring-2 transition ${i === idx ? "ring-brand-600" : "ring-transparent opacity-75 hover:opacity-100"}`}>
              <Image src={s.photo} alt="" fill sizes="100px" className="object-cover" />
            </button>
          ))}
        </div>
        <p key={step.caption} className="tick-in mt-[8px] text-[12.5px] text-muted">{step.caption}</p>
      </div>

      {/* Before / after + score */}
      <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2 md:col-span-2 xl:col-span-1 xl:flex xl:flex-col xl:gap-[16px]">
        <div className="card p-[10px]">
          <div
            ref={wipeRef}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drag(e);
            }}
            onPointerMove={drag}
            className="relative h-[150px] cursor-ew-resize touch-none overflow-hidden rounded-[10px] select-none"
            role="slider"
            aria-label="Compare last visit and this visit"
            aria-valuenow={Math.round(wipe)}
            aria-valuemin={0}
            aria-valuemax={100}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") setWipe((w) => Math.max(4, w - 5));
              if (e.key === "ArrowRight") setWipe((w) => Math.min(96, w + 5));
            }}
          >
            <Image src={REPORT_PHOTOS.damp} alt="This visit" fill sizes="300px" className="object-cover object-[50%_75%]" draggable={false} />
            <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - wipe}% 0 0)` }}>
              <Image src={REPORT_PHOTOS.before} alt="Last visit" fill sizes="300px" className="object-cover object-[50%_75%]" draggable={false} />
            </div>
            <span className="absolute top-0 bottom-0 w-[2px] bg-white shadow" style={{ left: `${wipe}%` }}>
              <span className="absolute top-1/2 left-1/2 grid size-[28px] -translate-1/2 place-items-center rounded-full bg-white text-ink shadow-card">
                <ChevronsLeftRight className="size-[15px]" />
              </span>
            </span>
            <span className="absolute bottom-[8px] left-[8px] rounded-[6px] bg-black/55 px-[7px] py-[2px] text-[10.5px] leading-tight text-white">
              Last visit
              <br />
              14 Aug 2026
            </span>
            <span className="absolute right-[8px] bottom-[8px] rounded-[6px] bg-black/55 px-[7px] py-[2px] text-right text-[10.5px] leading-tight text-white">
              This visit
              <br />
              22 Nov 2026
            </span>
          </div>
        </div>
        <div className="card flex-1 px-[16px] py-[14px]">
          <div className="text-[14px] font-bold text-ink">Condition score</div>
          <div className="mt-[10px] flex items-center gap-[14px]">
            <div className="relative size-[92px] shrink-0">
              <svg viewBox="0 0 42 42" className="size-full -rotate-90">
                <circle cx="21" cy="21" r="17" fill="none" stroke="#e6eef8" strokeWidth="4" />
                <circle cx="21" cy="21" r="17" fill="none" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" pathLength={100} strokeDasharray={`${score} 100`} />
              </svg>
              <span className="absolute inset-0 grid place-items-center">
                <span className="font-display text-[22px] font-extrabold text-ink tabular-nums">
                  {Math.round(score)}
                  <span className="text-[12px] font-semibold text-muted">/100</span>
                </span>
              </span>
            </div>
            <ul className="space-y-[5px] text-[12.5px] text-ink">
              {[
                ["Structure", "Good", idx >= 1],
                ["Utilities", "Good", idx >= 3],
                ["Moisture", "Needs attention", idx >= 2],
                ["Boundaries", "Clear", idx >= 4],
              ].map(([k, v, seen]) => (
                <li key={k as string} className={`flex items-center gap-[6px] transition-opacity duration-300 ${seen ? "" : "opacity-35"}`}>
                  {v === "Needs attention" ? <AlertCircle className="size-[14px] text-[#d97706]" /> : <CheckCircle2 className="size-[14px] text-verified" />}
                  <span>
                    {k as string}: <b className="font-semibold">{seen ? (v as string) : "—"}</b>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function ReportSummary() {
  return (
    <div className="flex h-full items-center justify-center bg-[linear-gradient(135deg,#eaf3fe,#f7fbff)]">
      <div className="pop-in w-[300px] max-w-[calc(100%-24px)] rounded-[14px] border border-line bg-white p-[16px] shadow-card">
        <div className="flex items-center gap-[10px]">
          <span className="grid size-[36px] place-items-center rounded-[10px] bg-brand-50 text-brand-600">
            <FileText className="size-[18px]" />
          </span>
          <span>
            <span className="block text-[13.5px] font-bold text-ink">Inspection report.pdf</span>
            <span className="block text-[11.5px] text-muted">38 dated photos · 3-min video · 2.4 MB</span>
          </span>
        </div>
        <div className="mt-[12px] space-y-[6px] text-[12.5px] text-ink">
          <div className="flex items-center gap-[6px]">
            <CheckCircle2 className="size-[14px] text-verified" /> Sent on WhatsApp at 12:30 PM
          </div>
          <div className="flex items-center gap-[6px]">
            <AlertCircle className="size-[14px] text-[#d97706]" /> 1 issue: damp patch, quote attached
          </div>
        </div>
        <span className="btn-primary mt-[12px] flex h-[36px] items-center justify-center gap-[6px] rounded-[9px] text-[13px] font-semibold">
          <Download className="size-[14px]" /> View sample report
        </span>
      </div>
    </div>
  );
}
