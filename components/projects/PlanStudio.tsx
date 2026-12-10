"use client";

import Image from "next/image";
import { CalendarCheck, CalendarDays, ChevronDown, KeyRound } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { projects } from "@/lib/projects";
import { WhatsAppIcon } from "../icons";
import { useTween } from "../ui/useTween";

const pkr = (n: number) => "PKR " + Math.round(n).toLocaleString("en-IN");
const lakh = (n: number) => (n >= 10_000_000 ? `PKR ${(n / 10_000_000).toFixed(2)} Crore` : `PKR ${(n / 100_000).toFixed(2)} Lakh`);

/**
 * Payment Plan Studio: pick a project, unit, down payment, length and cadence.
 * The instalment timeline re-deals its bars on every change; hovering a bar names its due date and amount.
 */
export function PlanStudio() {
  const [pid, setPid] = useState(projects[3].id);
  const project = projects.find((p) => p.id === pid)!;
  const [unit, setUnit] = useState(0);
  const [down, setDown] = useState(25);
  const [years, setYears] = useState(3);
  const [mode, setMode] = useState<"monthly" | "quarterly">("monthly");
  const [hover, setHover] = useState<number | null>(null);
  const [pickOpen, setPickOpen] = useState(false);
  const picker = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!pickOpen) return;
    const close = (e: PointerEvent) => !picker.current?.contains(e.target as Node) && setPickOpen(false);
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [pickOpen]);

  const price = project.plans[Math.min(unit, project.plans.length - 1)].price;
  const plan = useMemo(() => {
    const booking = 5;
    const possession = 5;
    const confirmation = down - booking;
    const instPct = 100 - down - possession;
    const n = years * (mode === "monthly" ? 12 : 4);
    return { booking, confirmation, possession, instPct, n, each: (price * instPct) / 100 / n };
  }, [down, years, mode, price]);
  const each = useTween(plan.each, 420);
  const key = `${pid}-${unit}-${years}-${mode}`;

  const dueLabel = (i: number) => {
    const d = new Date(2027, 0, 1);
    d.setMonth(d.getMonth() + (mode === "monthly" ? i + 2 : (i + 1) * 3 + 1));
    return d.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
  };

  return (
    <section id="payment-plan" data-reveal className="studio relative mt-[30px] overflow-hidden rounded-[20px] px-[16px] pt-[22px] pb-[18px] text-white sm:px-[24px] lg:mt-[34px] lg:rounded-[22px] lg:px-[34px] lg:pt-[28px] lg:pb-[26px]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_120%_at_85%_0%,rgba(67,179,243,0.35),transparent_60%),radial-gradient(60%_90%_at_0%_100%,rgba(24,117,229,0.35),transparent_60%)]" />
      <div className="relative">
        <div className="text-[12px] font-bold tracking-[0.16em] text-[#7cc4ff]">PAYMENT PLAN STUDIO</div>
        <h2 className="font-display mt-[6px] text-[24px] leading-tight font-extrabold lg:text-[32px]">Plan your investment, your way.</h2>
        <p className="mt-[4px] text-[14.5px] text-white/75">Explore flexible, transparent payment plans for top projects.</p>

        <div className="mt-[20px] grid grid-cols-1 gap-[14px] md:grid-cols-2 lg:gap-[16px] xl:grid-cols-[300px_1fr_300px]">
          {/* Project + unit */}
          <div className="rounded-[16px] bg-white p-[16px] text-ink">
            <div className="text-[12.5px] font-semibold">Project</div>
            <div ref={picker} className="relative mt-[6px]">
              <button onClick={() => setPickOpen((o) => !o)} aria-expanded={pickOpen} className="flex w-full items-center gap-[10px] rounded-[11px] border border-[#d9e1ec] p-[6px] pr-[10px] text-left transition hover:border-brand-400">
                <span className="relative h-[38px] w-[52px] shrink-0 overflow-hidden rounded-[7px]">
                  <Image src={project.img} alt="" fill sizes="52px" className="object-cover" />
                </span>
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block truncate text-[13.5px] font-semibold">{project.name}</span>
                  <span className="block truncate text-[12px] text-muted">{project.location}</span>
                </span>
                <ChevronDown className={`size-[16px] transition-transform ${pickOpen ? "rotate-180" : ""}`} />
              </button>
              {pickOpen && (
                <ul className="pop-in absolute top-[calc(100%+6px)] right-0 left-0 z-30 max-h-[260px] overflow-auto rounded-[12px] border border-line bg-white p-[5px] shadow-float">
                  {projects.map((p) => (
                    <li key={p.id}>
                      <button
                        onClick={() => {
                          setPid(p.id);
                          setUnit(0);
                          setDown(Math.max(p.downPct, 10));
                          setYears(p.years);
                          setPickOpen(false);
                        }}
                        className={`flex w-full items-center gap-[10px] rounded-[8px] p-[5px] text-left transition hover:bg-page ${p.id === pid ? "bg-brand-50" : ""}`}
                      >
                        <span className="relative h-[30px] w-[42px] shrink-0 overflow-hidden rounded-[6px]">
                          <Image src={p.img} alt="" fill sizes="42px" className="object-cover" />
                        </span>
                        <span className="min-w-0 leading-tight">
                          <span className="block truncate text-[13px] font-semibold">{p.name}</span>
                          <span className="block text-[11.5px] text-muted">{p.city}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="mt-[14px] text-[12.5px] font-semibold">Unit type</div>
            <div className="mt-[6px] flex flex-wrap gap-[6px]">
              {project.plans.map((u, i) => (
                <button key={u.unit} onClick={() => setUnit(i)} aria-pressed={unit === i} className={`slot h-[34px] px-[10px] text-[12.5px] font-semibold ${unit === i ? "is-on" : ""}`}>
                  {u.unit}
                </button>
              ))}
            </div>
            <div className="mt-[10px] text-[12.5px] text-muted">
              Price <span className="font-bold text-ink">{lakh(price)}</span>
            </div>
          </div>

          {/* Controls */}
          <div className="rounded-[16px] bg-white px-[16px] py-[16px] text-ink md:order-last md:col-span-2 xl:order-none xl:col-span-1 xl:px-[20px]">
            <div className="flex items-baseline justify-between text-[13px]">
              <span className="font-semibold">Down payment</span>
              <span className="font-semibold text-brand-700 tabular-nums">
                {down}% <span className="text-muted">({lakh((price * down) / 100)})</span>
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={50}
              step={5}
              value={down}
              onChange={(e) => setDown(+e.target.value)}
              aria-label="Down payment percentage"
              className="range-blue mt-[12px] w-full"
              style={{ "--p": `${((down - 10) / 40) * 100}%` } as CSSProperties}
            />
            <div className="mt-[20px] grid grid-cols-1 gap-[16px] sm:grid-cols-2 sm:gap-[20px]">
              <div>
                <div className="text-[13px] font-semibold">Plan length</div>
                <div className="mt-[8px] grid grid-cols-3 gap-[6px]">
                  {[1, 2, 3].map((y) => (
                    <button key={y} onClick={() => setYears(y)} aria-pressed={years === y} className={`slot h-[36px] text-[13px] font-semibold ${years === y ? "is-on" : ""}`}>
                      {y} Year{y > 1 ? "s" : ""}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-[13px] font-semibold">Instalment mode</div>
                <div className="mt-[8px] grid grid-cols-2 gap-[6px]">
                  {(["monthly", "quarterly"] as const).map((m) => (
                    <button key={m} onClick={() => setMode(m)} aria-pressed={mode === m} className={`slot h-[36px] text-[13px] font-semibold capitalize ${mode === m ? "is-on" : ""}`}>
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-[18px]">
              <div className="flex h-[10px] overflow-hidden rounded-full bg-[#e6eef8]" aria-hidden="true">
                <span className="split-seg bg-navy-800" style={{ width: `${down}%` }} />
                <span className="split-seg bg-[linear-gradient(90deg,#1875e5,#43b3f3)]" style={{ width: `${plan.instPct}%` }} />
                <span className="split-seg bg-[#9cc8fb]" style={{ width: `${plan.possession}%` }} />
              </div>
              <div className="mt-[7px] flex gap-[16px] text-[12px] text-muted">
                <span className="flex items-center gap-[5px]"><i className="size-[8px] rounded-full bg-navy-800" /> At signing {down}%</span>
                <span className="flex items-center gap-[5px]"><i className="size-[8px] rounded-full bg-brand-500" /> Instalments {plan.instPct}%</span>
                <span className="flex items-center gap-[5px]"><i className="size-[8px] rounded-full bg-[#9cc8fb]" /> Possession {plan.possession}%</span>
              </div>
            </div>
          </div>

          {/* Result */}
          <div className="flex flex-col rounded-[16px] border border-white/15 bg-white/[0.07] px-[20px] py-[16px] backdrop-blur-md">
            <div className="text-[13px] text-white/75">Estimated {mode} instalment</div>
            <div className="font-display mt-[2px] text-[30px] leading-tight font-extrabold tabular-nums">{pkr(each)}</div>
            <div className="my-[10px] h-px bg-white/15" />
            <div className="text-[12.5px] text-white/70">Total you’ll pay</div>
            <div className="text-[17px] font-bold">{lakh(price)}</div>
            <div className="text-[12px] text-white/60">No hidden charges · {plan.n} {mode} instalments</div>
            <button className="mt-auto flex h-[42px] items-center justify-center gap-[8px] rounded-[11px] bg-[#1faa53] text-[14px] font-semibold text-white transition hover:brightness-105 active:scale-[0.98]">
              <WhatsAppIcon className="size-[18px]" /> Get this plan on WhatsApp
            </button>
          </div>
        </div>

        {/* Timeline */}
        <div className="mt-[16px] rounded-[16px] border border-white/12 bg-white/[0.05] px-[14px] pt-[16px] pb-[14px] lg:px-[22px]">
          <div className="flex flex-wrap items-start gap-x-[10px] gap-y-[16px] lg:flex-nowrap lg:gap-[20px]">
            <div className="w-full shrink-0 lg:w-[170px]">
              <div className="text-[14.5px] font-bold">
                {years}-Year Payment Timeline
              </div>
              <div className="text-[12.5px] text-white/65">({project.plans[Math.min(unit, project.plans.length - 1)].unit})</div>
            </div>
            <Milestone icon={CalendarDays} label="Booking" amount={lakh((price * plan.booking) / 100)} pct={plan.booking} />
            <Milestone icon={CalendarCheck} label="Confirmation" amount={lakh((price * plan.confirmation) / 100)} pct={plan.confirmation} />
            <div className="relative order-last w-full min-w-0 basis-full lg:order-none lg:w-auto lg:flex-1 lg:basis-auto">
              <div key={key} className="flex h-[46px] items-end gap-[2px] lg:gap-[3px]" onMouseLeave={() => setHover(null)}>
                {Array.from({ length: plan.n }, (_, i) => (
                  <button
                    key={i}
                    onMouseEnter={() => setHover(i)}
                    onFocus={() => setHover(i)}
                    aria-label={`Instalment ${i + 1}, ${dueLabel(i)}, ${pkr(plan.each)}`}
                    className={`plan-bar flex-1 rounded-t-[3px] ${hover === i ? "is-hot" : ""}`}
                    style={{ animationDelay: `${i * (600 / plan.n)}ms` }}
                  />
                ))}
              </div>
              {hover !== null && (
                <span
                  className="pointer-events-none absolute -top-[34px] -translate-x-1/2 rounded-[8px] bg-white px-[9px] py-[3px] text-[11.5px] font-semibold whitespace-nowrap text-ink shadow-float"
                  style={{ left: `${((hover + 0.5) / plan.n) * 100}%` }}
                >
                  #{hover + 1} · {dueLabel(hover)} · {pkr(plan.each)}
                </span>
              )}
              <div className="mt-[8px] text-center text-[12.5px]">
                <span className="font-semibold">
                  {plan.n} {mode === "monthly" ? "Monthly" : "Quarterly"} Instalments
                </span>
                <span className="text-white/70">
                  {" "}
                  · {pkr(plan.each)} each ({plan.instPct}%)
                </span>
              </div>
            </div>
            <Milestone icon={KeyRound} label="Possession" amount={lakh((price * plan.possession) / 100)} pct={plan.possession} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Milestone({ icon: Icon, label, amount, pct }: { icon: typeof KeyRound; label: string; amount: string; pct: number }) {
  return (
    <div className="min-w-0 flex-1 text-center lg:w-[104px] lg:flex-none lg:shrink-0">
      <Icon className="mx-auto size-[20px] text-[#9fd3ff]" strokeWidth={1.8} />
      <div className="mx-auto mt-[6px] size-[9px] rounded-full border-2 border-white bg-brand-500" />
      <div className="mt-[6px] text-[12.5px] font-semibold">{label}</div>
      <div className="text-[12px] text-white/80 tabular-nums">{amount}</div>
      <div className="text-[11px] text-white/55">({pct}%)</div>
    </div>
  );
}
