"use client";

import Image from "next/image";
import { Compass, Hand, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export type Room = { name: string; img: string };

const SPAN = 1.7; // photo is 170% of the viewer width
const FOV = 120; // degrees the full photo represents

/**
 * Drag-to-look-around viewer. The photo is wider than the frame and pans with a
 * slight perspective tilt, drifting gently side to side until you grab it.
 */
export function Pano360({ rooms }: { rooms: Room[] }) {
  const [room, setRoom] = useState(0);
  const [auto, setAuto] = useState(true);
  const [hint, setHint] = useState(true);
  const frame = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const st = useRef({ p: 0.5, v: 0, dir: 1, drag: false, last: 0 }); // p: 0 = far left, 1 = far right

  useEffect(() => {
    let raf = 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = () => {
      const s = st.current;
      const el = track.current;
      const fw = frame.current?.offsetWidth ?? 1;
      if (el) {
        if (!s.drag) {
          s.p += s.v;
          s.v *= 0.92;
          if (auto && !reduce && Math.abs(s.v) < 0.0004) {
            s.p += 0.00045 * s.dir;
            if (s.p > 0.97 || s.p < 0.03) s.dir *= -1;
          }
        }
        s.p = Math.min(1, Math.max(0, s.p));
        const x = -s.p * (SPAN - 1) * fw;
        const tilt = (s.p - 0.5) * -6;
        el.style.transform = `translate3d(${x}px,0,0) perspective(1400px) rotateY(${tilt}deg) scale(1.04)`;
        frame.current?.style.setProperty("--heading", `${Math.round((s.p - 0.5) * FOV)}deg`);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [auto]);

  const move = (dx: number) => {
    const fw = frame.current?.offsetWidth ?? 1;
    const dp = -dx / ((SPAN - 1) * fw);
    st.current.p += dp;
    st.current.v = dp;
  };

  return (
    <div>
      <div
        ref={frame}
        className="relative aspect-[16/10] cursor-grab touch-pan-y overflow-hidden rounded-[22px] bg-ink select-none active:cursor-grabbing sm:aspect-[21/9]"
        onPointerDown={(e) => {
          st.current.drag = true;
          st.current.last = e.clientX;
          st.current.v = 0;
          setHint(false);
          (e.currentTarget as Element).setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const s = st.current;
          if (!s.drag) return;
          move(e.clientX - s.last);
          s.last = e.clientX;
        }}
        onPointerUp={() => (st.current.drag = false)}
        onPointerCancel={() => (st.current.drag = false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") move(60);
          if (e.key === "ArrowRight") move(-60);
        }}
        tabIndex={0}
        role="img"
        aria-label={`${rooms[room].name}, drag or use arrow keys to look around`}
      >
        <div ref={track} className="absolute inset-y-0 left-0 h-full will-change-transform" style={{ width: `${SPAN * 100}%` }}>
          <Image key={room} src={rooms[room].img} alt="" fill sizes="170vw" className="pop-in pointer-events-none object-cover" draggable={false} priority />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgb(0_0_0/0.35))]" />
        <div className="pointer-events-none absolute top-[12px] right-[12px] grid size-[46px] place-items-center rounded-full bg-black/45 text-white backdrop-blur">
          <Compass className="size-[22px]" style={{ transform: "rotate(var(--heading, 0deg))" }} />
        </div>
        <span className="pointer-events-none absolute top-[12px] left-[12px] rounded-full bg-black/45 px-[10px] py-[4px] text-[12px] font-bold text-white backdrop-blur">360° · {rooms[room].name}</span>
        {hint && (
          <span className="pointer-events-none absolute inset-x-0 bottom-[54px] mx-auto flex w-fit items-center gap-[8px] rounded-full bg-white/90 px-[14px] py-[7px] text-[13px] font-semibold text-ink shadow-lg">
            <Hand className="size-[16px] animate-pulse text-brand-600" /> Drag to look around
          </span>
        )}
        <button onPointerDown={(e) => e.stopPropagation()} onClick={() => setAuto((a) => !a)} aria-label={auto ? "Pause movement" : "Resume movement"} className="absolute right-[12px] bottom-[12px] grid size-[38px] place-items-center rounded-full bg-black/45 text-white backdrop-blur transition hover:bg-black/60">
          {auto ? <Pause className="size-[16px]" /> : <Play className="ml-[2px] size-[16px]" />}
        </button>
      </div>
      <div className="swipe-row mt-[12px] flex gap-[10px] overflow-x-auto pb-[2px]">
        {rooms.map((r, i) => (
          <button key={r.name} onClick={() => setRoom(i)} aria-pressed={room === i} className={`flex shrink-0 items-center gap-[8px] rounded-[12px] border p-[5px] pr-[12px] text-[13px] font-semibold transition ${room === i ? "border-brand-600 bg-brand-50 text-brand-700" : "border-line bg-white text-ink hover:border-brand-300"}`}>
            <span className="relative size-[40px] overflow-hidden rounded-[8px]">
              <Image src={r.img} alt="" fill sizes="40px" className="object-cover" />
            </span>
            {r.name}
          </button>
        ))}
      </div>
    </div>
  );
}
