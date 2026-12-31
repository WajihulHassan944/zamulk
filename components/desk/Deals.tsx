"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarClock, Check, CircleDollarSign, FileSignature, Handshake, Images, KeyRound, Landmark, MapPin, Maximize2, ShieldCheck, Sparkles } from "lucide-react";
import { useState } from "react";
import { DEAL_STEPS, fmtPKR, fmtShort, member, regById, splitOf, type Deal } from "@/lib/desk";
import { useDesk } from "./store";
import { PhotoViewer } from "../ui/Photos";
import { photosFor } from "@/lib/photoSets";

const STEP_ICONS = [CircleDollarSign, FileSignature, ShieldCheck, KeyRound, Landmark];
const CHECKLIST: string[][] = [
  ["Token amount received", "Token receipt signed by both parties", "Property marked Booked in the register"],
  ["Sale agreement drafted", "Signed by buyer and seller", "Two witnesses with CNIC copies"],
  ["Allotment letter verified", "NOC applied with the society", "Dues clearance certificate"],
  ["Transfer appointment booked", "Biometric verification done", "Balance paid by pay order"],
  ["Commission received", "Agent payout made"],
];
const NEXT: Record<number, string> = {
  0: "Agreement signing · Fri 12 Dec, 3:00 PM at your office",
  1: "Submit NOC file · Mon 15 Dec at the society office",
  2: "Transfer · Thu 18 Dec, 11:00 AM at the society office",
  3: "Collect commission from both parties",
  4: "Deal complete",
};

const startChecks = (d: Deal) => CHECKLIST.map((items, i) => items.map((_, j) => i < d.step || (i === d.step && j === 0 && d.step < 4) || d.step === 4));

