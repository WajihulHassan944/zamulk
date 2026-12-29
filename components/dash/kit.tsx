"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState, useSyncExternalStore, type ComponentType, type ReactNode } from "react";

type Icon = ComponentType<{ className?: string; strokeWidth?: number }>;
const still = () => () => {};
let now: Date | null = null;

/** Today's date, known only in the browser so a prebuilt page never shows an old day. */
const useNow = () => useSyncExternalStore(still, () => (now ??= new Date()), () => null);

/** "Thursday 24 December" and "Good morning, Ali", with the page's buttons on the right. */
export function Greeting({ name, line, children }: { name: string; line?: string; children?: ReactNode }) {
  const d = useNow();
  const h = d?.getHours() ?? 9;
  return (
    <div className="flex flex-wrap items-end justify-between gap-[14px]">
      <div>
        <p className="min-h-[20px] text-[13.5px] text-muted">
          {d?.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
          {line && d && <span className="font-semibold text-brand-700"> · {line}</span>}
        </p>
        <h1 className="font-display mt-[4px] text-[26px] leading-tight font-bold text-ink lg:text-[34px]">
          Good {h < 12 ? "morning" : h < 17 ? "afternoon" : "evening"}, {name.split(" ")[0]}
        </h1>
      </div>
      <div className="flex flex-wrap items-center gap-[10px]">{children}</div>
    </div>
  );
}

export function Pills<T extends string>({ value, options, onChange, label }: { value: T; options: readonly T[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="flex rounded-full bg-white p-[4px] ring-1 ring-line" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o} onClick={() => onChange(o)} aria-pressed={value === o} className={`h-[34px] rounded-full px-[15px] text-[13.5px] transition ${value === o ? "bg-navy-800 font-medium text-white" : "text-ink/65 hover:text-ink"}`}>
          {o}
        </button>
      ))}
    </div>
  );
}

