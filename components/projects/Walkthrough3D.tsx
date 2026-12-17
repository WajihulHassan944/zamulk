"use client";

/**
 * Walk through a home: tap a room to look inside, take the tour, or turn the floor plan in 3D.
 * The villa opens on a picture of the house with its roof off; homes without one open in 3D.
 * Rooms are raised in CSS 3D from the floor plan, so it runs on any phone without WebGL.
 */
import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { SectionHead } from "@/components/site/kit";

type Room = { n: string; x: number; y: number; w: number; h: number; ft: string; img?: string; kind: "live" | "bed" | "wet" | "kit" | "hall"; /** Where the room sits on the cutaway picture, in % */ at?: [number, number]; /** Shorter name for phones */ short?: string };
type Unit = { id: string; projectId: string; label: string; project: string; area: string; W: number; D: number; /** Picture of the home with its roof off */ inside?: string; rooms: Room[] };

const UNITS: Unit[] = [
  {
    id: "villa",
    projectId: "dha-valley-homes",
    label: "10 Marla villa",
    project: "DHA Valley Homes, Lahore",
    area: "2,250 sq ft, ground floor shown",
    W: 420,
    D: 384,
    inside: "/img/projects/villa-inside.webp",
    rooms: [
      { n: "Living room", x: 0, y: 144, w: 156, h: 240, ft: "13 × 20 ft", img: "/img/projects/room-living.webp", kind: "live", at: [27.5, 49], short: "Living" },
      { n: "Dining", x: 156, y: 144, w: 120, h: 156, ft: "10 × 13 ft", img: "/img/projects/room-dining.webp", kind: "kit", at: [49.5, 42] },
      { n: "Kitchen", x: 156, y: 0, w: 120, h: 144, ft: "10 × 12 ft", img: "/img/projects/room-kitchen.webp", kind: "kit", at: [50, 15] },
      { n: "Master bedroom", x: 276, y: 96, w: 144, h: 180, ft: "12 × 15 ft", img: "/img/projects/room-bedroom.webp", kind: "bed", at: [73.5, 36], short: "Bedroom" },
      { n: "Hall & stairs", x: 0, y: 0, w: 156, h: 144, ft: "13 × 12 ft", img: "/img/projects/room-hall.webp", kind: "hall", at: [28, 19], short: "Hall" },
      { n: "Bath", x: 276, y: 0, w: 144, h: 96, ft: "12 × 8 ft", kind: "wet" },
      { n: "Entrance", x: 156, y: 300, w: 120, h: 84, ft: "10 × 7 ft", kind: "hall" },
      { n: "Car porch", x: 276, y: 276, w: 144, h: 108, ft: "12 × 9 ft", kind: "hall" },
    ],
  },
  {
    id: "apt2",
    projectId: "faisal-hills-residences",
    label: "2 bed apartment",
    project: "Faisal Hills Residences, Islamabad",
    area: "1,150 sq ft",
    W: 460,
    D: 300,
    rooms: [
      { n: "Lounge", x: 0, y: 0, w: 230, h: 170, ft: "21 × 15 ft", img: "/img/interior-2.jpg", kind: "live" },
      { n: "Kitchen", x: 230, y: 0, w: 120, h: 110, ft: "11 × 10 ft", img: "/img/projects/room-kitchen.webp", kind: "kit" },
      { n: "Balcony", x: 350, y: 0, w: 110, h: 110, ft: "10 × 10 ft", img: "/img/gallery-terrace.jpg", kind: "hall" },
      { n: "Bedroom 1", x: 0, y: 170, w: 170, h: 130, ft: "15 × 12 ft", img: "/img/projects/room-bedroom.webp", kind: "bed" },
      { n: "Bath", x: 170, y: 170, w: 80, h: 130, ft: "7 × 12 ft", kind: "wet" },
      { n: "Bedroom 2", x: 250, y: 110, w: 210, h: 190, ft: "19 × 17 ft", img: "/img/projects/room-guest-bedroom.webp", kind: "bed" },
    ],
  },
  {
    id: "apt3",
    projectId: "zamulk-heights",
    label: "3 bed apartment",
    project: "Skyline Heights, Islamabad",
    area: "1,680 sq ft",
    W: 500,
    D: 320,
    rooms: [
      { n: "Lounge & dining", x: 0, y: 0, w: 260, h: 150, ft: "24 × 14 ft", img: "/img/projects/room-dining.webp", kind: "live" },
      { n: "Kitchen", x: 260, y: 0, w: 120, h: 150, ft: "11 × 14 ft", img: "/img/projects/room-kitchen.webp", kind: "kit" },
      { n: "Bedroom 1", x: 380, y: 0, w: 120, h: 170, ft: "11 × 16 ft", img: "/img/projects/room-bedroom.webp", kind: "bed" },
      { n: "Bedroom 2", x: 0, y: 150, w: 160, h: 170, ft: "15 × 16 ft", img: "/img/projects/room-guest-bedroom.webp", kind: "bed" },
      { n: "Bath", x: 160, y: 150, w: 80, h: 90, ft: "7 × 8 ft", kind: "wet" },
      { n: "Corridor", x: 160, y: 240, w: 220, h: 80, ft: "20 × 7 ft", kind: "hall" },
      { n: "Bedroom 3", x: 240, y: 150, w: 140, h: 90, ft: "13 × 8 ft", img: "/img/gallery-bedroom.jpg", kind: "bed" },
      { n: "Bath 2", x: 380, y: 170, w: 120, h: 150, ft: "11 × 14 ft", kind: "wet" },
    ],
  },
];

