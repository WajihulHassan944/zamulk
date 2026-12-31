"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useRef, useState, type PointerEvent } from "react";
import { inside } from "@/lib/shape";

type Pt = [number, number];
const W = 300;
const H = 96;
/** The loop the pencil draws by itself, and the homes on the little map. */
const LOOP = "M112 30 C128 12 172 9 199 21 C226 33 224 66 197 78 C168 90 122 85 107 66 C97 53 100 42 112 30 Z";
const LOOP_RING: Pt[] = [[112, 30], [150, 13], [199, 21], [220, 48], [197, 78], [150, 85], [107, 66], [101, 48]];
const HOMES: Pt[] = [[24, 22], [58, 70], [40, 47], [82, 18], [126, 40], [150, 66], [168, 30], [191, 55], [138, 56], [236, 20], [252, 74], [278, 44], [82, 82], [226, 88]];
const PRICES: [Pt, string][] = [[[126, 40], "1.6 Cr"], [[191, 55], "2.4 Cr"], [[150, 66], "95 Lakh"]];

const Pencil = () => (
  <g strokeLinejoin="round">
    <path d="M0 0 L3.6 -9.6 L16.4 -22.4 L22.4 -16.4 L9.6 -3.6 Z" fill="#fff" stroke="#0b1f44" strokeWidth="1.6" />
    <path d="M16.4 -22.4 L19.4 -25.4 Q21 -27 22.6 -25.4 L25.4 -22.6 Q27 -21 25.4 -19.4 L22.4 -16.4 Z" fill="#1875e5" stroke="#0b1f44" strokeWidth="1.6" />
    <path d="M0 0 L1.7 -4.6 L4.6 -1.7 Z" fill="#0b1f44" />
  </g>
);

/**
 * "Draw on map": a pencil circles a few streets on a small map and the homes inside light up. With a mouse you can draw
 * your own circle right here; a tap opens the real map with the pencil already in hand.
 */
export function DrawOnMap({ href, className = "" }: { href: string; className?: string }) {
  const router = useRouter();
  const [at, setAt] = useState<Pt | null>(null);
  const [line, setLine] = useState<Pt[]>([]);
  const [done, setDone] = useState(false);
  const down = useRef(false);
  const spot = (e: PointerEvent<HTMLDivElement>): Pt => {
    const r = e.currentTarget.getBoundingClientRect();
    // The drawing fills its box and is cut at the sides, as object-cover would do
    const k = Math.max(r.width / W, r.height / H);
    return [(e.clientX - r.left - (r.width - W * k) / 2) / k, (e.clientY - r.top - (r.height - H * k) / 2) / k];
  };
  const own = at !== null || line.length > 0;
  const path = line.length > 1 ? `M${line.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L")}${done ? "Z" : ""}` : "";

  return (
    <div className={`draw-card flex h-[76px] items-stretch overflow-hidden rounded-[14px] border border-[#d3e1f3] bg-white text-left transition-[border-color,box-shadow] hover:border-brand-400 hover:shadow-soft ${className}`}>
      <div
        aria-hidden
        data-own={own}
        className="draw-mini relative w-[41%] shrink-0 cursor-crosshair overflow-hidden bg-[#f3f8fe] sm:w-[210px]"
        onPointerMove={(e) => {
          if (e.pointerType === "touch") return;
          const p = spot(e);
          setAt(p);
          if (down.current) setLine((l) => [...l, p]);
        }}
        onPointerDown={(e) => {
          if (e.pointerType === "touch" || e.button) return;
          e.preventDefault();
          e.currentTarget.setPointerCapture(e.pointerId);
          down.current = true;
          setDone(false);
          setLine([spot(e)]);
        }}
        onPointerUp={(e) => {
          if (e.pointerType === "touch") return;
          down.current = false;
          // A few pixels is a click, not a circle
          if (line.length > 9) setDone(true);
          else setLine([]);
        }}
        onPointerLeave={() => !down.current && setAt(null)}
        onPointerCancel={() => ((down.current = false), setLine([]), setAt(null))}
        onClick={() => line.length <= 9 && router.push(href)}
      >
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
          <path d="M214 -4 H262 Q270 14 258 34 L214 30 Z" fill="#def0e1" />
          <path d="M-4 60 Q28 52 52 62 T100 100 H-4 Z" fill="#d8e9fa" />
          <g fill="none" stroke="#fff" strokeLinecap="round">
            <path d="M-6 36 C60 26 120 58 176 46 S270 40 308 62" strokeWidth="7" />
            <path d="M96 -6 C100 30 88 64 100 104" strokeWidth="5" />
            <path d="M206 -6 C198 30 214 60 206 104" strokeWidth="5" />
            <path d="M-6 12 H92 M100 20 C140 14 170 22 204 14 M100 74 C140 80 170 70 206 76 M212 60 C240 68 270 84 308 84 M150 -6 V44 M156 50 V104 M34 -6 L44 34 M262 44 L268 104" strokeWidth="3" />
          </g>
          {HOMES.map((p, i) => {
            const lit = done ? inside(p, line) : inside(p, LOOP_RING);
            return <circle key={i} cx={p[0]} cy={p[1]} r="3.4" className={lit ? (own ? (done ? "is-lit" : "") : "draw-lit") : ""} fill="#9db6d3" stroke="#fff" strokeWidth="1.4" />;
          })}
          {own ? (
            <>
              {path && <path d={path} fill={done ? "rgb(24 117 229 / 0.14)" : "none"} stroke="#1875e5" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" />}
              {at && <g transform={`translate(${at[0]} ${at[1]})`}><Pencil /></g>}
            </>
          ) : (
            <>
              <path d={LOOP} className="draw-fill" fill="#1875e5" />
              <path d={LOOP} pathLength={1} className="draw-loop" fill="none" stroke="#1875e5" strokeWidth="2.6" strokeLinecap="round" />
              {PRICES.map(([p, text], i) => (
                <g key={text} transform={`translate(${p[0]} ${p[1]})`}>
                  <g className="draw-price" style={{ animationDelay: `${i * 0.14}s` }}>
                    <rect x="-19" y="-20" width="38" height="15" rx="7.5" fill="#1875e5" stroke="#fff" strokeWidth="1.2" />
                    <text y="-9.4" textAnchor="middle" fontSize="9" fontWeight="600" fill="#fff">{text}</text>
                  </g>
                </g>
              ))}
              <g className="draw-pen" style={{ offsetPath: `path("${LOOP}")` }}><Pencil /></g>
            </>
          )}
        </svg>
      </div>
      <Link href={href} className="group flex min-w-0 flex-1 items-center gap-[10px] px-[14px] sm:px-[18px]">
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold text-ink group-hover:text-brand-700">Draw on map</span>
          <span className="mt-[1px] block text-[12.5px] leading-[1.35] text-muted" aria-live="polite">
            {done ? "That’s it. Now do it on the real map." : "Circle a few streets to see the homes inside."}
          </span>
        </span>
        <span aria-hidden className={`grid size-[34px] shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white ${done ? "draw-next" : ""}`}>
          <ArrowRight className="size-[17px]" strokeWidth={2} />
        </span>
      </Link>
    </div>
  );
}
