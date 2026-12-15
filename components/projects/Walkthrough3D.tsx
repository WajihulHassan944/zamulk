"use client";

/**
 * A light 3D walkthrough built from a floor plan: rooms are extruded in CSS 3D, you drag to turn the
 * model, tap a room to see it, or start a guided tour. Developers can request a model from photos and
 * a floor plan, or upload a finished 3D file. No WebGL, so it runs on any phone.
 */
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Box, Check, CloudUpload, Eye, Images, Move3d, Pause, Play, RotateCcw, Ruler, Square, X } from "lucide-react";

type Room = { n: string; x: number; y: number; w: number; h: number; ft: string; img?: string; kind: "live" | "bed" | "wet" | "kit" | "hall" };
type Unit = { id: string; label: string; project: string; area: string; W: number; D: number; rooms: Room[] };

const UNITS: Unit[] = [
  {
    id: "villa",
    label: "10 Marla villa · ground floor",
    project: "DHA Valley Homes, Lahore",
    area: "2,250 sq ft",
    W: 520,
    D: 340,
    rooms: [
      { n: "Drawing room", x: 0, y: 0, w: 180, h: 140, ft: "16 × 13 ft", img: "/img/interior-1.jpg", kind: "live" },
      { n: "TV lounge", x: 180, y: 0, w: 200, h: 140, ft: "18 × 13 ft", img: "/img/interior-2.jpg", kind: "live" },
      { n: "Kitchen", x: 380, y: 0, w: 140, h: 120, ft: "13 × 11 ft", img: "/img/gallery-kitchen.jpg", kind: "kit" },
      { n: "Dining", x: 380, y: 120, w: 140, h: 100, ft: "13 × 9 ft", img: "/img/gallery-dining.jpg", kind: "kit" },
      { n: "Master bedroom", x: 0, y: 140, w: 180, h: 200, ft: "16 × 18 ft", img: "/img/gallery-bedroom.jpg", kind: "bed" },
      { n: "Hall & stairs", x: 180, y: 140, w: 120, h: 200, ft: "11 × 18 ft", kind: "hall" },
      { n: "Bath", x: 300, y: 140, w: 80, h: 80, ft: "7 × 7 ft", kind: "wet" },
      { n: "Guest bedroom", x: 300, y: 220, w: 220, h: 120, ft: "20 × 11 ft", img: "/img/gallery-terrace.jpg", kind: "bed" },
    ],
  },
  {
    id: "apt2",
    label: "2 bed apartment",
    project: "Faisal Hills Residences, Islamabad",
    area: "1,150 sq ft",
    W: 460,
    D: 300,
    rooms: [
      { n: "Lounge", x: 0, y: 0, w: 230, h: 170, ft: "21 × 15 ft", img: "/img/interior-2.jpg", kind: "live" },
      { n: "Kitchen", x: 230, y: 0, w: 120, h: 110, ft: "11 × 10 ft", img: "/img/gallery-kitchen.jpg", kind: "kit" },
      { n: "Balcony", x: 350, y: 0, w: 110, h: 110, ft: "10 × 10 ft", img: "/img/gallery-terrace.jpg", kind: "hall" },
      { n: "Bedroom 1", x: 0, y: 170, w: 170, h: 130, ft: "15 × 12 ft", img: "/img/gallery-bedroom.jpg", kind: "bed" },
      { n: "Bath", x: 170, y: 170, w: 80, h: 130, ft: "7 × 12 ft", kind: "wet" },
      { n: "Bedroom 2", x: 250, y: 110, w: 210, h: 190, ft: "19 × 17 ft", img: "/img/interior-1.jpg", kind: "bed" },
    ],
  },
  {
    id: "apt3",
    label: "3 bed apartment",
    project: "Zamulk Heights, Islamabad",
    area: "1,680 sq ft",
    W: 500,
    D: 320,
    rooms: [
      { n: "Lounge & dining", x: 0, y: 0, w: 260, h: 150, ft: "24 × 14 ft", img: "/img/gallery-dining.jpg", kind: "live" },
      { n: "Kitchen", x: 260, y: 0, w: 120, h: 150, ft: "11 × 14 ft", img: "/img/gallery-kitchen.jpg", kind: "kit" },
      { n: "Bedroom 1", x: 380, y: 0, w: 120, h: 170, ft: "11 × 16 ft", img: "/img/gallery-bedroom.jpg", kind: "bed" },
      { n: "Bedroom 2", x: 0, y: 150, w: 160, h: 170, ft: "15 × 16 ft", img: "/img/interior-1.jpg", kind: "bed" },
      { n: "Bath", x: 160, y: 150, w: 80, h: 90, ft: "7 × 8 ft", kind: "wet" },
      { n: "Corridor", x: 160, y: 240, w: 220, h: 80, ft: "20 × 7 ft", kind: "hall" },
      { n: "Bedroom 3", x: 240, y: 150, w: 140, h: 90, ft: "13 × 8 ft", img: "/img/interior-2.jpg", kind: "bed" },
      { n: "Bath 2", x: 380, y: 170, w: 120, h: 150, ft: "11 × 14 ft", kind: "wet" },
    ],
  },
];

