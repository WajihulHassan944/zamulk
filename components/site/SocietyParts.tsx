import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { delay } from "../motion-utils";
import { pkrShort, type Society, societyPath } from "@/lib/places";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** 12-month price-per-marla line, drawn on scroll. Values are a smooth demo series ending at `end`. */
export function PriceTrend({ title, end }: { title: string; end: number }) {
  const vals = MONTHS.map((_, i) => end * (0.78 + 0.22 * (1 - Math.exp(-i / 3.2)) + 0.012 * Math.sin(i * 1.7)));
  vals[11] = end;
  const lo = Math.min(...vals) * 0.92;
  const hi = Math.max(...vals) * 1.05;
  const W = 640;
  const H = 180;
  const pts = vals.map((v, i) => [30 + (i / 11) * (W - 50), 12 + (1 - (v - lo) / (hi - lo)) * (H - 40)] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const ticks = [hi * 0.97, (hi + lo) / 2, lo * 1.03];
  const [lx, ly] = pts[11];
  return (
    <div className="card p-[18px] sm:p-[20px]" data-reveal>
      <div className="flex items-center justify-between gap-[10px]">
        <h3 className="text-[16.5px] font-bold text-ink">{title}</h3>
        <span className="rounded-[9px] bg-page px-[10px] py-[5px] text-[12.5px] font-semibold text-ink">Per marla · 12 months</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="trend-draw mt-[12px] h-auto w-full overflow-visible" role="img" aria-label={`${title}: now PKR ${pkrShort(end)} per marla`}>
        <defs>
          <linearGradient id="trend-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#1875e5" stopOpacity="0.22" />
            <stop offset="1" stopColor="#1875e5" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((t) => {
          const y = 12 + (1 - (t - lo) / (hi - lo)) * (H - 40);
          return (
            <g key={t}>
              <line x1="30" x2={W - 20} y1={y} y2={y} stroke="#e6edf6" />
              <text x="0" y={y + 4} fontSize="11" fill="#6b7a90">
                {pkrShort(t)}
              </text>
            </g>
          );
        })}
        <path d={`${line} L${lx} ${H - 28} L30 ${H - 28} Z`} fill="url(#trend-fill)" className="trend-area" />
        <path d={line} fill="none" stroke="#1875e5" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" pathLength={1} className="trend-line" />
        {pts.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i === 11 ? 5 : 3} fill={i === 11 ? "#1875e5" : "#fff"} stroke="#1875e5" strokeWidth="2" className="trend-dot" style={{ animationDelay: `${0.6 + i * 0.05}s` }} />
        ))}
        {MONTHS.map((m, i) => (
          <text key={m} x={pts[i][0]} y={H - 8} fontSize="11" fill="#6b7a90" textAnchor="middle">
            {m}
          </text>
        ))}
        <g className="trend-dot" style={{ animationDelay: "1.3s" }}>
          <rect x={lx - 50} y={ly - 34} width="80" height="22" rx="7" fill="#1875e5" />
          <text x={lx - 10} y={ly - 19} fontSize="11.5" fontWeight="700" fill="#fff" textAnchor="middle">
            PKR {pkrShort(end)}
          </text>
        </g>
      </svg>
    </div>
  );
}

export function SizePrices({ rows }: { rows: { label: string; lo: number; hi: number }[] }) {
  const max = Math.max(...rows.map((r) => r.hi)) * 1.04;
  return (
    <div className="card p-[18px] sm:p-[20px]" data-reveal>
      <h3 className="text-[16.5px] font-bold text-ink">Plot size vs price</h3>
      <div className="mt-[16px] space-y-[16px]">
        {rows.map((r, i) => (
          <div key={r.label} className="grid grid-cols-[70px_minmax(0,1fr)_auto] items-center gap-[12px] text-[13.5px]">
            <span className="font-semibold text-ink">{r.label}</span>
            <div className="h-[10px] overflow-hidden rounded-full bg-brand-50">
              <div className="bar-grow h-full rounded-full bg-[linear-gradient(90deg,#43b3f3,#1875e5)]" style={{ marginLeft: `${(r.lo / max) * 60}%`, width: `${((r.hi - r.lo) / max) * 100 + 18}%`, animationDelay: `${i * 110}ms` }} />
            </div>
            <span className="font-bold text-ink tabular-nums">
              PKR {pkrShort(r.lo)} – {pkrShort(r.hi)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SocietyRowCard({ s, i = 0 }: { s: Society; i?: number }) {
  return (
    <Link href={societyPath(s)} className="card hover-lift group flex overflow-hidden" data-reveal style={delay(i * 60)}>
      <span className="relative w-[40%] shrink-0 overflow-hidden">
        <Image src={s.img} alt={s.name} fill sizes="200px" className="object-cover transition duration-700 group-hover:scale-[1.05]" />
      </span>
      <span className="flex min-w-0 flex-1 items-center gap-[10px] p-[14px]">
        <span className="min-w-0 flex-1">
          <span className="flex w-fit items-center gap-[4px] rounded-[7px] bg-[#e7f7ee] px-[7px] py-[2px] text-[11px] font-bold text-verified-dark">
            <ShieldCheck className="size-[12px]" /> {s.status}
          </span>
          <span className="mt-[6px] block truncate text-[15.5px] font-bold text-ink group-hover:text-brand-700">{s.name}</span>
          <span className="block text-[13px] text-muted">
            From <b className="text-ink">PKR {pkrShort(s.priceFrom)}</b>
          </span>
        </span>
        <span className="grid size-[34px] shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white">
          <ArrowRight className="size-[16px]" />
        </span>
      </span>
    </Link>
  );
}
