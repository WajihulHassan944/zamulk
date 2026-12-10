"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpDown,
  Building,
  Check,
  CheckCircle2,
  Clock3,
  Eye,
  FileText,
  Heart,
  Home,
  Layers,
  Lock,
  MapPin,
  Maximize,
  PencilLine,
  RotateCcw,
  Send,
  Users,
  Wallet,
} from "lucide-react";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { requests as seed, type WantedRequest } from "@/lib/wanted";
import { brokers } from "@/lib/agents";
import { WhatsAppIcon } from "../icons";
import { delay } from "../motion-utils";
import { Dropdown } from "../ui/Dropdown";
import { useTween } from "../ui/useTween";
import { MotionRoot, CountUp } from "../Motion";

const TYPES = [
  { value: "House", label: "House" },
  { value: "Apartment", label: "Apartment" },
  { value: "Plot", label: "Plot" },
  { value: "Commercial", label: "Commercial" },
] as const;
const SOCIETIES = [
  { value: "Bahria Town Phase 8", label: "Bahria Town Phase 8, Rawalpindi" },
  { value: "DHA Islamabad", label: "DHA Phase 2, Islamabad" },
  { value: "Gulberg", label: "Gulberg Greens, Islamabad" },
  { value: "Park View City", label: "Park View City, Islamabad" },
] as const;
const SIZES = [
  { value: "5 Marla", label: "5 Marla" },
  { value: "8 Marla", label: "8 Marla" },
  { value: "10 Marla", label: "10 Marla" },
  { value: "1 Kanal", label: "1 Kanal" },
] as const;
const MUST = ["Corner", "Park facing", "Gas", "Near mosque"];
const BUY_STEPS = [5_000_000, 7_500_000, 10_000_000, 15_000_000, 18_000_000, 22_000_000, 30_000_000, 50_000_000];
const RENT_STEPS = [40_000, 60_000, 80_000, 100_000, 150_000, 200_000, 300_000, 500_000];

const fmt = (n: number) => (n >= 10_000_000 ? `${(n / 10_000_000).toFixed(1).replace(/\.0$/, "")} Cr` : n >= 100_000 ? `${(n / 100_000).toFixed(1).replace(/\.0$/, "")} Lakh` : `${Math.round(n / 1000)}K`);

