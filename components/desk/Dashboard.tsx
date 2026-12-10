"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUp,
  CalendarDays,
  Check,
  CircleDollarSign,
  Clock3,
  Coins,
  Handshake,
  History,
  Layers,
  Phone,
  ScrollText,
  Sun,
  Moon,
  Users,
} from "lucide-react";
import { useEffect, useId, useMemo, useState, type CSSProperties } from "react";
import { AGENDA, COMMISSION_DAILY, TEAM, WA_FEED, member } from "@/lib/desk";
import { WhatsAppIcon } from "../icons";
import { useTween } from "../ui/useTween";
import { Dropdown } from "../ui/Dropdown";
import { useDesk } from "./store";

export const SMALL_BTN = "flex h-[32px] w-full items-center gap-[6px] rounded-[9px] border border-[#d9e1ec] bg-white px-[10px] text-left text-[12.5px] whitespace-nowrap text-ink transition hover:border-brand-400";

export function Dashboard() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  const hour = now?.getHours() ?? 9;
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="desk-page space-y-[14px] sm:space-y-[18px]">
      <div className="flex items-center gap-[12px] sm:gap-[14px]">
        {hour < 18 ? <Sun className="size-[34px] text-[#f5a623]" strokeWidth={1.6} /> : <Moon className="size-[30px] text-brand-600" strokeWidth={1.6} />}
        <div>
          <h1 className="text-[21px] font-bold text-ink sm:text-[26px]">{greet}, Ali</h1>
          <p className="text-[12.5px] text-muted sm:text-[14px]">{now ? now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short", year: "numeric" }) : " "} · Enclave Properties</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-[10px] sm:gap-[14px] lg:grid-cols-4">
        <Kpi icon={Layers} label="Active listings" value={120} delta={12} color="#1875e5" data={[60, 64, 62, 70, 74, 72, 80, 86, 90, 96, 104, 112, 120]} />
        <Kpi icon={Users} label="New leads" value={56} delta={18} color="#16a34a" data={[20, 24, 22, 28, 26, 33, 30, 36, 40, 38, 46, 50, 56]} />
        <Kpi icon={Handshake} label="Deals closed" value={14} delta={27} color="#7c3aed" data={[4, 5, 5, 6, 7, 6, 8, 9, 9, 11, 12, 13, 14]} />
        <Kpi icon={Coins} label="Commission" value={1140000} delta={35} color="#f59e0b" money data={[3, 4, 3.6, 5, 5.4, 6, 6.2, 7.4, 8, 8.6, 9.6, 10.4, 11.4]} />
      </div>

      <div className="grid grid-cols-1 gap-[14px] md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1.25fr)] [&>*:last-child]:md:col-span-2 [&>*:last-child]:xl:col-span-1">
        <Pipeline />
        <Today />
        <Reconfirm />
      </div>

      <div className="grid grid-cols-1 gap-[14px] md:grid-cols-2 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)] [&>*:first-child]:md:col-span-2 [&>*:first-child]:xl:col-span-1">
        <CommissionChart />
        <Leaderboard />
        <WhatsAppFeed />
      </div>
    </div>
  );
}

function Card({ title, icon: Icon, action, children, className = "" }: { title: string; icon: typeof Layers; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`desk-card flex flex-col p-[16px] ${className}`}>
      <div className="flex items-center gap-[10px]">
        <Icon className="size-[20px] text-brand-600" strokeWidth={1.8} />
        <h2 className="text-[16.5px] font-bold text-ink">{title}</h2>
        <div className="ml-auto">{action}</div>
      </div>
      <div className="mt-[12px] flex-1">{children}</div>
    </section>
  );
}

