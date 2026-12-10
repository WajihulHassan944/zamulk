"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowDownToLine,
  CalendarDays,
  Check,
  CheckCheck,
  Columns3,
  FileText,
  Flame,
  Footprints,
  Home,
  List,
  Phone,
  Plus,
  Send,
  Target,
  Timer,
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { STAGES, TEAM, fmtShort, member, type Lead, type Stage } from "@/lib/desk";
import { FacebookIcon, WhatsAppIcon } from "../icons";
import { Dropdown } from "../ui/Dropdown";
import { SMALL_BTN } from "./Dashboard";
import { useDesk } from "./store";

type Source = Lead["source"];
const SOURCES: Source[] = ["WhatsApp", "Zamulk", "Wanted", "Walk-in", "Facebook"];

const STAGE_TONE: Record<Stage, { dot: string; top: string; tint: string }> = {
  New: { dot: "border-brand-600", top: "#1875e5", tint: "#f4f8fe" },
  Contacted: { dot: "border-[#0ea5e9]", top: "#0ea5e9", tint: "#f3f9fd" },
  Viewing: { dot: "border-[#8b5cf6]", top: "#8b5cf6", tint: "#f7f5fe" },
  Offer: { dot: "border-[#f59e0b]", top: "#f59e0b", tint: "#fefaf2" },
  Closed: { dot: "border-verified", top: "#16a34a", tint: "#f3fbf6" },
};

/** "1.7 – 2.0 Cr" → midpoint in PKR. Rentals are left out of pipeline value. */
function budgetValue(b: string) {
  if (/month/.test(b)) return 0;
  const parts = [...b.matchAll(/(\d+(?:\.\d+)?)\s*(Cr|Lac|K)?/g)];
  const unit = (u?: string) => (u === "Cr" ? 1e7 : u === "Lac" ? 1e5 : u === "K" ? 1e3 : 0);
  const last = parts.findLast((p) => p[2])?.[2];
  const vals = parts.map((p) => +p[1] * unit(p[2] ?? last));
  return vals.length ? vals.reduce((a, v) => a + v, 0) / vals.length : 0;
}

function SourceIcon({ s, className = "size-[15px]" }: { s: Source; className?: string }) {
  if (s === "WhatsApp") return <WhatsAppIcon className={`${className} text-[#1faa53]`} />;
  if (s === "Facebook") return <FacebookIcon className={`${className} text-[#1877f2]`} />;
  if (s === "Wanted") return <Target className={`${className} text-[#e11d48]`} />;
  if (s === "Walk-in") return <Footprints className={`${className} text-[#b45309]`} />;
  return (
    <span className={`${className} grid place-items-center rounded-[4px] bg-brand-600 text-[9px] leading-none font-black text-white`} aria-hidden="true">
      Z
    </span>
  );
}

const initials = (n: string) =>
  n
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2);

/** First-reply SLA: 30 min from arrival; demo leads start part-way through. */
const SLA_START: Record<string, number> = { "L-301": 372, "L-302": 1068, "L-303": 151, "L-312": 1391, "L-313": 912 };