const FLOOR: Record<Room["kind"], string> = { live: "#e6f0fd", bed: "#e9f6ee", wet: "#e8f4fa", kit: "#fcf1e2", hall: "#f1f3f6" };
const H = 44; // wall height
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Projects that have a home to walk through. */
export const hasWalkthrough = (projectId: string) => UNITS.some((u) => u.projectId === projectId);

export function Walkthrough3D({ projectId }: { projectId?: string }) {
  const units = projectId ? UNITS.filter((u) => u.projectId === projectId) : UNITS;
  const [uid, setUid] = useState(units[0].id);
  const unit = units.find((u) => u.id === uid) ?? units[0];
  const [rot, setRot] = useState(-32);
  const [tilt, setTilt] = useState(56);
  const [active, setActive] = useState(0);
  const [touring, setTouring] = useState(false);
  const [drag, setDrag] = useState(false);
  const [turning, setTurning] = useState(false);
  const start = useRef<{ x: number; y: number; rot: number; tilt: number } | null>(null);
  const room = unit.rooms[active];
  /** Rooms we have a photo of, in walking order */
  const stops = unit.rooms.flatMap((r, i) => (r.img ? [i] : []));
  const at = stops.indexOf(active);
  const flat = tilt === 0;
  /** On the cutaway picture rather than the 3D plan */
  const photo = !!unit.inside && !turning;

  useEffect(() => {
    if (!touring) return;
    const order = unit.rooms.flatMap((r, i) => (r.img ? [i] : []));
    const t = setInterval(() => {
      setActive((a) => order[(order.indexOf(a) + 1) % order.length]);
      setRot((r) => r - 24);
    }, 3200);
    return () => clearInterval(t);
  }, [touring, unit]);

  const go = (i: number) => {
    setActive(i);
    setTouring(false);
  };
  const step = (d: number) => go(stops[(at + d + stops.length) % stops.length]);

  return (
    <section>
      <SectionHead
        title="Walk through a home before you visit"
        sub={`${unit.label}, ${unit.area}. ${unit.project}.`}
        action={
          units.length > 1 && (
            <div className="flex flex-wrap gap-[6px]" role="group" aria-label="Home">
              {units.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    setUid(u.id);
                    go(0);
                  }}
                  aria-pressed={uid === u.id}
                  className={`h-[36px] rounded-full border px-[14px] text-[13px] transition-colors ${uid === u.id ? "border-brand-600 font-medium text-brand-600" : "border-line text-muted hover:border-brand-400 hover:text-ink"}`}
                >
                  {u.label}
                </button>
              ))}
            </div>
          )
        }
      />

      <div className="mt-[18px] grid grid-cols-1 items-stretch gap-[20px] lg:grid-cols-2 lg:gap-[36px]" data-reveal>
        <div
          className={`relative h-[296px] touch-pan-y overflow-hidden select-none sm:h-[470px] ${photo ? "" : drag ? "cursor-grabbing" : "cursor-grab"}`}
          onPointerDown={(e) => {
            if (photo || (e.target as HTMLElement).closest("button")) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            start.current = { x: e.clientX, y: e.clientY, rot, tilt };
            setDrag(true);
            setTouring(false);
          }}
          onPointerMove={(e) => {
            const s = start.current;
            if (!s) return;
            setRot(s.rot + (e.clientX - s.x) * 0.4);
            setTilt(clamp(s.tilt - (e.clientY - s.y) * 0.25, 0, 72));
          }}
          onPointerUp={() => {
            start.current = null;
            setDrag(false);
          }}
          onPointerCancel={() => {
            start.current = null;
            setDrag(false);
          }}
        >
          {photo ? (
            <Cutaway unit={unit} active={active} near={touring} onPick={go} />
          ) : (
            <div className="absolute inset-0 [perspective:1500px]">
              <div className="absolute top-1/2 left-1/2 w-max -translate-x-1/2 -translate-y-1/2 scale-[0.52] sm:scale-[0.8] lg:scale-[0.7] xl:scale-[0.92]">
                <div
                  className="relative"
                  style={{
                    width: unit.W,
                    height: unit.D,
                    transformStyle: "preserve-3d",
                    transform: `rotateX(${tilt}deg) rotateZ(${rot}deg)`,
                    transition: drag ? "none" : "transform 1s cubic-bezier(.3,.7,.2,1)",
                  }}
                >
                  <div className="absolute inset-[-16px] rounded-[10px] bg-[#f3f7fc] shadow-[0_30px_50px_-30px_rgb(15_42_82/0.3)]" style={{ transform: "translateZ(-2px)" }} />
                  {unit.rooms.map((r, i) => {
                    const on = i === active;
                    const wall = on ? "rgba(219,234,254,.95)" : "rgba(255,255,255,.9)";
                    const edge = on ? "#93c5fd" : "#d3dde9";
                    const walls = [
                      { left: r.x, top: r.y, width: r.w, height: H, transformOrigin: "top", transform: "rotateX(90deg)" },
                      { left: r.x, top: r.y + r.h, width: r.w, height: H, transformOrigin: "top", transform: "rotateX(90deg)" },
                      { left: r.x, top: r.y, width: H, height: r.h, transformOrigin: "left", transform: "rotateY(-90deg)" },
                      { left: r.x + r.w, top: r.y, width: H, height: r.h, transformOrigin: "left", transform: "rotateY(-90deg)" },
                    ];
                    return (
                      <div key={r.n} style={{ transformStyle: "preserve-3d" }}>
                        <div className="absolute transition-colors duration-500" style={{ left: r.x + 1, top: r.y + 1, width: r.w - 2, height: r.h - 2, background: on ? "#bfdbfe" : FLOOR[r.kind] }} />
                        {walls.map((w, k) => (
                          <div key={k} className="absolute transition-colors duration-500" style={{ ...w, background: wall, border: `1px solid ${edge}`, backfaceVisibility: "visible" }} />
                        ))}
                      </div>
                    );
                  })}
                  {unit.rooms.map((r, i) => {
                    const on = i === active;
                    const pos = {
                      left: r.x + r.w / 2,
                      top: r.y + r.h / 2,
                      transform: `translate(-50%,-50%) translateZ(${H + 18}px) rotateZ(${-rot}deg) rotateX(${-tilt}deg)`,
                      transition: drag ? "none" : "transform 1s cubic-bezier(.3,.7,.2,1), border-color .3s, color .3s",
                    };
                    return r.img ? (
                      <button
                        key={r.n}
                        type="button"
                        onClick={() => go(i)}
                        aria-pressed={on}
                        className={`absolute flex items-center gap-[7px] rounded-full border bg-white px-[12px] py-[6px] text-[14px] whitespace-nowrap shadow-[0_5px_14px_-8px_rgb(15_42_82/0.45)] ${on ? "border-brand-600 font-medium text-brand-600" : "border-line text-ink hover:border-brand-400"}`}
                        style={pos}
                      >
                        <span className={`size-[7px] rounded-full ${on ? "bg-brand-600" : "bg-[#b4c3d6]"}`} /> {r.n}
                      </button>
                    ) : (
                      <span key={r.n} className="pointer-events-none absolute text-[13px] whitespace-nowrap text-muted" style={pos}>
                        {r.n}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          <div className="absolute inset-x-0 bottom-0 z-10 flex flex-wrap items-center gap-x-[18px] gap-y-[6px] text-[13.5px] font-medium text-brand-600">
            <button type="button" onClick={() => setTouring((t) => !t)} className="flex h-[38px] items-center gap-[7px] rounded-full border border-brand-600 bg-white px-[15px] transition-colors hover:bg-brand-50">
              {touring ? <Pause className="size-[14px]" /> : <Play className="size-[14px]" />} {touring ? "Pause" : "Show me round"}
            </button>
            {unit.inside && (
              <button
                type="button"
                onClick={() => {
                  setTurning(photo);
                  setTilt(56);
                  setRot(-32);
                }}
                className="h-[38px] hover:underline"
              >
                {photo ? "Turn it in 3D" : "Back to the picture"}
              </button>
            )}
            {!photo && (
              <button
                type="button"
                onClick={() => {
                  setTilt(flat ? 56 : 0);
                  setRot(flat ? -32 : 0);
                }}
                className="h-[38px] hover:underline"
              >
                {flat ? "See it in 3D" : "See the floor plan"}
              </button>
            )}
            <span className="ml-auto hidden text-[12.5px] font-normal text-muted sm:block">{photo ? "Tap a room to look inside" : "Drag to turn"}</span>
          </div>
        </div>

        <div className="flex flex-col">
          <div className="relative min-h-[230px] flex-1 overflow-hidden rounded-[18px] bg-page sm:min-h-[340px]">
            {room.img && <Image key={room.img} src={room.img} alt={`${room.n}, ${unit.label}`} fill sizes="(min-width: 1024px) 660px, 100vw" className="pop-in object-cover" />}
          </div>
          <div className="mt-[12px] flex items-center justify-between gap-[12px]">
            <div aria-live="polite">
              <div className="text-[15.5px] font-semibold text-ink">{room.n}</div>
              <div className="text-[13px] text-muted">{room.ft}</div>
            </div>
            <div className="flex items-center gap-[12px] text-[13px] text-muted tabular-nums">
              <StepButton label="Previous room" onClick={() => step(-1)}>
                <ArrowLeft className="size-[16px]" />
              </StepButton>
              Room {at + 1} of {stops.length}
              <StepButton label="Next room" onClick={() => step(1)}>
                <ArrowRight className="size-[16px]" />
              </StepButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The home with its roof off. During the tour the picture moves in on the room being shown. */
function Cutaway({ unit, active, near, onPick }: { unit: Unit; active: number; near: boolean; onPick: (i: number) => void }) {
  const zoom = near ? 1.45 : 1;
  const [x, y] = unit.rooms[active].at ?? [50, 50];
  const move = "transform 1.4s cubic-bezier(.3,.7,.2,1), transform-origin 1.4s cubic-bezier(.3,.7,.2,1)";
  return (
    <div className="absolute inset-x-0 top-0 bottom-[50px] overflow-hidden rounded-[18px]">
      <div className="relative mx-auto aspect-[3/2] max-h-full max-w-full motion-reduce:transform-none!" style={{ transform: `scale(${zoom})`, transformOrigin: `${x}% ${y}%`, transition: move }}>
        <Image src={unit.inside!} alt={`${unit.label} with its roof off`} fill sizes="(min-width: 1024px) 660px, 100vw" className="object-contain" draggable={false} />
        {unit.rooms.map((r, i) => {
          if (!r.at) return null;
          const on = i === active;
          return (
            <button
              key={r.n}
              type="button"
              onClick={() => onPick(i)}
              aria-pressed={on}
              className={`absolute flex items-center gap-[5px] rounded-full border bg-white px-[8px] py-[3px] text-[11.5px] whitespace-nowrap before:absolute before:-inset-[9px] before:content-[''] sm:before:hidden shadow-[0_5px_14px_-8px_rgb(15_42_82/0.45)] sm:gap-[7px] sm:px-[12px] sm:py-[6px] sm:text-[13.5px] ${on ? "border-brand-600 font-medium text-brand-600" : "border-line text-ink hover:border-brand-400"}`}
              style={{ left: `${r.at[0]}%`, top: `${r.at[1]}%`, transform: `translate(-50%,-50%) scale(${1 / zoom})`, transition: "transform 1.4s cubic-bezier(.3,.7,.2,1), border-color .3s, color .3s" }}
            >
              <span className={`size-[6px] rounded-full sm:size-[7px] ${on ? "bg-brand-600" : "bg-[#b4c3d6]"}`} />
              <span className="sm:hidden">{r.short ?? r.n}</span>
              <span className="hidden sm:inline">{r.n}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function StepButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="grid size-[38px] place-items-center rounded-full border border-line text-ink transition-colors hover:border-brand-400 hover:text-brand-600">
      {children}
    </button>
  );
}