export function Card({ id, title, note, action, children, className = "" }: { id?: string; title?: string; note?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`scroll-mt-[96px] rounded-[20px] bg-white p-[18px] ring-1 ring-line/80 lg:p-[22px] ${className}`}>
      {title && (
        <div className="mb-[14px] flex items-center justify-between gap-[10px]">
          <div className="flex min-w-0 flex-wrap items-center gap-x-[10px] gap-y-[4px]">
            <h2 className="text-[18px] font-semibold text-ink">{title}</h2>
            {note && <span className="rounded-full bg-page px-[10px] py-[3px] text-[12.5px] text-muted">{note}</span>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export const MoreLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <Link href={href} className="shrink-0 text-[13.5px] font-semibold text-brand-600 hover:underline">
    {children}
  </Link>
);

/** The top of every dashboard page but the first. */
export function PageTitle({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="mb-[18px] flex flex-wrap items-end justify-between gap-[12px]">
      <div>
        <h1 className="font-display text-[26px] leading-tight font-bold text-ink lg:text-[32px]">{title}</h1>
        {sub && <p className="mt-[4px] text-[14px] text-muted">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

/** Nothing here yet, and what to do about it. */
export function Nothing({ text, href, cta }: { text: string; href?: string; cta?: string }) {
  return (
    <div className="py-[26px] text-center">
      <p className="text-[14px] text-muted">{text}</p>
      {href && (
        <Link href={href} className="mt-[12px] inline-grid h-[40px] place-items-center rounded-full px-[18px] text-[14px] font-medium text-brand-700 ring-1 ring-brand-200 hover:bg-brand-50">
          {cta}
        </Link>
      )}
    </div>
  );
}

/** One number that matters, with the shape of the last few weeks beside it. */
export function Kpi({ icon: I, label, value, sub, trend, href }: { icon: Icon; label: string; value: string; sub?: string; trend?: number[]; href?: string }) {
  return (
    <div className={`@container relative min-w-0 rounded-[20px] bg-white p-[14px] ring-1 ring-line/80 lg:p-[20px] ${href ? "transition hover:ring-brand-400" : ""}`}>
      <div className="flex items-center gap-[10px] @max-[135px]:flex-col @max-[135px]:items-start">
        <span className="grid size-[36px] shrink-0 place-items-center rounded-[11px] bg-brand-50 text-brand-600">
          <I className="size-[18px]" strokeWidth={1.8} />
        </span>
        {href ? (
          <Link href={href} className="text-[13.5px] leading-tight text-muted after:absolute after:inset-0 after:rounded-[20px]">
            {label}
          </Link>
        ) : (
          <span className="text-[13.5px] leading-tight text-muted">{label}</span>
        )}
      </div>
      <div className="mt-[14px] flex items-end justify-between gap-[10px]">
        <div className="min-w-0">
          <div className="font-display text-[24px] leading-none font-bold whitespace-nowrap text-ink lg:text-[30px]">{value}</div>
          {sub && <div className="mt-[7px] text-[12.5px] text-muted">{sub}</div>}
        </div>
        {trend && <span className="@max-[170px]:hidden"><Spark data={trend} /></span>}
      </div>
    </div>
  );
}

/** A smooth line through every point that never dips below or rises above the values it joins. */
function curve(p: [number, number][]) {
  const m = p.slice(1).map(([x, y], i) => (y - p[i][1]) / (x - p[i][0]));
  const t = p.map((_, i) => (i === 0 ? m[0] : i === p.length - 1 ? m[i - 1] : m[i - 1] * m[i] <= 0 ? 0 : (2 * m[i - 1] * m[i]) / (m[i - 1] + m[i])));
  return p.reduce((d, [x, y], i) => {
    if (!i) return `M${x.toFixed(2)},${y.toFixed(2)}`;
    const [a, b] = p[i - 1];
    const h = (x - a) / 3;
    return `${d} C${(a + h).toFixed(2)},${(b + t[i - 1] * h).toFixed(2)} ${(x - h).toFixed(2)},${(y - t[i] * h).toFixed(2)} ${x.toFixed(2)},${y.toFixed(2)}`;
  }, "");
}

/** The fade under a line. */
const Fade = ({ id, from = 0.24 }: { id: string; from?: number }) => (
  <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
    <stop offset="0" stopColor="#1875e5" stopOpacity={from} />
    <stop offset="1" stopColor="#1875e5" stopOpacity="0" />
  </linearGradient>
);

function Spark({ data }: { data: number[] }) {
  const id = useId();
  const lo = Math.min(...data);
  const hi = Math.max(...data);
  const d = curve(data.map((v, i) => [1 + (i / (data.length - 1)) * 88, 32 - ((v - lo) / (hi - lo || 1)) * 28]));
  return (
    <svg viewBox="0 0 90 40" className="hidden h-[40px] w-[90px] shrink-0 sm:block" aria-hidden>
      <defs>
        <Fade id={id} from={0.2} />
      </defs>
      <path d={`${d} L89,40 L1,40 Z`} fill={`url(#${id})`} />
      <path d={d} fill="none" stroke="#1875e5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const H = 220;
/** A round number a little above the largest value, so the gridlines read cleanly. */
function ceil(v: number) {
  const p = 10 ** Math.floor(Math.log10(v || 1));
  return [1, 1.5, 2, 3, 4, 5, 6, 8, 10].map((m) => m * p).find((m) => m >= v)!;
}

/** This period against the one before. Point at the chart, or use the arrow keys, to read a day. */
export function TrendChart({ labels, now: a, before: b, names, unit }: { labels: string[]; now: number[]; before: number[]; names: [string, string]; unit: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const n = labels.length;
  const top = ceil(Math.max(...a, ...b));
  const x = (i: number) => (i / (n - 1)) * 100;
  const y = (v: number) => H - (v / top) * H;
  const line = (d: number[]) => curve(d.map((v, i) => [x(i), y(v)]));
  const id = useId();
  const every = Math.ceil(n / 7);
  const i = hover ?? n - 1;
  return (
    <div>
      <div className="flex gap-[18px] text-[13px] text-ink">
        <span className="flex items-center gap-[7px]"><i className="h-[3px] w-[16px] rounded-full bg-brand-600" /> {names[0]}</span>
        <span className="flex items-center gap-[7px]"><i className="h-[3px] w-[16px] rounded-full bg-[#a9bfdb]" /> {names[1]}</span>
      </div>
      <div className="mt-[14px] flex gap-[10px]">
        <div className="flex w-[30px] flex-col justify-between text-right text-[12px] leading-none text-muted tabular-nums" style={{ height: H }} aria-hidden>
          {[1, 0.5, 0].map((k) => (
            <span key={k}>{(top * k).toLocaleString("en-US")}</span>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <div
            className="relative touch-pan-y rounded-[4px] outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
            style={{ height: H }}
            tabIndex={0}
            role="img"
            aria-label={`${unit}: ${names[0]} ${a.reduce((s, v) => s + v, 0)}, ${names[1]} ${b.reduce((s, v) => s + v, 0)}. ${labels[i]}: ${a[i]} against ${b[i]}.`}
            onKeyDown={(e) => {
              const d = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
              if (d) setHover(Math.max(0, Math.min(n - 1, i + d)));
            }}
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setHover(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left) / r.width) * (n - 1)))));
            }}
            onPointerLeave={() => setHover(null)}
            onBlur={() => setHover(null)}
          >
            <svg viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden>
              {[0, 0.5, 1].map((k) => (
                <line key={k} x1="0" x2="100" y1={H * k} y2={H * k} stroke="#e3eaf3" strokeDasharray={k === 1 ? undefined : "3 4"} vectorEffect="non-scaling-stroke" />
              ))}
              <defs>
                <Fade id={id} />
              </defs>
              <path d={`${line(a)} L100,${H} L0,${H} Z`} fill={`url(#${id})`} />
              <path d={line(b)} fill="none" stroke="#a9bfdb" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              <path d={line(a)} fill="none" stroke="#1875e5" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            </svg>
            {n <= 12 && a.map((v, k) => <span key={k} className="pointer-events-none absolute size-[7px] -translate-1/2 rounded-full bg-brand-600 ring-2 ring-white" style={{ left: `${x(k)}%`, top: y(v) }} />)}
            {hover !== null && <span className="pointer-events-none absolute inset-y-0 w-px bg-brand-400/60" style={{ left: `${x(i)}%` }} />}
            <span className="pointer-events-none absolute size-[11px] -translate-1/2 rounded-full bg-brand-600 ring-2 ring-white" style={{ left: `${x(i)}%`, top: y(a[i]) }} />
            {hover !== null && (
              <div className="pointer-events-none absolute z-10 w-max -translate-x-1/2 -translate-y-full rounded-[10px] bg-navy-900 px-[12px] py-[8px] text-[12.5px] leading-[1.6] text-white" style={{ left: `${Math.min(84, Math.max(16, x(i)))}%`, top: Math.max(62, y(Math.max(a[i], b[i])) - 14) }}>
                <div className="text-white/70">{labels[i]}</div>
                <div className="tabular-nums"><b className="font-semibold">{a[i]}</b> {unit.toLowerCase()} · {b[i]} before</div>
              </div>
            )}
          </div>
          <div className="relative mt-[8px] h-[16px] text-[12px] leading-[16px] text-muted" aria-hidden>
            {labels.map((l, k) => k % every === 0 && (
              <span key={l} className={`absolute whitespace-nowrap ${k === 0 ? "" : k === n - 1 ? "-translate-x-full" : "-translate-x-1/2"}`} style={{ left: `${x(k)}%` }}>{l}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Small figures in one row under a chart. */
export function Stats({ items }: { items: [string, string][] }) {
  return (
    <dl className="mt-[18px] grid grid-cols-2 gap-x-[14px] gap-y-[14px] border-t border-line pt-[16px] sm:grid-cols-4 sm:divide-x sm:divide-line">
      {items.map(([l, v]) => (
        <div key={l} className="sm:pl-[16px] sm:first:pl-0">
          <dt className="text-[12.5px] text-muted">{l}</dt>
          <dd className="font-display mt-[3px] text-[19px] font-semibold text-ink">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Goal({ done, of, noun, chips = [] }: { done: number; of: number; noun: string; chips?: string[] }) {
  const p = Math.min(100, Math.round((done / of) * 100));
  return (
    <div className="flex items-center gap-[18px]">
      <div className="relative size-[104px] shrink-0">
        <svg viewBox="0 0 104 104" className="size-full -rotate-90" aria-hidden>
          <circle cx="52" cy="52" r="44" fill="none" stroke="#e3ecf8" strokeWidth="11" />
          <circle cx="52" cy="52" r="44" fill="none" stroke="#1875e5" strokeWidth="11" strokeLinecap="round" pathLength={100} strokeDasharray={`${p} 100`} />
        </svg>
        <span className="font-display absolute inset-0 grid place-items-center text-[23px] font-bold text-ink">{p}%</span>
      </div>
      <div className="min-w-0">
        <p className="text-[14px] leading-relaxed text-muted">
          <b className="font-display block text-[19px] font-semibold text-ink">{done} of {of}</b>
          {noun}
        </p>
        <div className="mt-[8px] flex flex-wrap gap-[6px]">
          {chips.map((c, i) => (
            <span key={c} className={`rounded-full px-[10px] py-[3px] text-[12.5px] font-medium ${i ? "bg-page text-ink/70" : "bg-brand-50 text-brand-700"}`}>{c}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

const HUES = ["#1875e5", "#f0a020", "#12a594", "#7c5ce0"];
/** Parts of a whole as one bar, every part named with its number. */
export function Split({ items }: { items: [string, number][] }) {
  const sum = items.reduce((s, [, v]) => s + v, 0);
  return (
    <div>
      <div className="flex h-[14px] gap-[2px] overflow-hidden rounded-[4px]" aria-hidden>
        {items.map(([l, v], i) => (
          <span key={l} title={`${l}: ${v}`} style={{ width: `${(v / sum) * 100}%`, background: HUES[i] }} />
        ))}
      </div>
      <ul className="mt-[14px] space-y-[9px] text-[14px]">
        {items.map(([l, v], i) => (
          <li key={l} className="flex items-center gap-[9px]">
            <i className="size-[9px] rounded-full" style={{ background: HUES[i] }} />
            <span className="flex-1 text-ink">{l}</span>
            <span className="text-muted tabular-nums">{Math.round((v / sum) * 100)}%</span>
            <b className="w-[34px] text-right font-semibold text-ink tabular-nums">{v}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

const TONES = {
  blue: ["bg-brand-500", "bg-brand-50 text-brand-700"],
  amber: ["bg-[#f0a020]", "bg-[#FFF3DC] text-[#8a5300]"],
  green: ["bg-[#16a34a]", "bg-[#e7f7ee] text-verified-dark"],
  red: ["bg-[#e5484d]", "bg-[#fdecec] text-[#b42318]"],
} as const;
export type Tone = keyof typeof TONES;

/** What happens when: a time, a coloured mark, what it is, and a word on the right. */
export function Timeline({ items }: { items: { time: string; title: string; sub: string; tag?: string; tone?: Tone; icon?: Icon }[] }) {
  return (
    <ul>
      {items.map(({ time, title, sub, tag, tone = "blue", icon: I }) => (
        <li key={time + title} className="flex items-center gap-[11px] border-t border-line py-[12px] first:border-0 first:pt-0 last:pb-0">
          <span className="w-[62px] shrink-0 text-[12.5px] text-muted tabular-nums">{time}</span>
          <i aria-hidden className={`h-[34px] w-[3px] shrink-0 rounded-full ${TONES[tone][0]}`} />
          {I && (
            <span className={`grid size-[34px] shrink-0 place-items-center rounded-[10px] max-sm:hidden ${TONES[tone][1]}`}>
              <I className="size-[16px]" strokeWidth={1.9} />
            </span>
          )}
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[14px] font-semibold text-ink">{title}</span>
            <span className="block truncate text-[13px] text-muted">{sub}</span>
          </span>
          {tag && <span className={`shrink-0 rounded-full px-[9px] py-[3px] text-[12px] font-medium ${TONES[tone][1]}`}>{tag}</span>}
        </li>
      ))}
    </ul>
  );
}

const TINTS = ["bg-brand-50 text-brand-700", "bg-[#e7f7ee] text-verified-dark", "bg-[#FFF3DC] text-[#8a5300]", "bg-[#f0ecfc] text-[#5b3fc0]"];
/** A person without a photo: their initials on a soft colour that stays the same everywhere. */
export function Initials({ name, className = "size-[34px] text-[12.5px]" }: { name: string; className?: string }) {
  const tint = TINTS[[...name].reduce((t, c) => t + c.charCodeAt(0), 0) % TINTS.length];
  return (
    <span aria-hidden className={`grid shrink-0 place-items-center rounded-full font-semibold ${tint} ${className}`}>
      {name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
    </span>
  );
}

/** People in order of one number, each with a bar so the gap between them shows. */
export function Ranking({ items, unit }: { items: { id: string; name: string; sub: string; photo?: string; value: number }[]; unit: string }) {
  const top = Math.max(...items.map((x) => x.value));
  return (
    <ul className="space-y-[14px]">
      {items.map((x) => (
        <li key={x.id} className="flex items-center gap-[12px]">
          {x.photo && (
            <span className="relative size-[40px] shrink-0 overflow-hidden rounded-full">
              <Image src={x.photo} alt="" fill sizes="40px" className="object-cover" />
            </span>
          )}
          <span className="min-w-0 flex-1">
            <span className="flex items-baseline justify-between gap-[10px]">
              <span className="truncate text-[14px] font-semibold text-ink">{x.name}</span>
              <span className="shrink-0 text-[13px] text-muted">
                <b className="font-semibold text-ink tabular-nums">{x.value}</b> {unit}
              </span>
            </span>
            <span className="mt-[7px] block h-[6px] rounded-full bg-[#e3ecf8]" aria-hidden>
              <span className="block h-full rounded-full bg-brand-600" style={{ width: `${(x.value / top) * 100}%` }} />
            </span>
            <span className="mt-[5px] block truncate text-[12.5px] text-muted">{x.sub}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

const GOOD = "bg-[#e7f7ee] text-verified-dark";
const WAIT = "bg-[#FFF3DC] text-[#8a5300]";
const BAD = "bg-[#fdecec] text-[#b42318]";
const CALM = "bg-brand-50 text-brand-700";
const STATUS: Record<string, string> = { Replied: GOOD, "Visit planned": CALM, "Offer made": "bg-[#f0ecfc] text-[#5b3fc0]", Live: GOOD, Verified: GOOD, Active: GOOD, Approved: GOOD, Available: GOOD, Paid: GOOD, Open: GOOD, Confirmed: GOOD, Published: GOOD, "In review": WAIT, Waiting: WAIT, New: WAIT, Due: WAIT, Draft: WAIT, Booked: CALM, Contacted: CALM, Visiting: CALM, Rejected: BAD, Blocked: BAD, Cancelled: BAD, Hidden: BAD, Overdue: BAD };
export const Status = ({ children }: { children: string }) => <span className={`inline-block rounded-full px-[10px] py-[3px] text-[12.5px] whitespace-nowrap ${STATUS[children] ?? "bg-page text-ink/70"}`}>{children}</span>;

/** Steady example numbers for charts until there is a server: the same every time, never random. */
export function sample(n: number, from: number, to: number, seed: number) {
  return Array.from({ length: n }, (_, i) => Math.round(from + ((to - from) * i) / (n - 1) + Math.sin(i * 1.7 + seed) * from * 0.28 + Math.cos(i * 0.9 + seed * 2) * from * 0.16));
}
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const PERIODS = ["Week", "Month", "Year"] as const;
export type Period = (typeof PERIODS)[number];
export function series(p: Period, base: number, seed: number) {
  const labels = p === "Week" ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] : p === "Month" ? Array.from({ length: 30 }, (_, i) => `Day ${i + 1}`) : MONTHS;
  const k = p === "Year" ? 26 : 1;
  return { labels, now: sample(labels.length, base * k, base * k * 1.7, seed), before: sample(labels.length, base * k * 0.8, base * k * 1.15, seed + 3), names: [`This ${p.toLowerCase()}`, `Last ${p.toLowerCase()}`] as [string, string] };
}
export const total = (d: number[]) => d.reduce((s, v) => s + v, 0);

/** Said once on each dashboard while the figures are examples. */
export const SampleNote = () => <p className="mt-[22px] text-center text-[12.5px] text-muted">Preview with example figures. Real numbers appear once the site is connected.</p>;