export function WantedPage() {
  const [purpose, setPurpose] = useState<"BUY" | "RENT">("BUY");
  const [type, setType] = useState<(typeof TYPES)[number]["value"]>("House");
  const [society, setSociety] = useState<(typeof SOCIETIES)[number]["value"]>("Bahria Town Phase 8");
  const [size, setSize] = useState<(typeof SIZES)[number]["value"]>("10 Marla");
  const [budget, setBudget] = useState<[number, number]>([4, 5]);
  const [must, setMust] = useState<string[]>(["Corner", "Park facing"]);
  const [phase, setPhase] = useState<"compose" | "sending" | "sent">("compose");
  const [board, setBoard] = useState<WantedRequest[]>(seed);
  const [tab, setTab] = useState<"all" | "BUY" | "RENT">("all");
  const [sort, setSort] = useState("new");
  const [saved, setSaved] = useState<string[]>([]);
  const [responded, setResponded] = useState<string[]>([]);

  const steps = purpose === "BUY" ? BUY_STEPS : RENT_STEPS;
  const budgetText = `PKR ${fmt(steps[budget[0]])} – ${fmt(steps[budget[1]])}${purpose === "RENT" ? " / month" : ""}`;
  const title = `${size} ${type.toLowerCase()} in ${society}`;
  const agents = useMemo(() => {
    // Wider budgets reach more agents; every must-have and a less active area narrows the pool.
    const n = 22 + (budget[1] - budget[0]) * 3 - must.length * 2 - (society === "Bahria Town Phase 8" ? 0 : 5) - (type === "House" ? 0 : 4) - (purpose === "RENT" ? 3 : 0);
    return Math.max(6, n);
  }, [must, budget, society, type, purpose]);
  const shownAgents = useTween(agents, 500);

  useEffect(() => {
    if (phase !== "sending") return;
    const t = window.setTimeout(() => {
      setPhase("sent");
      setBoard((b) => [
        {
          id: `mine-${Date.now()}`,
          initials: "YOU",
          tint: "#1875e5",
          purpose,
          title: `${size} ${type.toLowerCase()} in ${society}`,
          budget: budgetText,
          place: SOCIETIES.find((s) => s.value === society)!.label,
          tags: must,
          ago: "Just now",
          responses: 0,
          mine: true,
        },
        ...b.filter((x) => !x.mine),
      ]);
    }, 1900);
    return () => clearTimeout(t);
  }, [phase, purpose, size, type, society, budgetText, must]);

  const list = board.filter((r) => tab === "all" || r.purpose === tab);
  const sorted = sort === "offers" ? [...list].sort((a, b) => b.responses - a.responses) : list;
  const toggle = (arr: string[], set: (v: string[]) => void, v: string) => set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const pct = (i: number) => (i / (steps.length - 1)) * 100;

  return (
    <main className="pb-[30px]">
      <section className="relative overflow-hidden bg-[linear-gradient(180deg,#eaf3fe_0%,#f5f8fc_100%)]">
        <div className="relative mx-auto grid max-w-[1440px] grid-cols-1 gap-[24px] px-[14px] pt-[26px] pb-[30px] sm:px-[32px] xl:grid-cols-[1fr_760px] xl:gap-[30px] xl:px-[44px] xl:pt-[34px] xl:pb-[40px] min-[1400px]:grid-cols-[1fr_820px]">
          {/* Left copy */}
          <div className="relative">
            <div className="hero-rise flex items-center gap-[10px] text-[12px] font-bold tracking-[0.16em] text-brand-600">
              <span className="h-[2px] w-[26px] rounded bg-brand-600" /> WANTED REQUESTS
            </div>
            <h1 className="font-display mt-[12px] text-[28px] leading-[1.1] font-extrabold text-ink sm:text-[34px] xl:text-[38px]">
              <span className="mask-line">
                <span>Tell us what you need.</span>
              </span>
              <span className="mask-line">
                <span className="text-brand-600" style={{ animationDelay: "0.1s" }}>
                  Verified agents come to you.
                </span>
              </span>
            </h1>
            <p className="hero-rise mt-[12px] max-w-[440px] text-[14px] lg:text-[15px] leading-relaxed text-[#3d4b60]" style={{ animationDelay: "0.25s" }}>
              Post your property requirement and get real, verified options from trusted agents, quickly and directly on WhatsApp.
            </p>
            <ol className="mt-[20px] space-y-[14px]">
              {[
                [PencilLine, "Post in 60 seconds", "Tell us what you’re looking for."],
                [Users, "Agents with matching homes reply", "Get relevant, verified options."],
                [WhatsAppIcon, "Compare offers on WhatsApp", "Choose the best deal, at your pace."],
              ].map(([Icon, t, s], i) => {
                const I = Icon as typeof Users;
                return (
                  <li key={t as string} className="hero-rise flex items-center gap-[14px]" style={{ animationDelay: `${0.35 + i * 0.1}s` }}>
                    <span className={`grid size-[44px] place-items-center rounded-full bg-white shadow-soft ${i === 2 ? "text-[#1faa53]" : "text-brand-600"}`}>
                      <I className="size-[20px]" />
                    </span>
                    <span>
                      <span className="block text-[15px] font-bold text-ink">{t as string}</span>
                      <span className="block text-[13px] text-muted">{s as string}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
            <Image src="/img/uor-villa.png" alt="" width={760} height={534} className="hero-settle pointer-events-none absolute -bottom-[46px] left-[150px] hidden w-[250px] opacity-90 xl:block" />
          </div>

          {/* Composer */}
          <div id="post" className="hero-rise card relative grid scroll-mt-[110px] grid-cols-1 gap-[20px] p-[16px] md:grid-cols-[1fr_300px] md:p-[22px] lg:grid-cols-[1fr_330px] lg:gap-[22px]" style={{ animationDelay: "0.2s" }}>
            <div>
              <div className="flex items-center gap-[10px]">
                <PencilLine className="size-[20px] text-brand-600" />
                <h2 className="text-[19px] font-bold text-ink">Compose your request</h2>
              </div>
              <Label>Purpose</Label>
              <div className="relative grid h-[40px] grid-cols-2 rounded-[10px] bg-page p-[3px]">
                <span className="seg-thumb absolute top-[3px] bottom-[3px] left-[3px] w-[calc(50%-3px)] rounded-[8px]" style={{ transform: purpose === "RENT" ? "translateX(100%)" : "none" }} />
                {(["BUY", "RENT"] as const).map((p) => (
                  <button
                    key={p}
                    disabled={phase !== "compose"}
                    onClick={() => {
                      setPurpose(p);
                      setBudget(p === "BUY" ? [4, 5] : [3, 5]);
                    }}
                    className={`relative z-10 flex items-center justify-center gap-[6px] text-[13.5px] font-semibold capitalize transition-colors ${purpose === p ? "text-white" : "text-ink/80"}`}
                  >
                    {p === "BUY" ? <Home className="size-[15px]" /> : <Building className="size-[15px]" />} {p.toLowerCase()}
                  </button>
                ))}
              </div>
              <Label>Property type</Label>
              <Dropdown value={type} options={TYPES} onChange={setType} icon={<Home className="size-[15px]" />} />
              <Label>Society / Location</Label>
              <Dropdown value={society} options={SOCIETIES} onChange={setSociety} icon={<MapPin className="size-[15px]" />} />
              <Label>{purpose === "BUY" ? "Budget (PKR)" : "Rent (PKR / month)"}</Label>
              <div className="relative pt-[28px]">
                <span className="budget-bubble" style={{ left: `${(pct(budget[0]) + pct(budget[1])) / 2}%` }}>
                  {fmt(steps[budget[0]])} – {fmt(steps[budget[1]])}
                </span>
                <div className="dual-range relative h-[22px]">
                  <span className="absolute top-1/2 right-0 left-0 h-[3px] -translate-y-1/2 rounded-full bg-[#dfe8f4]" />
                  <span className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-brand-600" style={{ left: `${pct(budget[0])}%`, right: `${100 - pct(budget[1])}%` }} />
                  <input type="range" min={0} max={steps.length - 1} value={budget[0]} aria-label="Minimum budget" onChange={(e) => setBudget([Math.min(+e.target.value, budget[1] - 1), budget[1]])} />
                  <input type="range" min={0} max={steps.length - 1} value={budget[1]} aria-label="Maximum budget" onChange={(e) => setBudget([budget[0], Math.max(+e.target.value, budget[0] + 1)])} />
                </div>
                <div className="mt-[2px] flex justify-between text-[11.5px] text-muted">
                  <span>PKR {fmt(steps[0])}</span>
                  <span>PKR {fmt(steps[steps.length - 1])}</span>
                </div>
              </div>
              <Label>Size</Label>
              <Dropdown value={size} options={SIZES} onChange={setSize} icon={<Maximize className="size-[14px]" />} />
              <Label>Must-haves (optional)</Label>
              <div className="flex flex-wrap gap-[6px]">
                {MUST.map((m) => (
                  <button key={m} onClick={() => toggle(must, setMust, m)} aria-pressed={must.includes(m)} className={`chip !h-[30px] !px-[10px] !text-[12.5px] ${must.includes(m) ? "is-solid" : ""}`}>
                    {must.includes(m) && <Check className="size-[12px]" strokeWidth={3} />} {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Live preview */}
            <div className="flex min-w-0 flex-col border-t border-line pt-[18px] md:border-t-0 md:border-l md:pt-0 md:pl-[22px]">
              <div className="flex items-center justify-between text-[13px] font-semibold text-ink">
                Live request preview <Eye className="size-[15px] text-brand-600" />
              </div>
              <div className={`ticket mt-[10px] ${phase === "sent" ? "is-sent" : ""}`}>
                <div className="flex items-center gap-[10px]">
                  <span className="grid size-[34px] place-items-center rounded-full bg-brand-50 text-[12px] font-bold text-brand-700">YOU</span>
                  <span key={purpose} className="tick-in rounded-[7px] border border-brand-200 bg-brand-50 px-[8px] py-[2px] text-[11.5px] font-bold text-brand-700">
                    Looking to {purpose}
                  </span>
                </div>
                <h3 key={title} className="tick-in mt-[12px] text-[17px] leading-snug font-bold text-ink">
                  {title}
                </h3>
                <div key={budgetText} className="tick-in mt-[8px] flex items-center gap-[7px] text-[13px] text-ink">
                  <Wallet className="size-[15px] text-brand-600" /> {budgetText}
                </div>
                <div className="mt-[4px] flex items-center gap-[7px] text-[13px] text-ink">
                  <Layers className="size-[15px] text-brand-600" /> Size: {size}
                </div>
                <div className="mt-[10px] flex min-h-[28px] flex-wrap gap-[6px]">
                  {must.map((m) => (
                    <span key={m} className="tick-in rounded-[7px] border border-line bg-white px-[8px] py-[2px] text-[12px] text-ink">
                      {m}
                    </span>
                  ))}
                </div>
                <span className="ticket-stamp" aria-hidden="true">
                  <CheckCircle2 className="size-[16px]" /> Posted
                </span>
              </div>

              <p className="mt-[12px] flex items-start gap-[8px] text-[12.5px] leading-snug text-muted">
                <Lock className="mt-[1px] size-[14px] shrink-0 text-brand-600" /> Your number stays private. Agents see your request, and you choose whom to reply to on WhatsApp.
              </p>
              <div className="mt-auto pt-[14px]">
                {phase === "sent" ? (
                  <div className="pop-in rounded-[14px] border border-[#cfeedd] bg-[#eefaf3] p-[14px]">
                    <div className="flex items-center gap-[8px] text-[14.5px] font-bold text-verified-dark">
                      <CheckCircle2 className="size-[18px]" /> Sent to {agents} verified agents
                    </div>
                    <p className="mt-[4px] text-[12.5px] text-ink/80">Average first reply 14 min. Offers will arrive on WhatsApp.</p>
                    <button onClick={() => setPhase("compose")} className="mt-[8px] flex items-center gap-[6px] text-[12.5px] font-semibold text-brand-600 hover:underline">
                      <RotateCcw className="size-[13px]" /> Post another request
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-[12px]">
                      <div>
                        <div className="text-[14px] font-semibold text-ink">
                          Matching agents: <span className="font-display text-[24px] font-extrabold text-brand-600 tabular-nums">{Math.round(shownAgents)}</span>
                        </div>
                        <div className="text-[12.5px] text-muted">Ready to send your request?</div>
                      </div>
                      <Radar active={phase === "sending"} />
                    </div>
                    <button onClick={() => setPhase("sending")} disabled={phase === "sending"} className="btn-primary mt-[12px] flex h-[46px] w-full items-center justify-center gap-[8px] rounded-[11px] text-[15px] font-semibold">
                      {phase === "sending" ? (
                        <>Notifying agents…</>
                      ) : (
                        <>
                          <Send className="size-[16px]" /> Post request
                        </>
                      )}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <div className="border-y border-line bg-white/70">
        <div className="swipe-row mx-auto flex h-[56px] max-w-[1100px] items-center gap-[22px] overflow-x-auto px-[16px] text-[13.5px] whitespace-nowrap text-ink lg:h-[64px] lg:justify-between lg:gap-0 lg:px-0 lg:text-[15px] [&>span]:shrink-0">
          <span className="flex items-center gap-[10px]">
            <FileText className="size-[22px] text-brand-600" strokeWidth={1.8} /> <b><CountUp to={1920} /></b> open requests
          </span>
          <span className="hidden h-[26px] w-px bg-line lg:block" />
          <span className="flex items-center gap-[10px]">
            <Layers className="size-[22px] text-brand-600" strokeWidth={1.8} /> <b><CountUp to={74} suffix="%" /></b> get 3+ offers in 24h
          </span>
          <span className="hidden h-[26px] w-px bg-line lg:block" />
          <span className="flex items-center gap-[10px]">
            <Clock3 className="size-[22px] text-brand-600" strokeWidth={1.8} /> avg. first reply <b>14 min</b>
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-[14px] sm:px-[24px] lg:px-[30px]">
        <div className="mt-[22px] flex flex-wrap items-center gap-[8px] lg:mt-[24px] lg:gap-[10px] xl:flex-nowrap">
          {(
            [
              ["all", "All (1,920)"],
              ["BUY", "Buy (1,178)"],
              ["RENT", "Rent (742)"],
            ] as const
          ).map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)} aria-pressed={tab === id} className={`h-[40px] rounded-[11px] border px-[12px] text-[13px] font-semibold whitespace-nowrap transition-colors duration-300 sm:px-[18px] sm:text-[14px] lg:h-[42px] ${tab === id ? "border-transparent bg-brand-600 text-white shadow-[0_8px_18px_-10px_rgb(24_117_229/0.9)]" : "border-line bg-white text-ink hover:border-brand-400"}`}>
              {label}
            </button>
          ))}
          <Dropdown value="all" options={[{ value: "all", label: "All cities / societies" }]} onChange={() => {}} icon={<MapPin className="size-[15px]" />} className="w-full sm:w-[230px] xl:ml-auto" />
          <Dropdown value="any" options={[{ value: "any", label: "Any budget" }]} onChange={() => {}} icon={<Wallet className="size-[15px]" />} className="min-w-0 flex-1 sm:w-[180px] sm:flex-none" />
          <Dropdown
            value={sort}
            onChange={setSort}
            options={[
              { value: "new", label: "Newest" },
              { value: "offers", label: "Most offers" },
            ]}
            prefix="Sort by:"
            icon={<ArrowUpDown className="size-[15px]" />}
            className="min-w-0 flex-1 sm:w-[200px] sm:flex-none"
            align="right"
          />
        </div>

        <div key={`${tab}-${sort}`} className="mt-[18px] grid grid-cols-1 gap-[14px] md:grid-cols-2 lg:gap-[18px] xl:grid-cols-3">
          {sorted.map((r, i) => (
            <article key={r.id} className={`project-card card hover-lift flex flex-col p-[18px] ${r.mine ? "request--mine" : ""}`} style={delay(Math.min(i, 8) * 50)}>
              <div className="flex items-start gap-[10px]">
                <span className="grid size-[36px] shrink-0 place-items-center rounded-full text-[12px] font-bold text-white" style={{ background: r.tint }}>
                  {r.initials}
                </span>
                <div className="flex flex-wrap gap-[6px]">
                  <span className={`rounded-[7px] border px-[8px] py-[2px] text-[11.5px] font-bold ${r.purpose === "BUY" ? "border-brand-200 bg-brand-50 text-brand-700" : "border-[#bde9cf] bg-[#eefaf3] text-verified-dark"}`}>
                    Looking to {r.purpose}
                  </span>
                  {r.flag && (
                    <span className={`rounded-[7px] px-[8px] py-[2px] text-[11.5px] font-semibold ${r.flag.tone === "urgent" ? "bg-[#fdecec] text-[#c2410c]" : "bg-[#fff4d6] text-[#8a5a00]"}`}>{r.flag.text}</span>
                  )}
                  {r.mine && <span className="rounded-[7px] bg-brand-600 px-[8px] py-[2px] text-[11.5px] font-semibold text-white">Your request</span>}
                </div>
                <span className="ml-auto shrink-0 text-[12px] text-muted">{r.ago}</span>
              </div>
              <h3 className="mt-[12px] text-[17px] font-bold text-ink">{r.title}</h3>
              <div className="mt-[6px] flex flex-wrap items-center gap-x-[14px] gap-y-[4px] text-[13px] text-ink">
                <span className="flex items-center gap-[6px] font-semibold">
                  <Wallet className="size-[14px] text-brand-600" /> {r.budget}
                </span>
                <span className="flex items-center gap-[5px] text-muted">
                  <MapPin className="size-[14px]" /> {r.place}
                </span>
              </div>
              <div className="mt-[10px] flex flex-wrap gap-[6px]">
                {r.tags.map((t) => (
                  <span key={t} className="rounded-[7px] border border-line bg-white px-[8px] py-[2px] text-[12px] text-ink">
                    {t}
                  </span>
                ))}
              </div>
              <div className="mt-[12px] flex items-center gap-[10px]">
                {r.responses > 0 ? (
                  <>
                    <div className="flex -space-x-[8px]">
                      {brokers.slice(i % 3, (i % 3) + 4).map((b) => (
                        <span key={b.id} className="relative size-[26px] overflow-hidden rounded-full ring-2 ring-white">
                          <Image src={b.photo} alt="" fill sizes="26px" className="object-cover" />
                        </span>
                      ))}
                    </div>
                    <span className="text-[12.5px] text-muted">{r.responses + (responded.includes(r.id) ? 1 : 0)} agents responded</span>
                  </>
                ) : (
                  <span className="flex items-center gap-[7px] text-[12.5px] font-medium text-brand-700">
                    <span className="live-dot !bg-brand-500" /> Agents are reviewing your request…
                  </span>
                )}
              </div>
              <div className="mt-auto flex gap-[10px] pt-[14px]">
                <button onClick={() => toggle(saved, setSaved, r.id)} aria-pressed={saved.includes(r.id)} className="flex h-[38px] items-center gap-[6px] rounded-[10px] border border-line px-[12px] text-[13px] font-semibold text-ink transition hover:border-brand-400">
                  <Heart key={String(saved.includes(r.id))} className={`size-[15px] ${saved.includes(r.id) ? "heart-pop fill-[#ff4d6d] text-[#ff4d6d]" : ""}`} /> Save
                </button>
                {r.mine ? (
                  <button className="flex h-[38px] flex-1 items-center justify-center gap-[7px] rounded-[10px] border border-brand-200 text-[13px] font-semibold text-brand-600">
                    <Eye className="size-[15px]" /> Track responses
                  </button>
                ) : responded.includes(r.id) ? (
                  <span className="pop-in flex h-[38px] flex-1 items-center justify-center gap-[7px] rounded-[10px] bg-[#eefaf3] text-[13px] font-semibold text-verified-dark">
                    <CheckCircle2 className="size-[15px]" /> Listing sent
                  </span>
                ) : (
                  <button onClick={() => setResponded((x) => [...x, r.id])} className="btn-primary flex h-[38px] flex-1 items-center justify-center gap-[7px] rounded-[10px] text-[13px] font-semibold">
                    Respond with a listing <ArrowRight className="size-[15px]" />
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>

        <section data-reveal className="studio relative mt-[30px] flex flex-col items-start gap-[20px] overflow-hidden rounded-[20px] px-[18px] py-[24px] text-white sm:px-[32px] xl:h-[170px] xl:flex-row xl:items-center xl:rounded-[22px] xl:px-[44px] xl:py-0">
          <div className="relative w-full xl:w-[560px] min-[1400px]:w-[620px]">
            <h2 className="font-display text-[24px] font-extrabold xl:text-[30px]">Are you an agent?</h2>
            <p className="mt-[6px] text-[14px] text-white/80 xl:text-[15px]">See new wanted requests in your area first, respond with matching listings and win more clients.</p>
            <Link href="/broker-desk" className="btn-primary mt-[14px] inline-flex h-[42px] items-center gap-[8px] rounded-[11px] px-[20px] text-[14px] font-semibold">
              Join Broker Desk <ArrowRight className="size-[16px]" />
            </Link>
          </div>
          <div className="grid w-full grid-cols-3 gap-[8px] xl:absolute xl:top-[24px] xl:right-[44px] xl:flex xl:w-auto xl:gap-[12px]">
            {[
              ["New requests", 28, "+12%"],
              ["Your responses", 14, "+27%"],
              ["Won clients", 6, "+50%"],
            ].map(([l, v, d], i) => (
              <div key={l as string} className="child-up min-w-0 rounded-[14px] border border-white/15 bg-white/[0.08] p-[10px] backdrop-blur sm:p-[14px] xl:w-[150px]" style={delay(200 + i * 100)}>
                <div className="text-[12px] text-white/70">{l as string}</div>
                <div className="font-display mt-[2px] text-[22px] font-extrabold sm:text-[28px]">
                  <CountUp to={v as number} />
                </div>
                <div className="text-[12px] font-semibold text-[#6ee7a8]">↑ {d as string}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
      <MotionRoot />
    </main>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <div className="mt-[12px] mb-[5px] text-[12.5px] font-semibold text-ink">{children}</div>;
}

/** Radar dish: idle rings; while sending, a sweep plus agent avatars blinking in around it. */
function Radar({ active }: { active: boolean }) {
  return (
    <div className={`radar ml-auto ${active ? "is-active" : ""}`} aria-hidden="true">
      <span className="radar-ring" />
      <span className="radar-ring" />
      <span className="radar-sweep" />
      <span className="radar-core">
        <Users className="size-[18px]" />
      </span>
      {active &&
        brokers.slice(0, 5).map((b, i) => {
          const a = (i / 5) * Math.PI * 2 - 0.6;
          return (
            <span
              key={b.id}
              className="radar-dot"
              style={{ left: `${50 + Math.cos(a) * 44}%`, top: `${50 + Math.sin(a) * 44}%`, animationDelay: `${200 + i * 260}ms` } as CSSProperties}
            >
              <Image src={b.photo} alt="" fill sizes="22px" className="object-cover" />
            </span>
          );
        })}
    </div>
  );
}
