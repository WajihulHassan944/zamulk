"use client";

import { useState } from "react";
import { TrendingUp } from "lucide-react";
import { delay } from "./motion-utils";

const points = [1.62, 1.72, 1.77, 1.79, 1.84, 1.92, 1.9, 2.0, 2.09, 2.11, 2.17, 2.24];
const months = ["Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];

const W = 560;
const H = 118;
const last = points.length - 1;
const x = (i: number) => (i / last) * W;
const y = (v: number) => H - ((v - 1.6) / 0.8) * H;
const line = points.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
const area = `${line} L${W},${H} L0,${H} Z`;

export function PriceChart() {
  const [hover, setHover] = useState<number | null>(null);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - r.left) / r.width) * last);
    setHover(Math.max(0, Math.min(last, i)));
  };

  return (
    <div data-reveal className="card relative h-[262px] px-[14px] pt-[18px] lg:px-[24px]">
      <div className="flex items-start gap-[12px]">
        <TrendingUp className="child-up mt-[2px] size-[28px] text-[#169c46]" strokeWidth={2.4} style={delay(200)} />
        <div className="child-up" style={delay(260)}>
          <div className="text-[22px] leading-none font-extrabold text-[#169c46]">+12.2%</div>
          <div className="mt-[4px] text-[13.5px] text-muted">vs. previous 12 months</div>
        </div>
      </div>

      <div className="mt-[14px] flex pr-[8px] lg:pr-[14px]">
        <div
          className="flex w-[44px] shrink-0 lg:w-[58px] flex-col justify-between text-[12.5px] leading-none text-ink/80"
          style={{ height: H + 6, marginTop: -3 }}
        >
          {["2.40 Cr", "2.20 Cr", "2.00 Cr", "1.80 Cr", "1.60 Cr"].map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <div className="relative flex-1">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="none"
            className="chart-line w-full overflow-visible"
            style={{ height: H }}
          >
            <defs>
              <linearGradient id="area" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#50a3fb" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#50a3fb" stopOpacity="0.04" />
              </linearGradient>
            </defs>
            {[0, 0.25, 0.5, 0.75].map((g) => (
              <line key={g} x1="0" x2={W} y1={g * H} y2={g * H} stroke="#e8eef6" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
            ))}
            <path className="chart-area" d={area} fill="url(#area)" />
            <path d={line} fill="none" stroke="#2d8cf0" strokeWidth="2.6" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            <line x1={x(last)} x2={x(last)} y1={y(points[last])} y2={-34} stroke="#1875e5" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          </svg>

          {points.map((v, i) => (
            <span
              key={i}
              className={`chart-dot absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#2d8cf0] ${
                i === last ? "size-[14px] bg-[#2d8cf0] ring-4 ring-[#2d8cf0]/20" : "size-[10px] bg-white"
              }`}
              style={{ left: `${(i / last) * 100}%`, top: y(v), ...delay(250 + Math.round((1200 * i) / last)) }}
            />
          ))}
          <span className="chart-tag absolute top-[-66px] right-[-6px] lg:right-[-30px] rounded-[8px] bg-brand-600 px-[12px] py-[6px] text-[14px] font-bold whitespace-nowrap text-white shadow-soft">
            PKR 2.24 Cr
          </span>

          {/* hover crosshair */}
          <div
            className="absolute inset-x-[-8px] top-[-10px] cursor-crosshair"
            style={{ height: H + 20 }}
            onPointerMove={onMove}
            onPointerLeave={() => setHover(null)}
            aria-hidden="true"
          >
            {hover !== null && hover !== last && (
              <>
                <span
                  className="pointer-events-none absolute top-[10px] w-px bg-brand-600/40"
                  style={{ left: `calc(8px + ${(hover / last) * 100}% - ${(hover / last) * 16}px)`, height: H }}
                />
                <span
                  className="pointer-events-none absolute size-[12px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-brand-600 shadow-soft"
                  style={{ left: `calc(8px + ${(hover / last) * 100}% - ${(hover / last) * 16}px)`, top: 10 + y(points[hover]) }}
                />
                <span
                  className="pointer-events-none absolute -translate-x-1/2 rounded-[7px] bg-navy-900 px-[9px] py-[4px] text-[12px] font-semibold whitespace-nowrap text-white shadow-soft"
                  style={{ left: `calc(8px + ${(hover / last) * 100}% - ${(hover / last) * 16}px)`, top: y(points[hover]) - 30 }}
                >
                  {months[hover]} · PKR {points[hover].toFixed(2)} Cr
                </span>
              </>
            )}
          </div>

          <div className="mt-[8px] flex justify-between text-[12.5px] text-ink/80">
            {months.map((m, i) => (
              <span
                key={m}
                className={`flex w-0 justify-center whitespace-nowrap transition-colors max-sm:[&:nth-child(even)]:invisible ${hover === i ? "font-semibold text-brand-600" : ""}`}
              >
                {m}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