function Kpi({ icon: Icon, label, value, delta, color, data, money }: { icon: typeof Layers; label: string; value: number; delta: number; color: string; data: number[]; money?: boolean }) {
  const v = useTween(value, 1100);
  const gid = `spark-${useId().replace(/:/g, "")}`;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const pts = data.map((d, i) => [(i / (data.length - 1)) * 100, 36 - ((d - min) / (max - min || 1)) * 30] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
  return (
    <div className="desk-card group relative overflow-hidden p-[12px] sm:p-[16px]">
      <div className="flex flex-col items-start gap-[8px] sm:flex-row sm:gap-[12px]">
        <Icon className="mt-[2px] size-[22px] sm:size-[24px]" style={{ color }} strokeWidth={1.7} />
        <div className="min-w-0 max-w-full">
          <div className="text-[13px] font-semibold text-ink sm:text-[14.5px]">{label}</div>
          <div className="mt-[2px] truncate text-[19px] leading-tight font-bold text-ink tabular-nums sm:text-[26px]">{money ? `PKR ${Math.round(v).toLocaleString("en-IN")}` : Math.round(v)}</div>
          <div className="mt-[2px] flex items-center gap-[3px] text-[13px] font-bold text-verified">
            <ArrowUp className="size-[14px]" strokeWidth={2.6} /> +{delta}%<span className="ml-[4px] hidden font-normal text-muted sm:inline">vs last month</span>
          </div>
        </div>
      </div>
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="chart-reveal absolute right-[14px] bottom-[16px] h-[42px] w-[112px] max-sm:hidden" aria-hidden="true">
        <defs>
          <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={color} stopOpacity="0.28" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`${line} L100,40 L0,40 Z`} fill={`url(#${gid})`} />
        <path d={line} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

const FUNNEL = {
  "7": [38, 19, 8, 5],
  "30": [124, 56, 21, 18],
  "90": [341, 152, 61, 49],
} as const;
function Pipeline() {
  const [range, setRange] = useState<"7" | "30" | "90">("30");
  const [hover, setHover] = useState<number | null>(null);
  const vals = FUNNEL[range];
  const total = vals[0] + 95 * (range === "30" ? 1 : range === "7" ? 0.3 : 2.7);
  const labels = ["New", "Viewing", "Offer", "Closed"];
  const conv = (vals[3] / vals[0]) * 100;
  const tConv = useTween(conv, 600);
  const tTotal = useTween(total, 600);
  return (
    <Card
      title="Leads pipeline"
      icon={ScrollText}
      action={
        <Dropdown
          value={range}
          onChange={setRange}
          options={[
            { value: "7", label: "Last 7 days" },
            { value: "30", label: "Last 30 days" },
            { value: "90", label: "Last 90 days" },
          ]}
          className="w-[140px]"
          buttonClass={SMALL_BTN}
          align="right"
        />
      }
    >
      <div className="flex items-stretch gap-[14px]">
        <div className="flex flex-1 flex-col items-center gap-[4px]">
          {vals.map((v, i) => (
            <FunnelRow key={labels[i]} label={labels[i]} value={v} i={i} hovered={hover === i} onHover={setHover} rate={i ? (v / vals[i - 1]) * 100 : null} />
          ))}
        </div>
        <div className="flex w-[96px] shrink-0 flex-col justify-center sm:w-[104px] gap-[10px] rounded-[12px] bg-page p-[12px]">
          <div>
            <div className="text-[12.5px] text-muted">Total leads</div>
            <div className="text-[22px] font-bold text-ink tabular-nums">{Math.round(tTotal)}</div>
          </div>
          <div>
            <div className="text-[12.5px] text-muted">Conversion</div>
            <div className="mt-[2px] inline-flex rounded-[8px] bg-[#e7f7ee] px-[8px] py-[2px] text-[17px] font-bold text-verified-dark tabular-nums">{tConv.toFixed(1)}%</div>
          </div>
        </div>
      </div>
    </Card>
  );
}
function FunnelRow({ label, value, i, hovered, onHover, rate }: { label: string; value: number; i: number; hovered: boolean; onHover: (i: number | null) => void; rate: number | null }) {
  const v = useTween(value, 600);
  const widths = [100, 82, 66, 52];
  const fills = ["linear-gradient(90deg,#1d6fe0,#43a6f3)", "linear-gradient(90deg,#4a9af2,#7cc0f8)", "linear-gradient(90deg,#8fc3f7,#b5dafc)", "linear-gradient(90deg,#9ad9a9,#c4ecce)"];
  return (
    <div onMouseEnter={() => onHover(i)} onMouseLeave={() => onHover(null)} className="funnel-row relative" style={{ width: `${widths[i]}%`, background: fills[i], clipPath: "polygon(0 0,100% 0,94% 100%,6% 100%)", "--d": `${i * 90}ms` } as CSSProperties}>
      <div className={`py-[5px] text-center leading-tight ${i < 2 ? "text-white" : "text-ink"}`}>
        <div className="text-[12px] font-semibold opacity-90">{label}</div>
        <div className="text-[18px] font-bold tabular-nums">{Math.round(v)}</div>
      </div>
      {hovered && rate !== null && <span className="absolute top-1/2 left-[calc(100%+4px)] -translate-y-1/2 rounded-[6px] bg-ink px-[6px] py-[2px] text-[11px] font-semibold whitespace-nowrap text-white">{rate.toFixed(0)}% move on</span>}
    </div>
  );
}

function Today() {
  const [done, setDone] = useState<string[]>([]);
  const viewings = AGENDA.filter((a) => a.kind === "Viewing");
  const follow = AGENDA.filter((a) => a.kind === "Follow-up");
  return (
    <Card title="Today" icon={CalendarDays} action={<span className="text-[13px] text-muted">{viewings.length} viewings · {follow.length - done.length} follow-ups</span>}>
      <div className="text-[13.5px] font-bold text-ink">Viewings ({viewings.length})</div>
      <ul className="mt-[6px] space-y-[6px]">
        {viewings.map((a) => {
          const m = member(a.agent);
          return (
            <li key={a.time} className="flex items-center gap-[10px] rounded-[10px] px-[6px] py-[4px] hover:bg-page">
              <span className="w-[64px] text-[12.5px] text-muted tabular-nums">{a.time}</span>
              <span className="relative size-[28px] overflow-hidden rounded-full">
                <Image src={m.photo} alt={m.name} fill sizes="28px" className="object-cover" />
              </span>
              <span className="min-w-0 flex-1 truncate text-[13px] text-ink">
                <b className="font-semibold">{a.who}</b> <span className="text-muted">· {a.title}</span>
              </span>
              <CalendarDays className="size-[15px] text-brand-600" />
            </li>
          );
        })}
      </ul>
      <div className="mt-[10px] text-[13.5px] font-bold text-ink">Follow-ups ({follow.length - done.length})</div>
      <ul className="mt-[6px] space-y-[4px]">
        {follow.map((a) => {
          const on = done.includes(a.time);
          return (
            <li key={a.time}>
              <button onClick={() => setDone(on ? done.filter((x) => x !== a.time) : [...done, a.time])} className="flex w-full items-center gap-[10px] rounded-[10px] px-[6px] py-[5px] text-left hover:bg-page">
                <span className={`grid size-[18px] shrink-0 place-items-center rounded-[5px] border transition ${on ? "border-verified bg-verified text-white" : "border-[#c5d1e0]"}`}>{on && <Check className="size-[12px]" strokeWidth={3} />}</span>
                <span className={`flex-1 text-[13px] transition ${on ? "text-muted line-through" : "text-ink"}`}>
                  {a.title} · <b className="font-semibold">{a.who}</b>
                </span>
                <Phone className="size-[14px] text-brand-600" />
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function Reconfirm() {
  const { register, isStale, confirm, setStatus, staleCount, toast } = useDesk();
  const [leaving, setLeaving] = useState<string[]>([]);
  const stale = register.filter((r) => isStale(r) || leaving.includes(r.id)).slice(0, 4);
  const act = (id: string, kind: "keep" | "sold") => {
    setLeaving((l) => [...l, id]);
    window.setTimeout(() => {
      if (kind === "keep") confirm([id]);
      else setStatus(id, "Sold");
      setLeaving((l) => l.filter((x) => x !== id));
      toast(kind === "keep" ? "Re-confirmed · badge shows “Confirmed just now”" : "Marked as sold · removed from Zamulk");
    }, 380);
  };
  return (
    <Card
      title={`Needs re-confirmation (${staleCount})`}
      icon={History}
      action={
        <Link href="/desk/register?stale=1" className="flex items-center gap-[4px] text-[13px] font-semibold text-brand-600 hover:underline">
          View all <ArrowRight className="size-[14px]" />
        </Link>
      }
    >
      {stale.length === 0 ? (
        <div className="pop-in grid h-full place-items-center py-[30px] text-center text-[13.5px] text-muted">
          <span>
            <span className="mx-auto mb-[8px] grid size-[44px] place-items-center rounded-full bg-[#e7f7ee] text-verified">
              <Check className="size-[22px]" strokeWidth={3} />
            </span>
            Everything here is fresh.
          </span>
        </div>
      ) : (
        <ul className="space-y-[8px]">
          {stale.map((r) => (
            <li key={r.id} className={`reconfirm-row flex items-center gap-[10px] ${leaving.includes(r.id) ? "is-leaving" : ""}`}>
              <span className="relative h-[46px] w-[66px] shrink-0 overflow-hidden rounded-[8px]">
                <Image src={r.img} alt="" fill sizes="66px" className="object-cover" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13.5px] font-semibold text-ink">{r.name}</span>
                <span className="block truncate text-[12px] text-muted">
                  {r.sector}, {r.phase}
                </span>
              </span>
              <span className="text-center text-[11px] text-muted">
                Last confirmed
                <span className="mt-[1px] block rounded-[6px] bg-[#fff1e0] px-[6px] text-[11.5px] font-semibold text-[#c2410c]">{r.confirmedDays} days ago</span>
              </span>
              <button onClick={() => act(r.id, "keep")} className="flex h-[28px] items-center gap-[4px] rounded-[7px] border border-[#bfe6cd] bg-[#eefaf3] px-[8px] text-[11.5px] font-semibold whitespace-nowrap text-verified-dark transition hover:bg-[#dcf5e6]">
                <Check className="size-[12px]" strokeWidth={3} /> Still available
              </button>
              <button onClick={() => act(r.id, "sold")} className="h-[28px] rounded-[7px] border border-[#fcd0cc] bg-[#fff4f3] px-[9px] text-[11.5px] font-semibold text-[#c2410c] transition hover:bg-[#ffe7e4]">
                Sold
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function CommissionChart() {
  const [range, setRange] = useState("month");
  const [hover, setHover] = useState<number | null>(null);
  const data = useMemo(() => (range === "month" ? COMMISSION_DAILY : COMMISSION_DAILY.map((d, i) => Math.round(d * 0.82 + Math.sin(i) * 6))), [range]);
  const total = range === "month" ? 1_140_000 : 845_000;
  const t = useTween(total, 700);
  const W = 100;
  const H = 46;
  const max = 140;
  const pts = data.map((d, i) => [(i / (data.length - 1)) * W, H - (d / max) * H] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
  const cum = data.reduce<number[]>((a, d) => [...a, (a.at(-1) ?? 0) + d], []);
  return (
    <Card
      title="Commission this month"
      icon={CircleDollarSign}
      action={
        <Dropdown
          value={range}
          onChange={setRange}
          options={[
            { value: "month", label: "This month" },
            { value: "last", label: "Last month" },
          ]}
          className="w-[132px]"
          buttonClass={SMALL_BTN}
          align="right"
        />
      }
    >
      <div className="flex items-baseline gap-[10px]">
        <span className="text-[24px] font-bold text-ink tabular-nums">PKR {Math.round(t).toLocaleString("en-IN")}</span>
        <span className="flex items-center text-[13px] font-semibold text-verified">
          <ArrowUp className="size-[14px]" /> {range === "month" ? "+35%" : "+12%"} <span className="ml-[4px] font-normal text-muted">vs previous</span>
        </span>
      </div>
      <div className="relative mt-[10px] h-[170px]" onMouseLeave={() => setHover(null)}>
        <svg key={range} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="chart-reveal absolute inset-0 size-full overflow-visible">
          <defs>
            <linearGradient id="comm" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#1875e5" stopOpacity="0.28" />
              <stop offset="1" stopColor="#1875e5" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((g) => (
            <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} stroke="#e6edf6" strokeWidth="0.3" vectorEffect="non-scaling-stroke" />
          ))}
          <path key={range} d={`${line} L${W},${H} L0,${H} Z`} fill="url(#comm)" />
          <path key={`l-${range}`} d={line} fill="none" stroke="#1875e5" strokeWidth="2.2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        </svg>
        <div className="absolute inset-0 flex">
          {data.map((_, i) => (
            <span key={i} className="h-full flex-1" onMouseEnter={() => setHover(i)} />
          ))}
        </div>
        {hover !== null && (
          <>
            <span className="pointer-events-none absolute top-0 bottom-0 w-px bg-brand-400/60" style={{ left: `${pts[hover][0]}%` }} />
            <span className="pointer-events-none absolute size-[10px] -translate-1/2 rounded-full border-2 border-white bg-brand-600 shadow" style={{ left: `${pts[hover][0]}%`, top: `${(pts[hover][1] / H) * 100}%` }} />
            <span className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-[8px] bg-ink px-[8px] py-[5px] text-[11.5px] whitespace-nowrap text-white" style={{ left: `${Math.min(88, Math.max(12, pts[hover][0]))}%` }}>
              {hover + 1} {range === "month" ? "Dec" : "Nov"} · <b>PKR {(data[hover] * 1000).toLocaleString("en-IN")}</b>
              <span className="block text-white/65">Month to date {(cum[hover] / 1000).toFixed(2)}M</span>
            </span>
          </>
        )}
      </div>
      <div className="mt-[6px] flex justify-between text-[11.5px] text-muted">
        {["1", "8", "15", "22", "30"].map((d) => (
          <span key={d}>
            {d} {range === "month" ? "Dec" : "Nov"}
          </span>
        ))}
      </div>
    </Card>
  );
}

function Leaderboard() {
  const [by, setBy] = useState<"deals" | "reply">("deals");
  const rows = [...TEAM].sort((a, b) => (by === "deals" ? b.deals - a.deals : a.replyMins - b.replyMins));
  return (
    <Card
      title="Team leaderboard"
      icon={Users}
      action={
        <div className="relative grid h-[32px] grid-cols-2 rounded-[9px] bg-page p-[3px] text-[12px] font-semibold">
          <span className="seg-thumb absolute top-[3px] bottom-[3px] left-[3px] w-[calc(50%-3px)] rounded-[7px]" style={{ transform: by === "reply" ? "translateX(100%)" : "none" }} />
          <button onClick={() => setBy("deals")} className={`relative z-10 px-[10px] ${by === "deals" ? "text-white" : "text-ink/70"}`}>
            Deals
          </button>
          <button onClick={() => setBy("reply")} className={`relative z-10 px-[10px] ${by === "reply" ? "text-white" : "text-ink/70"}`}>
            Response
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-[28px_1fr_50px_64px] px-[6px] pb-[6px] text-[12px] text-muted">
        <span>#</span>
        <span>Team member</span>
        <span className="text-right">Deals</span>
        <span className="text-right">Reply</span>
      </div>
      <ul className="relative" style={{ height: rows.length * 46 }}>
        {TEAM.map((m) => {
          const rank = rows.findIndex((r) => r.id === m.id);
          return (
            <li key={m.id} className="absolute inset-x-0 grid h-[44px] grid-cols-[28px_1fr_50px_64px] items-center rounded-[10px] px-[6px] text-[13.5px] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] hover:bg-page" style={{ transform: `translateY(${rank * 46}px)` }}>
              <span className={`grid size-[22px] place-items-center rounded-full text-[11.5px] font-bold ${rank === 0 ? "bg-[#fff3cd] text-[#a16207]" : rank === 1 ? "bg-[#eef1f6] text-[#475569]" : rank === 2 ? "bg-[#fde7da] text-[#c2410c]" : "text-muted"}`}>{rank + 1}</span>
              <span className="flex items-center gap-[8px]">
                <span className="relative size-[30px] overflow-hidden rounded-full">
                  <Image src={m.photo} alt="" fill sizes="30px" className="object-cover" />
                </span>
                <span className="font-semibold text-ink">{m.name}</span>
              </span>
              <span className={`text-right tabular-nums ${by === "deals" ? "font-bold text-ink" : "text-ink/80"}`}>{m.deals}</span>
              <span className={`text-right tabular-nums ${by === "reply" ? "font-bold text-ink" : "text-ink/80"}`}>{m.replyMins} min</span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function WhatsAppFeed() {
  const [read, setRead] = useState<string[]>([]);
  const tints = ["#e7f0fd", "#e7f7ee", "#fdf0e4", "#efe9fd"];
  const ink = ["#1d4ed8", "#15803d", "#c2410c", "#6d28d9"];
  return (
    <Card
      title="Recent WhatsApp leads"
      icon={WhatsAppIcon as unknown as typeof Layers}
      action={
        <Link href="/desk/leads" className="flex items-center gap-[4px] text-[13px] font-semibold text-brand-600 hover:underline">
          View all <ArrowRight className="size-[14px]" />
        </Link>
      }
    >
      <ul className="space-y-[2px]">
        {WA_FEED.map((w, i) => {
          const unread = !read.includes(w.name);
          return (
            <li key={w.name}>
              <Link href="/desk/leads" onClick={() => setRead((r) => [...r, w.name])} className="flex gap-[10px] rounded-[10px] px-[6px] py-[7px] hover:bg-page">
                <span className="grid size-[36px] shrink-0 place-items-center rounded-full text-[12.5px] font-bold" style={{ background: tints[i], color: ink[i] }}>
                  {w.name
                    .split(" ")
                    .map((p) => p[0])
                    .join("")}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center text-[13.5px] font-semibold text-ink">
                    {w.name}
                    <span className="ml-auto flex items-center gap-[4px] text-[11.5px] font-normal text-muted">
                      <Clock3 className="size-[11px]" /> {w.ago}
                    </span>
                  </span>
                  <span className={`mt-[1px] flex items-center gap-[6px] text-[12.5px] ${unread ? "text-ink" : "text-muted"}`}>
                    <span className="line-clamp-1 flex-1">{w.msg}</span>
                    {unread && <span className="size-[8px] shrink-0 rounded-full bg-brand-600" />}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