const FLOOR: Record<Room["kind"], string> = { live: "#e6f0fd", bed: "#e9f6ee", wet: "#e8f4fa", kit: "#fcf1e2", hall: "#f1f3f6" };
const H = 44; // wall height
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function Walkthrough3D() {
  const [uid, setUid] = useState(UNITS[0].id);
  const unit = UNITS.find((u) => u.id === uid)!;
  const [rot, setRot] = useState(-32);
  const [tilt, setTilt] = useState(56);
  const [active, setActive] = useState(0);
  const [touring, setTouring] = useState(false);
  const [drag, setDrag] = useState(false);
  const start = useRef<{ x: number; y: number; rot: number; tilt: number } | null>(null);
  const room = unit.rooms[active];

  useEffect(() => {
    if (!touring) return;
    const t = setInterval(() => {
      setActive((a) => (a + 1) % unit.rooms.length);
      setRot((r) => r - 24);
    }, 3200);
    return () => clearInterval(t);
  }, [touring, unit.rooms.length]);

  const pick = (u: string) => {
    setUid(u);
    setActive(0);
    setTouring(false);
  };

  return (
    <section data-reveal className="mt-[34px]">
      <div className="flex flex-wrap items-end justify-between gap-[12px]">
        <div>
          <span className="flex w-fit items-center gap-[6px] rounded-full bg-brand-100/70 px-[10px] py-[3px] text-[12px] font-bold text-brand-700">
            <Move3d className="size-[13px]" /> 3D walkthrough
          </span>
          <h2 className="font-display mt-[8px] text-[20px] font-extrabold text-ink lg:text-[24px]">Walk through a unit before the site visit</h2>
          <p className="mt-[3px] text-[13.5px] text-muted">Drag to turn the model, tap a room to look inside, or let us walk you round.</p>
        </div>
        <div className="flex gap-[6px]">
          {UNITS.map((u) => (
            <button key={u.id} onClick={() => pick(u.id)} aria-pressed={uid === u.id} className={`h-[36px] rounded-full border px-[12px] text-[13px] font-semibold transition ${uid === u.id ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-white text-ink hover:border-brand-300"}`}>
              {u.label.split(" · ")[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-[14px] grid grid-cols-1 gap-[14px] lg:grid-cols-[minmax(0,1fr)_330px]">
        {/* the model */}
        <div
          className={`relative h-[360px] touch-none overflow-hidden rounded-[20px] border border-line bg-[radial-gradient(90%_80%_at_50%_40%,#ffffff_0%,#eef4fb_60%,#e2ebf6_100%)] select-none sm:h-[440px] ${drag ? "cursor-grabbing" : "cursor-grab"}`}
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).closest("button")) return;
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
          <div className="absolute top-[12px] left-[14px] z-10">
            <b className="block text-[14px] text-ink">{unit.label}</b>
            <span className="text-[12.5px] text-muted">
              {unit.project} · {unit.area}
            </span>
          </div>

          <div className="absolute inset-0 grid place-items-center [perspective:1500px]">
            <div className="scale-[0.58] sm:scale-[0.8] xl:scale-[0.92]">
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
                <div className="absolute inset-[-16px] rounded-[10px] bg-white shadow-[0_40px_60px_-30px_rgb(15_42_82/0.45)]" style={{ transform: "translateZ(-2px)" }} />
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
                {unit.rooms.map((r, i) => (
                  <button
                    key={r.n}
                    onClick={() => (setActive(i), setTouring(false))}
                    className={`absolute flex items-center gap-[5px] rounded-full px-[9px] py-[4px] text-[12.5px] font-semibold whitespace-nowrap shadow-[0_6px_14px_-6px_rgb(15_42_82/0.5)] transition-colors ${i === active ? "bg-brand-600 text-white" : "bg-white text-ink hover:bg-brand-50"}`}
                    style={{
                      left: r.x + r.w / 2,
                      top: r.y + r.h / 2,
                      transform: `translate(-50%,-50%) translateZ(${H + 18}px) rotateZ(${-rot}deg) rotateX(${-tilt}deg)`,
                      transition: drag ? "none" : "transform 1s cubic-bezier(.3,.7,.2,1), background-color .3s",
                    }}
                  >
                    {r.n}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="absolute right-[12px] bottom-[12px] left-[12px] z-10 flex flex-wrap items-center gap-[6px]">
            <button onClick={() => setTouring((t) => !t)} className="btn-primary flex h-[38px] items-center gap-[7px] rounded-full px-[14px] text-[13px] font-semibold">
              {touring ? <Pause className="size-[14px]" /> : <Play className="size-[14px]" />} {touring ? "Pause tour" : "Start tour"}
            </button>
            <button onClick={() => (setTilt(0), setRot(0))} className="flex h-[38px] items-center gap-[6px] rounded-full border border-line bg-white px-[12px] text-[13px] font-semibold text-ink">
              <Square className="size-[13px]" /> Plan view
            </button>
            <button onClick={() => (setTilt(56), setRot(-32))} className="flex h-[38px] items-center gap-[6px] rounded-full border border-line bg-white px-[12px] text-[13px] font-semibold text-ink">
              <RotateCcw className="size-[13px]" /> Reset
            </button>
            <span className="ml-auto hidden items-center gap-[5px] text-[12px] text-muted sm:flex">
              <Move3d className="size-[13px]" /> Drag to rotate
            </span>
          </div>
        </div>

        {/* the room you're in */}
        <div className="flex flex-col gap-[14px]">
          <div className="card overflow-hidden">
            <div className="relative aspect-[16/10] bg-page">
              {room.img ? (
                <Image key={room.img} src={room.img} alt={room.n} fill sizes="330px" className="pop-in object-cover" />
              ) : (
                <div className="grid h-full place-items-center text-[13px] text-muted">
                  <span className="flex flex-col items-center gap-[6px]">
                    <Box className="size-[22px]" /> Photos coming with the next site update
                  </span>
                </div>
              )}
              <span className="absolute top-[10px] left-[10px] rounded-full bg-black/55 px-[9px] py-[3px] text-[11.5px] font-semibold text-white">
                Room {active + 1} of {unit.rooms.length}
              </span>
            </div>
            <div className="p-[14px]">
              <b className="text-[15.5px] text-ink">{room.n}</b>
              <div className="mt-[2px] flex items-center gap-[6px] text-[13px] text-muted">
                <Ruler className="size-[13px]" /> {room.ft}
              </div>
              <div className="mt-[10px] flex gap-[4px]">
                {unit.rooms.map((r, i) => (
                  <button key={r.n} onClick={() => (setActive(i), setTouring(false))} aria-label={`Go to ${r.n}`} className={`h-[5px] flex-1 rounded-full transition ${i === active ? "bg-brand-600" : "bg-line hover:bg-brand-200"}`} />
                ))}
              </div>
            </div>
          </div>
          <ModelUpload />
        </div>
      </div>
    </section>
  );
}

/** Developers and agencies: send photos + a floor plan for our 3D team, or upload a finished model. */
function ModelUpload() {
  const [tab, setTab] = useState<"photos" | "model">("photos");
  const [files, setFiles] = useState<File[]>([]);
  const [done, setDone] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const size = (b: number) => (b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.round(b / 1e3)} KB`);

  return (
    <div className="card p-[14px]">
      <div className="flex items-center gap-[8px]">
        <Eye className="size-[16px] text-brand-600" />
        <b className="text-[14px] text-ink">Add a 3D walkthrough to your project</b>
      </div>
      <div className="mt-[10px] grid grid-cols-2 rounded-full bg-page p-[3px] text-[12.5px] font-semibold">
        {(
          [
            ["photos", "From photos"],
            ["model", "Upload 3D model"],
          ] as const
        ).map(([k, l]) => (
          <button key={k} onClick={() => (setTab(k), setFiles([]), setDone(false))} aria-pressed={tab === k} className={`h-[30px] rounded-full transition ${tab === k ? "bg-white text-ink shadow-[0_1px_3px_rgb(15_42_82/0.15)]" : "text-muted"}`}>
            {l}
          </button>
        ))}
      </div>
      {done ? (
        <div className="pop-in mt-[12px] flex gap-[8px] rounded-[12px] bg-[#e7f7ee] px-[12px] py-[10px] text-[13px] text-verified-dark">
          <Check className="mt-[1px] size-[15px] shrink-0" />
          <span>
            {tab === "photos" ? `Received ${files.length} files. Our 3D team builds the walkthrough within 48 hours and adds it to your project page.` : "Model received. It goes live on your project page after a quick quality check."}
          </span>
        </div>
      ) : (
        <>
          <p className="mt-[10px] text-[12.5px] leading-relaxed text-muted">
            {tab === "photos" ? "Send room photos and the floor plan (JPG, PNG or PDF). We model it for you, no 3D skills needed." : "Already have a model? Upload a .glb, .gltf, .obj or .usdz file and we’ll publish it."}
          </p>
          <button onClick={() => input.current?.click()} className="mt-[10px] flex h-[78px] w-full flex-col items-center justify-center gap-[4px] rounded-[12px] border-2 border-dashed border-brand-200 bg-brand-50/40 text-[13px] font-semibold text-brand-700 transition hover:border-brand-400">
            {tab === "photos" ? <Images className="size-[18px]" /> : <CloudUpload className="size-[18px]" />}
            {files.length ? `${files.length} file${files.length > 1 ? "s" : ""} chosen` : "Choose files"}
          </button>
          <input ref={input} type="file" multiple={tab === "photos"} accept={tab === "photos" ? "image/*,.pdf" : ".glb,.gltf,.obj,.usdz"} className="hidden" onChange={(e) => setFiles([...(e.target.files ?? [])])} />
          {files.length > 0 && (
            <ul className="mt-[8px] max-h-[86px] space-y-[3px] overflow-y-auto text-[12px] text-muted">
              {files.map((f, i) => (
                <li key={`${f.name}-${i}`} className="flex items-center gap-[6px]">
                  <span className="min-w-0 flex-1 truncate">{f.name}</span>
                  <span>{size(f.size)}</span>
                  <button onClick={() => setFiles(files.filter((_, j) => j !== i))} aria-label={`Remove ${f.name}`} className="text-muted hover:text-ink">
                    <X className="size-[12px]" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <button disabled={!files.length} onClick={() => setDone(true)} className="btn-primary mt-[10px] h-[40px] w-full rounded-[11px] text-[13.5px] font-semibold disabled:opacity-50">
            {tab === "photos" ? "Send to our 3D team" : "Publish model"}
          </button>
        </>
      )}
    </div>
  );
}