export function Leads() {
  const { leads, moveLead, toast } = useDesk();
  const params = useSearchParams();
  const router = useRouter();
  const [view, setView] = useState<"board" | "list">("board");
  const [sources, setSources] = useState<Source[]>([]);
  const [agent, setAgent] = useState("all");
  const [budget, setBudget] = useState("any");
  const [open, setOpen] = useState<string | null>(params.get("open"));
  const [adding, setAdding] = useState(params.get("new") === "1");
  const [drag, setDrag] = useState<{ id: string; x: number; y: number; ox: number; oy: number; w: number } | null>(null);
  const dragId = drag?.id ?? null;
  const [over, setOver] = useState<Stage | null>(null);
  const press = useRef<{ id: string; sx: number; sy: number; rect: DOMRect; moved: boolean } | null>(null);
  const [landed, setLanded] = useState<string | null>(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    const o = params.get("open");
    if (o) setOpen(o);
    if (params.get("new") === "1") setAdding(true);
  }, [params]);

  // One shared clock drives every SLA countdown; it starts after mount.
  useEffect(() => {
    const t = setInterval(() => setNow((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const shown = useMemo(
    () =>
      leads.filter((l) => {
        const v = budgetValue(l.budget);
        return (
          (!sources.length || sources.includes(l.source)) &&
          (agent === "all" || l.agent === agent) &&
          (budget === "any" || (budget === "lt1" ? v > 0 && v < 1e7 : budget === "1to3" ? v >= 1e7 && v <= 3e7 : budget === "gt3" ? v > 3e7 : v === 0))
        );
      }),
    [leads, sources, agent, budget],
  );
  const openLead = leads.find((l) => l.id === open) ?? null;

  const drop = (id: string, stage: Stage | null) => {
    const l = leads.find((x) => x.id === id);
    setOver(null);
    setDrag(null);
    if (!l || !stage || l.stage === stage) return;
    moveLead(l.id, stage);
    setLanded(l.id);
    toast(stage === "Closed" ? `${l.name} closed · record the commission in Deals` : `${l.name} moved to ${stage}`);
  };

  // Pointer-driven drag: works with mouse, pen and touch. A press that moves < 5px is a click.
  const startPress = (id: string) => (e: RPointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    press.current = { id, sx: e.clientX, sy: e.clientY, rect: e.currentTarget.getBoundingClientRect(), moved: false };
    const stageAt = (x: number, y: number) => (document.elementsFromPoint(x, y).map((el) => el.closest<HTMLElement>("[data-stage]")).find(Boolean)?.dataset.stage as Stage | undefined) ?? null;
    const move = (ev: PointerEvent) => {
      const p = press.current;
      if (!p) return;
      if (!p.moved && Math.hypot(ev.clientX - p.sx, ev.clientY - p.sy) < 5) return;
      p.moved = true;
      setDrag({ id: p.id, x: ev.clientX, y: ev.clientY, ox: p.sx - p.rect.left, oy: p.sy - p.rect.top, w: p.rect.width });
      setOver(stageAt(ev.clientX, ev.clientY));
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      const p = press.current;
      press.current = null;
      if (!p) return;
      if (p.moved) drop(p.id, stageAt(ev.clientX, ev.clientY));
      else setOpen(p.id);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const closeDrawer = () => {
    setOpen(null);
    if (params.get("open")) router.replace("/desk/leads", { scroll: false });
  };

  return (
    <div className="desk-page">
      <div className="flex items-center gap-[14px]">
        <Users className="size-[34px] text-brand-600" strokeWidth={1.6} />
        <div>
          <h1 className="text-[26px] font-bold text-ink">Leads</h1>
          <p className="text-[14px] text-muted">
            24 new this week · <b className="font-semibold text-verified-dark">avg. first reply 12 min</b>
          </p>
        </div>
        <div className="relative grid h-[42px] grid-cols-2 rounded-[11px] sm:ml-auto border border-line bg-white p-[3px] text-[14px] font-semibold">
          <span className="seg-thumb absolute top-[3px] bottom-[3px] left-[3px] w-[calc((100%-6px)/2)] rounded-[8px]" style={{ transform: `translateX(${view === "board" ? 0 : 100}%)` }} />
          {(
            [
              ["board", Columns3, "Board"],
              ["list", List, "List"],
            ] as const
          ).map(([v, I, label]) => (
            <button key={v} onClick={() => setView(v)} className={`relative z-10 flex items-center gap-[7px] px-[16px] ${view === v ? "text-white" : "text-ink/80"}`}>
              <I className="size-[16px]" /> {label}
            </button>
          ))}
        </div>
        <button onClick={() => setAdding(true)} className="btn-primary flex h-[42px] items-center gap-[8px] rounded-[11px] px-[18px] text-[14px] font-semibold">
          <Plus className="size-[17px]" /> Add lead
        </button>
      </div>

      <div className="desk-card mt-[16px] flex flex-wrap items-center gap-[8px] px-[14px] py-[10px]">
        <span className="text-[13px] font-semibold text-muted">Source:</span>
        {SOURCES.map((s) => {
          const on = sources.includes(s);
          return (
            <button key={s} onClick={() => setSources(on ? sources.filter((x) => x !== s) : [...sources, s])} aria-pressed={on} className={`flex h-[32px] items-center gap-[6px] rounded-[9px] border px-[10px] text-[12.5px] font-semibold transition ${on ? "border-brand-400 bg-brand-50 text-brand-700" : "border-line text-ink/80 hover:border-brand-200"}`}>
              <SourceIcon s={s} className="size-[14px]" /> {s}
            </button>
          );
        })}
        <span className="ml-auto text-[13px] font-semibold text-muted">Agent:</span>
        <Dropdown value={agent} onChange={setAgent} options={[{ value: "all", label: "All agents" }, ...TEAM.map((m) => ({ value: m.id, label: m.name }))]} className="w-[130px]" buttonClass={SMALL_BTN} />
        <span className="text-[13px] font-semibold text-muted">Budget:</span>
        <Dropdown
          value={budget}
          onChange={setBudget}
          options={[
            { value: "any", label: "Any budget" },
            { value: "lt1", label: "Under 1 Cr" },
            { value: "1to3", label: "1 – 3 Cr" },
            { value: "gt3", label: "Above 3 Cr" },
            { value: "rent", label: "Rentals" },
          ]}
          className="w-[124px]"
          buttonClass={SMALL_BTN}
          align="right"
        />
      </div>

      <div className={`mt-[14px] grid items-start gap-[14px] grid-cols-1 ${openLead ? "xl:grid-cols-[minmax(0,1fr)_420px]" : ""}`}>
        {view === "board" ? (
          <div className="desk-scroll kanban-scroll -mx-[12px] overflow-x-auto px-[12px] pb-[6px] sm:-mx-[4px] sm:px-[4px]">
            <div className={`kanban-grid grid grid-cols-5 gap-[10px] min-w-[880px] ${openLead ? "xl:min-w-0" : ""}`}>
              {STAGES.map((stage) => {
                const col = shown.filter((l) => l.stage === stage);
                const total = col.reduce((a, l) => a + budgetValue(l.budget), 0);
                const tone = STAGE_TONE[stage];
                const dragging = leads.find((l) => l.id === dragId);
                const canDrop = dragging && dragging.stage !== stage;
                return (
                  <section
                    key={stage}
                    aria-label={`${stage} leads`}
                    data-stage={stage}
                    className={`kanban-col flex min-h-[520px] flex-col rounded-[14px] border border-line p-[8px] transition ${over === stage && canDrop ? "is-over" : ""}`}
                    style={{ background: tone.tint, borderTop: `3px solid ${tone.top}` }}
                  >
                    <header className="px-[6px] pt-[2px] pb-[8px]">
                      <div className="flex items-center gap-[7px] text-[14.5px] font-bold text-ink">
                        <span className={`size-[11px] rounded-full border-[2.5px] ${tone.dot}`} />
                        {stage} <span className="font-semibold text-muted">({col.length})</span>
                      </div>
                      <div className="mt-[1px] pl-[18px] text-[12.5px] font-semibold text-ink/70 tabular-nums">{total ? `PKR ${fmtShort(total)}` : "Rentals"}</div>
                    </header>
                    <div className="flex flex-1 flex-col gap-[8px]">
                      {col.map((l) => (
                        <LeadCard
                          key={l.id}
                          l={l}
                          now={now}
                          active={open === l.id}
                          dragging={dragId === l.id}
                          landed={landed === l.id}
                          onOpen={() => setOpen(l.id)}
                          onPointerDown={startPress(l.id)}
                        />
                      ))}
                      {over === stage && canDrop && (
                        <div className="pop-in grid h-[92px] place-items-center rounded-[12px] border-2 border-dashed border-brand-400 bg-white/60 text-[13px] font-semibold text-brand-600">
                          <span className="flex flex-col items-center gap-[4px]">
                            <ArrowDownToLine className="size-[18px]" /> Drop lead here
                          </span>
                        </div>
                      )}
                      {col.length === 0 && over !== stage && <p className="px-[6px] py-[16px] text-center text-[12.5px] text-muted">No leads here</p>}
                    </div>
                    <button onClick={() => setAdding(true)} className="mt-[8px] flex h-[36px] items-center justify-center gap-[6px] rounded-[10px] border border-line bg-white text-[13px] font-semibold text-ink/80 transition hover:border-brand-400 hover:text-brand-700">
                      <Plus className="size-[15px]" /> Add lead
                    </button>
                  </section>
                );
              })}
            </div>
            <p className="mt-[8px] text-[12px] text-muted">Tip: drag a card to another column, or open a lead and change its stage.</p>
          </div>
        ) : (
          <div className="desk-card overflow-hidden">
            <table className="desk-table w-full border-collapse">
              <thead>
                <tr>
                  <th>Lead</th>
                  <th>Looking for</th>
                  <th>Budget</th>
                  <th>Source</th>
                  {!openLead && <th>Agent</th>}
                  <th>Stage</th>
                  {!openLead && <th>Last activity</th>}
                </tr>
              </thead>
              <tbody>
                {shown.map((l, i) => {
                  const m = member(l.agent);
                  return (
                    <tr key={l.id} onClick={() => setOpen(l.id)} className={`tour-row ${open === l.id ? "is-open" : ""}`} style={{ animationDelay: `${Math.min(i, 12) * 22}ms` }}>
                      <td>
                        <span className="flex items-center gap-[9px]">
                          <span className="grid size-[30px] place-items-center rounded-full bg-brand-50 text-[11.5px] font-bold text-brand-700">{initials(l.name)}</span>
                          <span className="font-semibold whitespace-nowrap">{l.name}</span>
                          {l.hot && <Flame className="size-[14px] text-[#ef4444]" />}
                        </span>
                      </td>
                      <td className="whitespace-nowrap text-ink/80">{l.need}</td>
                      <td className="font-semibold whitespace-nowrap">{l.budget}</td>
                      <td>
                        <span className="flex items-center gap-[6px] whitespace-nowrap">
                          <SourceIcon s={l.source} /> {l.source}
                        </span>
                      </td>
                      {!openLead && (
                        <td>
                          <span className="flex items-center gap-[7px] whitespace-nowrap">
                            <span className="relative size-[24px] overflow-hidden rounded-full">
                              <Image src={m.photo} alt="" fill sizes="24px" className="object-cover" />
                            </span>
                            {m.name.split(" ")[0]}
                          </span>
                        </td>
                      )}
                      <td>
                        <span className="flex items-center gap-[6px] font-semibold whitespace-nowrap">
                          <span className={`size-[9px] rounded-full border-2 ${STAGE_TONE[l.stage].dot}`} /> {l.stage}
                        </span>
                      </td>
                      {!openLead && <td className="whitespace-nowrap text-muted">{l.last}</td>}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {openLead && <LeadDrawer key={openLead.id} l={openLead} onClose={closeDrawer} />}
      </div>

      {drag &&
        (() => {
          const l = leads.find((x) => x.id === drag.id);
          return l ? (
            <div className="pointer-events-none fixed z-[60]" style={{ left: drag.x - drag.ox, top: drag.y - drag.oy, width: drag.w }}>
              <LeadCard l={l} now={now} ghost />
            </div>
          ) : null;
        })()}

      {adding && <AddLeadModal onClose={() => setAdding(false)} onAdded={(id) => setOpen(id)} />}
    </div>
  );
}

function LeadCard({ l, now, active, dragging, landed, ghost, onOpen, onPointerDown }: { l: Lead; now: number; active?: boolean; dragging?: boolean; landed?: boolean; ghost?: boolean; onOpen?: () => void; onPointerDown?: (e: RPointerEvent<HTMLElement>) => void }) {
  const m = member(l.agent);
  const sla = l.stage === "New" ? (SLA_START[l.id] ?? 1800) - now : null;
  const offerLine = (l.stage === "Offer" || l.stage === "Closed") && l.last.startsWith("Offer");
  return (
    <article
      onPointerDown={onPointerDown}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onOpen?.())}
      tabIndex={ghost ? -1 : 0}
      aria-label={`${l.name}, ${l.need}, ${l.stage}`}
      className={`lead-card cursor-grab touch-none rounded-[12px] border bg-white p-[10px] select-none ${ghost ? "is-ghost" : ""} ${active ? "border-brand-500 ring-2 ring-brand-500/20" : "border-line"} ${dragging ? "is-dragging" : ""} ${landed ? "is-landed" : ""}`}
    >
      <div className="flex items-center gap-[6px]">
        <SourceIcon s={l.source} />
        <span className="min-w-0 flex-1 truncate text-[13.5px] font-bold text-ink">{l.name}</span>
        {l.hot && <span className="rounded-[6px] bg-[#fdecec] px-[6px] py-px text-[10.5px] font-bold text-[#dc2626]">Hot</span>}
      </div>
      <div className="mt-[3px] truncate text-[12px] text-ink/75">{l.need}</div>
      <div className="mt-[2px] text-[12px] font-semibold text-ink">
        {offerLine ? l.last.replace("Offer ", "Offer: ") : `Budget: ${l.budget}`}
      </div>
      <div className="mt-[8px] flex items-center gap-[6px] text-[11.5px] text-muted">
        <span className="relative size-[20px] shrink-0 overflow-hidden rounded-full">
          <Image src={m.photo} alt="" fill sizes="20px" className="object-cover" />
        </span>
        <span className="font-semibold text-ink/80">{m.name.split(" ")[0]}</span>
        <span className="ml-auto truncate">{offerLine ? "Awaiting owner" : l.last}</span>
      </div>
      {sla !== null && (
        <div className={`mt-[8px] flex items-center justify-center gap-[5px] rounded-[8px] py-[4px] text-[12px] font-bold tabular-nums ${sla <= 0 ? "bg-[#ef4444] text-white" : sla < 600 ? "bg-[#fdecec] text-[#dc2626]" : "bg-[#fff4e5] text-[#c2410c]"}`}>
          <Timer className="size-[13px]" />
          {sla <= 0 ? "Reply overdue" : `Reply in ${Math.floor(sla / 60)}:${String(sla % 60).padStart(2, "0")}`}
        </div>
      )}
    </article>
  );
}

type Msg = { id: number; me: boolean; text: string; time: string; kind?: "listing" | "pdf" };
const TABS = ["Conversation", "Details", "Notes", "Activity"] as const;

function LeadDrawer({ l, onClose }: { l: Lead; onClose: () => void }) {
  const { moveLead, toast, register } = useDesk();
  const m = member(l.agent);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Conversation");
  const [msgs, setMsgs] = useState<Msg[]>(() => [
    { id: 1, me: false, text: `Hi, I’m looking for a ${l.need.toLowerCase()}. My budget is around ${l.budget}.`, time: "10:24 AM" },
    { id: 2, me: true, text: `Thanks, ${l.name.split(" ")[0]}. I have a few good options within your budget. Would you like to see them this week?`, time: "10:28 AM" },
    ...(l.stage !== "New" ? [{ id: 3, me: false, text: "Yes, please. Can we do a viewing on Tuesday afternoon?", time: "10:31 AM" }] : []),
  ]);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const [sent, setSent] = useState<string[]>([]);
  const [notes, setNotes] = useState<string[]>(l.note ? [l.note] : []);
  const [note, setNote] = useState("");
  const [log, setLog] = useState<{ text: string; time: string }[]>([
    { text: `Lead created from ${l.source}`, time: "Today, 10:24 AM" },
    { text: `Assigned to ${m.name}`, time: "Today, 10:25 AM" },
    ...(l.stage !== "New" ? [{ text: `Called by ${m.name.split(" ")[0]}`, time: "Today, 10:26 AM" }] : []),
  ]);
  const thread = useRef<HTMLDivElement>(null);
  const stageIdx = STAGES.indexOf(l.stage);
  const sizeWord = l.need.match(/\d+\s*(Marla|Kanal)|\d bed/i)?.[0].toLowerCase() ?? "";
  const matches = register.filter((r) => r.status !== "Sold" && r.status !== "Rented" && (r.id === l.property || (sizeWord && r.name.toLowerCase().includes(sizeWord)))).slice(0, 3);

  useEffect(() => {
    thread.current?.scrollTo({ top: thread.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing]);

  const clock = () => new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const send = (text: string, kind?: Msg["kind"], reply = "Great, thank you! 👍") => {
    setMsgs((ms) => [...ms, { id: Date.now(), me: true, text, time: clock(), kind }]);
    setTimeout(() => setTyping(true), 700);
    setTimeout(() => {
      setTyping(false);
      setMsgs((ms) => [...ms, { id: Date.now() + 1, me: false, text: reply, time: clock() }]);
    }, 2300);
  };
  const addLog = (text: string) => setLog((g) => [...g, { text, time: `Today, ${clock()}` }]);

  const quick = (k: "listing" | "viewing" | "plan") => {
    const p = matches[0];
    if (k === "listing" && p) {
      send(`${p.name} · Plot ${p.plot}, ${p.sector} — PKR ${fmtShort(p.price)}. Verified on Zamulk.`, "listing", "This looks good. Is the price negotiable?");
      addLog(`Shared ${p.name}, Plot ${p.plot}`);
    }
    if (k === "viewing") {
      send("Viewing booked for Tue, 15 Dec at 4:00 PM. I’ll share the location pin an hour before.", undefined, "Perfect, see you then.");
      addLog("Viewing booked: Tue, 15 Dec, 4:00 PM");
      if (stageIdx < 2) {
        moveLead(l.id, "Viewing");
        toast(`${l.name} moved to Viewing`);
      }
    }
    if (k === "plan") {
      send("Payment plan.pdf", "pdf", "Thanks, I’ll go through it tonight.");
      addLog("Sent the payment plan");
    }
  };

  return (
    <aside className="drawer desk-card sticky top-[88px] flex max-h-[calc(100vh-110px)] flex-col overflow-hidden" aria-label={`Lead: ${l.name}`}>
      <div className="p-[14px] pb-0">
        <div className="flex items-start gap-[10px]">
          <span className="grid size-[44px] shrink-0 place-items-center rounded-full bg-brand-50 text-[15px] font-bold text-brand-700">{initials(l.name)}</span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-[8px]">
              <h2 className="truncate text-[18px] font-bold text-ink">{l.name}</h2>
              {l.hot && <Flame className="size-[16px] shrink-0 text-[#ef4444]" />}
            </div>
            <div className="flex items-center gap-[8px] text-[12.5px] text-muted">
              {l.phone}
              <button onClick={() => toast(`Calling ${l.name}…`, "info")} aria-label="Call" className="text-brand-600 hover:text-brand-700">
                <Phone className="size-[13px]" />
              </button>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close" className="grid size-[30px] place-items-center rounded-[8px] text-muted hover:bg-page">
            <X className="size-[17px]" />
          </button>
        </div>
        <div className="mt-[8px] flex items-center justify-between rounded-[10px] bg-page px-[10px] py-[7px] text-[12.5px]">
          <span className="flex items-center gap-[6px] font-semibold text-ink">
            <Home className="size-[14px] text-muted" /> {l.need}
          </span>
          <span className="font-semibold text-ink">{l.budget}</span>
        </div>

        {/* Stage stepper: click a step to move the lead */}
        <div className="relative mt-[12px] flex justify-between">
          <span className="absolute top-[9px] right-[24px] left-[24px] h-[2px] bg-[#e3eaf3]" />
          <span className="absolute top-[9px] left-[24px] h-[2px] bg-brand-600 transition-all duration-500" style={{ width: `calc(${(stageIdx / 4) * 100}% - ${(stageIdx / 4) * 48}px)` }} />
          {STAGES.map((s, i) => (
            <button
              key={s}
              onClick={() => {
                if (s === l.stage) return;
                moveLead(l.id, s);
                addLog(`Moved to ${s}`);
                toast(`${l.name} moved to ${s}`);
              }}
              className="group relative flex w-[48px] flex-col items-center"
              aria-current={s === l.stage ? "step" : undefined}
            >
              <span className={`grid size-[20px] place-items-center rounded-full border-2 transition group-hover:scale-110 ${i < stageIdx ? "border-brand-600 bg-brand-600 text-white" : i === stageIdx ? "border-brand-600 bg-white ring-4 ring-brand-600/15" : "border-[#c8d3e1] bg-white"}`}>
                {i < stageIdx && <Check className="size-[11px]" strokeWidth={3.5} />}
              </span>
              <span className={`mt-[4px] text-[11px] ${i === stageIdx ? "font-bold text-brand-700" : "text-muted"}`}>{s}</span>
            </button>
          ))}
        </div>

        <div className="mt-[12px] flex border-b border-line text-[13px] font-semibold">
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`relative flex-1 pb-[8px] transition ${tab === t ? "text-brand-700" : "text-muted hover:text-ink"}`}>
              {t}
              {tab === t && <span className="absolute right-[10%] bottom-[-1px] left-[10%] h-[2px] rounded-full bg-brand-600" />}
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-[14px]">
        {tab === "Conversation" && (
          <>
            <div ref={thread} className="wa-thread max-h-[260px] space-y-[8px] overflow-y-auto rounded-[12px] p-[10px]">
              {msgs.map((g) => (
                <div key={g.id} className={`tick-in flex ${g.me ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[82%] rounded-[12px] px-[10px] py-[6px] text-[12.5px] leading-[1.45] shadow-[0_1px_1px_rgb(0_0_0/0.06)] ${g.me ? "rounded-tr-[3px] bg-[#d9fdd3]" : "rounded-tl-[3px] bg-white"}`}>
                    {g.kind === "pdf" ? (
                      <span className="flex items-center gap-[8px] font-semibold text-ink">
                        <span className="grid size-[30px] place-items-center rounded-[7px] bg-[#fdecec] text-[#dc2626]">
                          <FileText className="size-[16px]" />
                        </span>
                        {g.text}
                      </span>
                    ) : g.kind === "listing" ? (
                      <span className="block">
                        <span className="relative mb-[5px] block h-[70px] overflow-hidden rounded-[8px]">
                          <Image src={matches[0]?.img ?? "/img/hero-villa.jpg"} alt="" fill sizes="240px" className="object-cover" />
                        </span>
                        {g.text}
                      </span>
                    ) : (
                      g.text
                    )}
                    <span className="mt-[2px] flex items-center justify-end gap-[3px] text-[10px] text-ink/45">
                      {g.time}
                      {g.me && <CheckCheck className="size-[12px] text-[#53bdeb]" />}
                    </span>
                  </div>
                </div>
              ))}
              {typing && (
                <div className="tick-in flex">
                  <span className="wa-typing rounded-[12px] rounded-tl-[3px] bg-white px-[12px] py-[9px]">
                    <i />
                    <i />
                    <i />
                  </span>
                </div>
              )}
            </div>
            <div className="mt-[8px] flex flex-wrap gap-[6px]">
              <Quick icon={Send} label="Share listing" onClick={() => quick("listing")} />
              <Quick icon={CalendarDays} label="Book viewing" onClick={() => quick("viewing")} />
              <Quick icon={FileText} label="Send payment plan" onClick={() => quick("plan")} />
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!draft.trim()) return;
                send(draft.trim());
                setDraft("");
              }}
              className="mt-[8px] flex items-center gap-[6px] rounded-[11px] border border-line px-[6px] py-[4px] focus-within:border-brand-400"
            >
              <WhatsAppIcon className="ml-[4px] size-[16px] text-[#1faa53]" />
              <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Reply on WhatsApp…" className="h-[30px] flex-1 bg-transparent text-[13px] outline-none" />
              <button disabled={!draft.trim()} aria-label="Send" className="grid size-[30px] place-items-center rounded-[8px] bg-[#1faa53] text-white transition disabled:opacity-40">
                <Send className="size-[14px]" />
              </button>
            </form>

            <div className="mt-[14px] mb-[8px] flex items-center text-[14px] font-bold text-ink">Matching properties ({matches.length})</div>
            <div className="grid grid-cols-3 gap-[8px]">
              {matches.map((p) => (
                <div key={p.id} className="overflow-hidden rounded-[10px] border border-line">
                  <span className="relative block h-[58px]">
                    <Image src={p.img} alt="" fill sizes="130px" className="object-cover" />
                  </span>
                  <span className="block px-[7px] pt-[5px] text-[11px] leading-tight font-semibold text-ink">{p.name}</span>
                  <span className="block px-[7px] text-[10.5px] text-muted">{p.sector}</span>
                  <span className="block px-[7px] text-[12.5px] font-bold text-ink">PKR {fmtShort(p.price)}</span>
                  <span className="block p-[6px]">
                    {sent.includes(p.id) ? (
                      <span className="pop-in flex h-[26px] items-center justify-center gap-[4px] text-[11.5px] font-semibold text-verified-dark">
                        <Check className="size-[13px]" strokeWidth={3} /> Sent
                      </span>
                    ) : (
                      <button
                        onClick={() => {
                          setSent((s) => [...s, p.id]);
                          addLog(`Shared ${p.name}, Plot ${p.plot}`);
                          toast(`${p.name} sent to ${l.name.split(" ")[0]} on WhatsApp`);
                        }}
                        className="flex h-[26px] w-full items-center justify-center gap-[4px] rounded-[7px] border border-[#bfe6cd] text-[11.5px] font-semibold text-[#15803d] hover:bg-[#eefaf3]"
                      >
                        <WhatsAppIcon className="size-[12px]" /> Send
                      </button>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === "Details" && (
          <dl className="grid grid-cols-[110px_1fr] gap-y-[10px] text-[13px]">
            {[
              ["Phone", l.phone],
              ["Source", l.source],
              ["Looking for", l.need],
              ["Budget", l.budget],
              ["Stage", l.stage],
              ["Last activity", l.last],
            ].map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-muted">{k}</dt>
                <dd className="font-semibold text-ink">{v}</dd>
              </div>
            ))}
            <dt className="text-muted">Agent</dt>
            <dd className="flex items-center gap-[7px] font-semibold text-ink">
              <span className="relative size-[22px] overflow-hidden rounded-full">
                <Image src={m.photo} alt="" fill sizes="22px" className="object-cover" />
              </span>
              {m.name}
            </dd>
          </dl>
        )}

        {tab === "Notes" && (
          <>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!note.trim()) return;
                setNotes((n) => [note.trim(), ...n]);
                addLog("Added a note");
                setNote("");
              }}
            >
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="Add a note about this lead…" className="w-full resize-none rounded-[11px] border border-line p-[10px] text-[13px] outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-400/10" />
              <button disabled={!note.trim()} className="btn-primary mt-[6px] h-[34px] rounded-[9px] px-[14px] text-[13px] font-semibold disabled:opacity-50">
                Save note
              </button>
            </form>
            <ul className="mt-[12px] space-y-[8px]">
              {notes.map((n, i) => (
                <li key={n + i} className="tick-in rounded-[10px] bg-[#fffbeb] px-[10px] py-[8px] text-[13px] text-ink">
                  {n}
                  <span className="mt-[3px] block text-[11px] text-muted">{m.name}</span>
                </li>
              ))}
              {!notes.length && <li className="text-[13px] text-muted">No notes yet.</li>}
            </ul>
          </>
        )}

        {tab === "Activity" && (
          <ol className="relative ml-[6px] border-l-2 border-brand-100 pl-[16px]">
            {log.map((g, i) => (
              <li key={g.text + i} className="tick-in relative pb-[14px]">
                <span className={`absolute top-[4px] -left-[22px] size-[10px] rounded-full ring-4 ring-white ${i === log.length - 1 ? "bg-brand-600" : "bg-brand-200"}`} />
                <span className="block text-[13px] font-semibold text-ink">{g.text}</span>
                <span className="block text-[11.5px] text-muted">{g.time}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </aside>
  );
}

function Quick({ icon: I, label, onClick }: { icon: typeof Send; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex h-[30px] items-center gap-[5px] rounded-[9px] border border-line px-[9px] text-[12px] font-semibold text-ink transition hover:border-brand-400 hover:bg-brand-50">
      <I className="size-[13px]" /> {label}
    </button>
  );
}

function AddLeadModal({ onClose, onAdded }: { onClose: () => void; onAdded: (id: string) => void }) {
  const { addLead, toast } = useDesk();
  const [f, setF] = useState({ name: "", phone: "", need: "10 Marla house, Phase 8", budget: "1.7 – 2.0 Cr", source: "WhatsApp" as Source, agent: "ali" });
  const valid = f.name.trim().length > 1 && /^3\d{9}$/.test(f.phone);
  const save = () => {
    if (!valid) return;
    const id = `L-${400 + Math.floor(Math.random() * 500)}`;
    addLead({ id, name: f.name.trim(), phone: `+92 ${f.phone.slice(0, 3)} •••• ${f.phone.slice(-3)}`, source: f.source, need: f.need, budget: f.budget, stage: "New", agent: f.agent, last: "Just now" });
    toast(`${f.name.trim()} added · ${member(f.agent).name.split(" ")[0]} has 30 min to reply`);
    onAdded(id);
    onClose();
  };
  const field = "h-[40px] w-full rounded-[10px] border border-[#d5deea] px-[12px] text-[14px] font-normal outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10";
  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[#0b1f3a]/35 px-[10px] py-[20px] backdrop-blur-[2px]" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="palette w-full max-w-[520px] rounded-[18px] bg-white p-[22px] shadow-[0_40px_80px_-30px_rgb(4_18_40/0.6)]" role="dialog" aria-label="Add lead">
        <div className="flex items-center">
          <h2 className="text-[19px] font-bold text-ink">Add lead</h2>
          <button onClick={onClose} aria-label="Close" className="ml-auto grid size-[32px] place-items-center rounded-[8px] text-muted hover:bg-page">
            <X className="size-[17px]" />
          </button>
        </div>
        <p className="text-[13px] text-muted">From a call, walk-in or referral. The reply timer starts now.</p>
        <div className="mt-[14px] grid grid-cols-1 gap-[12px] text-[12.5px] font-semibold text-ink sm:grid-cols-2">
          <label>
            Client name
            <input autoFocus value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="e.g. Usman Baig" className={`${field} mt-[4px]`} />
          </label>
          <label>
            Phone
            <span className={`${field} mt-[4px] flex items-center gap-[6px]`}>
              <span className="text-muted">+92</span>
              <input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value.replace(/\D/g, "").replace(/^0/, "").slice(0, 10) })} inputMode="numeric" autoComplete="off" placeholder="300 1234567" className="h-full flex-1 bg-transparent outline-none" />
            </span>
          </label>
          <label>
            Looking for
            <input value={f.need} onChange={(e) => setF({ ...f, need: e.target.value })} className={`${field} mt-[4px]`} />
          </label>
          <label>
            Budget
            <input value={f.budget} onChange={(e) => setF({ ...f, budget: e.target.value })} className={`${field} mt-[4px]`} />
          </label>
          <div className="sm:col-span-2">
            Source
            <div className="mt-[4px] flex flex-wrap gap-[6px]">
              {SOURCES.map((s) => (
                <button key={s} type="button" onClick={() => setF({ ...f, source: s })} aria-pressed={f.source === s} className={`flex h-[32px] items-center gap-[6px] rounded-[9px] border px-[10px] text-[12.5px] transition ${f.source === s ? "border-brand-500 bg-brand-50 text-brand-700" : "border-line text-ink/80 hover:border-brand-200"}`}>
                  <SourceIcon s={s} className="size-[14px]" /> {s}
                </button>
              ))}
            </div>
          </div>
          <div className="sm:col-span-2">
            Assign to
            <div className="mt-[4px] flex gap-[6px]">
              {TEAM.map((t) => (
                <button key={t.id} type="button" onClick={() => setF({ ...f, agent: t.id })} aria-pressed={f.agent === t.id} className={`flex h-[36px] flex-1 items-center gap-[6px] rounded-[10px] border px-[8px] text-[12.5px] transition ${f.agent === t.id ? "border-brand-500 bg-brand-50 text-brand-700" : "border-line text-ink/80 hover:border-brand-200"}`}>
                  <span className="relative size-[22px] shrink-0 overflow-hidden rounded-full">
                    <Image src={t.photo} alt="" fill sizes="22px" className="object-cover" />
                  </span>
                  {t.name.split(" ")[0]}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-[18px] flex items-center justify-end gap-[10px]">
          {!valid && f.phone.length > 0 && <span className="mr-auto text-[12px] text-[#dc2626]">Enter a 10-digit mobile number starting with 3</span>}
          <button onClick={onClose} className="h-[40px] rounded-[10px] border border-line px-[16px] text-[14px] font-semibold text-ink hover:bg-page">
            Cancel
          </button>
          <button onClick={save} disabled={!valid} className="btn-primary flex h-[40px] items-center gap-[6px] rounded-[10px] px-[18px] text-[14px] font-semibold disabled:opacity-50">
            <Plus className="size-[16px]" /> Add lead
          </button>
        </div>
      </div>
    </div>
  );
}