export function Deals() {
  const { deals, setDealStep, toast } = useDesk();
  const active = deals.filter((d) => d.step < 4);
  const done = deals.filter((d) => d.step === 4 && d.month === "2026-12");
  const [sel, setSel] = useState(active[0]?.id ?? deals[0].id);
  const [look, setLook] = useState<{ at: number; grid?: boolean } | null>(null);
  const [checks, setChecks] = useState<Record<string, boolean[][]>>({});
  const d = deals.find((x) => x.id === sel) ?? deals[0];
  const c = checks[d.id] ?? startChecks(d);
  const photos = photosFor(d.title, d.img);
  const pipeline = active.reduce((a, x) => a + x.value, 0);

  const toggle = (step: number, j: number) => setChecks((all) => ({ ...all, [d.id]: c.map((row, i) => (i === step ? row.map((v, k) => (k === j ? !v : v)) : row)) }));
  const stepDone = d.step < 5 && c[d.step]?.every(Boolean);
  const advance = () => {
    const next = d.step + 1;
    setDealStep(d.id, next);
    setChecks((all) => ({ ...all, [d.id]: c.map((row, i) => (i === next ? row.map((_, k) => k === 0) : row)) }));
    toast(next === 3 ? `${fmtPKR(splitOf(d).total)} commission booked for December` : next === 4 ? `${d.title} completed · commission marked paid` : `${d.title}: ${DEAL_STEPS[next]}`);
  };

  return (
    <div className="desk-page">
      <div className="flex items-center gap-[14px]">
        <Handshake className="size-[34px] text-brand-600" strokeWidth={1.6} />
        <div>
          <h1 className="text-[26px] font-bold text-ink">Deals</h1>
          <p className="text-[14px] text-muted">
            {active.length} in progress · <b className="font-semibold text-ink">PKR {fmtShort(pipeline)}</b> moving through transfer
          </p>
        </div>
        <Link href="/desk/commissions" className="ml-auto flex h-[42px] items-center gap-[8px] rounded-[11px] border border-line bg-white px-[16px] text-[14px] font-semibold text-ink transition hover:border-brand-400">
          Commission ledger <ArrowRight className="size-[16px]" />
        </Link>
      </div>

      <div className="mt-[14px] grid grid-cols-1 items-start gap-[14px] sm:mt-[16px] lg:grid-cols-[320px_minmax(0,1fr)] xl:grid-cols-[360px_minmax(0,1fr)]">
        <div className="space-y-[14px]">
          <DealList title="In progress" deals={active} sel={sel} onSel={setSel} />
          <DealList title="Completed this month" deals={done} sel={sel} onSel={setSel} />
        </div>

        <section key={d.id} className="desk-card tick-in overflow-hidden">
          <div className="relative h-[190px] sm:h-[230px]">
            <button type="button" onClick={() => setLook({ at: 0 })} aria-label={`Enlarge the photo of ${d.title}`} className="absolute inset-0 cursor-zoom-in">
              <Image src={d.img} alt="" fill sizes="900px" className="object-cover" />
            </button>
            <span className="absolute top-[14px] right-[14px] z-[1] flex gap-[8px]">
              <button type="button" onClick={() => setLook({ at: 0 })} className="flex h-[34px] items-center gap-[6px] rounded-full bg-white/94 px-[12px] text-[13px] font-medium text-ink shadow-soft transition hover:text-brand-700">
                <Maximize2 className="size-[14px]" strokeWidth={2} /> Enlarge
              </button>
              <button type="button" onClick={() => setLook({ at: 0, grid: true })} className="flex h-[34px] items-center gap-[6px] rounded-full bg-white/94 px-[12px] text-[13px] font-medium text-ink shadow-soft transition hover:text-brand-700">
                <Images className="size-[14px]" strokeWidth={2} /> View all {photos.length}
              </button>
            </span>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b1f3a]/85 via-[#0b1f3a]/30 to-transparent" />
            <div className="pointer-events-none absolute right-[18px] bottom-[14px] left-[18px] flex items-end text-white">
              <div>
                <div className="text-[12px] font-semibold tracking-wide text-white/70 uppercase">
                  {d.id} · {d.kind}
                </div>
                <h2 className="text-[22px] font-bold">{d.title}</h2>
                <div className="flex items-center gap-[5px] text-[13px] text-white/80">
                  <MapPin className="size-[13px]" /> {d.place}
                </div>
              </div>
              <div className="ml-auto text-right">
                <div className="text-[12px] text-white/70">{d.kind === "Rent" ? "Monthly rent" : "Deal value"}</div>
                <div className="text-[24px] font-bold tabular-nums">PKR {fmtShort(d.value)}</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-[8px] px-[14px] pt-[12px] sm:px-[22px]">
            {photos.slice(1, 5).map((p, i) => (
              <button key={p} type="button" onClick={() => setLook({ at: i + 1 })} aria-label={`Open photo ${i + 2}`} className="img-zoom relative aspect-[16/10] overflow-hidden rounded-[10px] bg-page">
                <Image src={p} alt="" fill sizes="200px" className="object-cover" />
              </button>
            ))}
          </div>
          {look && <PhotoViewer photos={photos} title={`${d.title}, ${d.place}`} start={look.at} grid={look.grid} onClose={() => setLook(null)} />}

          {/* Transfer tracker */}
          <div className="px-[22px] pt-[20px]">
            <div className="relative grid grid-cols-5">
              <span className="absolute top-[19px] right-[10%] left-[10%] h-[3px] rounded-full bg-[#e3eaf3]" />
              <span className="absolute top-[19px] left-[10%] h-[3px] rounded-full bg-gradient-to-r from-brand-600 to-verified transition-all duration-700" style={{ width: `${(Math.min(d.step, 4) / 4) * 80}%` }} />
              {DEAL_STEPS.map((s, i) => {
                const I = STEP_ICONS[i];
                const state = i < d.step || d.step === 4 ? "done" : i === d.step ? "now" : "next";
                return (
                  <div key={s} className="relative flex flex-col items-center text-center">
                    <span className={`grid size-[40px] place-items-center rounded-full border-2 transition-all duration-500 ${state === "done" ? "border-verified bg-verified text-white" : state === "now" ? "border-brand-600 bg-white text-brand-600 ring-[6px] ring-brand-600/12" : "border-[#d3dce8] bg-white text-[#9aa9bd]"}`}>
                      {state === "done" ? <Check className="size-[18px]" strokeWidth={3} /> : <I className="size-[18px]" />}
                    </span>
                    <span className={`mt-[6px] text-[12.5px] font-semibold ${state === "now" ? "text-brand-700" : state === "done" ? "text-ink" : "text-muted"}`}>{s}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-[18px] p-[14px] sm:p-[22px] md:grid-cols-[minmax(0,1fr)_280px]">
            <div>
              {d.step < 4 ? (
                <>
                  <h3 className="text-[15px] font-bold text-ink">
                    Step {d.step + 1}: {DEAL_STEPS[d.step]}
                  </h3>
                  <p className="text-[12.5px] text-muted">Tick each item as it’s done. The next step unlocks when the list is complete.</p>
                  <ul className="mt-[10px] space-y-[6px]">
                    {CHECKLIST[d.step].map((item, j) => {
                      const on = c[d.step][j];
                      return (
                        <li key={item}>
                          <button onClick={() => toggle(d.step, j)} aria-pressed={on} className={`flex w-full items-center gap-[10px] rounded-[11px] border px-[12px] py-[10px] text-left text-[13.5px] transition ${on ? "border-[#bfe6cd] bg-[#f1fbf5] text-ink" : "border-line text-ink/80 hover:border-brand-200"}`}>
                            <span className={`grid size-[20px] shrink-0 place-items-center rounded-[6px] border-2 transition ${on ? "border-verified bg-verified text-white" : "border-[#c5d1e0]"}`}>{on && <Check className="pop-in size-[12px]" strokeWidth={3.5} />}</span>
                            <span className={on ? "line-through decoration-ink/25" : ""}>{item === "Token amount received" ? `${item} (PKR ${fmtShort(Math.round(d.value * 0.05))})` : item}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  <button onClick={advance} disabled={!stepDone} className="btn-primary mt-[14px] flex h-[42px] items-center gap-[8px] rounded-[11px] px-[18px] text-[14px] font-semibold transition disabled:opacity-45">
                    {d.step === 3 ? "Mark commission paid" : `Complete · move to ${DEAL_STEPS[d.step + 1]}`} <ArrowRight className="size-[16px]" />
                  </button>
                </>
              ) : (
                <div className="pop-in grid place-items-center rounded-[14px] bg-[#f1fbf5] px-[20px] py-[28px] text-center">
                  <span className="grid size-[52px] place-items-center rounded-full bg-verified text-white">
                    <Sparkles className="size-[24px]" />
                  </span>
                  <h3 className="mt-[10px] text-[17px] font-bold text-ink">Deal complete</h3>
                  <p className="text-[13px] text-muted">
                    Commission of <b className="text-ink">{fmtPKR(splitOf(d).total)}</b> is in the December ledger.
                  </p>
                  <Link href="/desk/commissions" className="mt-[10px] text-[13px] font-semibold text-brand-600 hover:underline">
                    View in commissions →
                  </Link>
                </div>
              )}
            </div>
            <aside className="space-y-[12px]">
              <div className="rounded-[12px] bg-page p-[12px]">
                <div className="flex items-center gap-[6px] text-[12px] font-semibold text-muted">
                  <CalendarClock className="size-[14px]" /> Next
                </div>
                <div className="mt-[3px] text-[13.5px] font-semibold text-ink">{NEXT[d.step]}</div>
              </div>
              <Parties d={d} />
              <div className="rounded-[12px] border border-line p-[12px] text-[12.5px]">
                <div className="mb-[4px] font-semibold text-muted">Commission</div>
                {(() => {
                  const s = splitOf(d);
                  return (
                    <>
                      <Row k="Total" v={fmtPKR(s.total)} bold />
                      <Row k={`${member(d.agent).name.split(" ")[0]} (${d.split}%)`} v={fmtPKR(s.agent)} />
                      <Row k="Agency" v={fmtPKR(s.agency)} />
                      {s.cobroker > 0 && <Row k={`Co-broker (${d.cobroker}%)`} v={fmtPKR(s.cobroker)} />}
                    </>
                  );
                })()}
              </div>
            </aside>
          </div>
        </section>
      </div>
    </div>
  );
}

function Row({ k, v, bold }: { k: string; v: string; bold?: boolean }) {
  return (
    <div className="flex justify-between py-[2px]">
      <span className="text-ink/75">{k}</span>
      <span className={`tabular-nums ${bold ? "font-bold text-ink" : "font-semibold text-ink"}`}>{v}</span>
    </div>
  );
}

function Parties({ d }: { d: Deal }) {
  const m = member(d.agent);
  const owner = regById(d.property)?.owner ?? "Tariq Mehmood";
  const people = [
    { role: d.kind === "Rent" ? "Tenant" : "Buyer", name: d.client },
    { role: d.kind === "Rent" ? "Landlord" : "Seller", name: owner },
  ];
  return (
    <div className="rounded-[12px] border border-line p-[12px]">
      <div className="mb-[6px] text-[12px] font-semibold text-muted">Parties</div>
      {people.map((p) => (
        <div key={p.role} className="flex items-center gap-[8px] py-[3px]">
          <span className="grid size-[28px] place-items-center rounded-full bg-brand-50 text-[11px] font-bold text-brand-700">
            {p.name
              .split(" ")
              .map((x) => x[0])
              .join("")}
          </span>
          <span className="text-[13px] font-semibold text-ink">{p.name}</span>
          <span className="ml-auto text-[11.5px] text-muted">{p.role}</span>
        </div>
      ))}
      <div className="flex items-center gap-[8px] py-[3px]">
        <span className="relative size-[28px] overflow-hidden rounded-full">
          <Image src={m.photo} alt="" fill sizes="28px" className="object-cover" />
        </span>
        <span className="text-[13px] font-semibold text-ink">{m.name}</span>
        <span className="ml-auto text-[11.5px] text-muted">Agent</span>
      </div>
    </div>
  );
}

function DealList({ title, deals, sel, onSel }: { title: string; deals: Deal[]; sel: string; onSel: (id: string) => void }) {
  if (!deals.length) return null;
  return (
    <section className="desk-card p-[8px]">
      <h2 className="px-[8px] pt-[4px] pb-[6px] text-[13px] font-bold text-muted">
        {title} ({deals.length})
      </h2>
      {deals.map((d) => {
        const on = d.id === sel;
        return (
          <button key={d.id} onClick={() => onSel(d.id)} className={`flex w-full items-center gap-[10px] rounded-[11px] p-[8px] text-left transition ${on ? "bg-brand-50 ring-1 ring-brand-200" : "hover:bg-page"}`}>
            <span className="relative h-[44px] w-[56px] shrink-0 overflow-hidden rounded-[8px]">
              <Image src={d.img} alt="" fill sizes="56px" className="object-cover" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-[6px]">
                <span className="truncate text-[13.5px] font-semibold text-ink">{d.title}</span>
                <span className="ml-auto text-[12.5px] font-bold whitespace-nowrap text-ink tabular-nums">{fmtShort(d.value)}</span>
              </span>
              <span className="block truncate text-[12px] text-muted">
                {d.client} · {d.step < 4 ? DEAL_STEPS[d.step] : "Completed"}
              </span>
              <span className="mt-[5px] grid grid-cols-5 gap-[3px]">
                {DEAL_STEPS.map((s, i) => (
                  <span key={s} className={`h-[4px] rounded-full transition-colors duration-500 ${i < d.step || d.step === 4 ? "bg-verified" : i === d.step ? "bg-brand-600" : "bg-[#e3eaf3]"}`} />
                ))}
              </span>
            </span>
          </button>
        );
      })}
    </section>
  );
}
