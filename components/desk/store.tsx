"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useAccount } from "@/lib/account";
import { useTalks } from "@/lib/messages";
import { DEALS, LEADS, REGISTER, type Deal, type Lead, type RegItem, type RegStatus, type Stage } from "@/lib/desk";

/** Stale listings outside the demo rows (the agency has 312 in total). Cleared by "Re-confirm all". */
const HIDDEN_STALE = 13;

type Toast = { id: number; text: string; tone?: "ok" | "info" };

type Desk = {
  register: RegItem[];
  leads: Lead[];
  staleCount: number;
  isStale: (r: RegItem) => boolean;
  confirm: (ids: string[]) => void;
  confirmAll: () => void;
  setStatus: (id: string, s: RegStatus) => void;
  togglePublish: (id: string) => void;
  assign: (ids: string[], agent: string) => void;
  publish: (ids: string[]) => void;
  addProperty: (r: RegItem) => void;
  moveLead: (id: string, stage: Stage) => void;
  addLead: (l: Lead) => void;
  deals: Deal[];
  markPaid: (id: string) => void;
  addDeal: (d: Deal) => void;
  setDealStep: (id: string, step: number) => void;
  toasts: Toast[];
  toast: (text: string, tone?: Toast["tone"]) => void;
};

const Ctx = createContext<Desk | null>(null);

export function DeskProvider({ children }: { children: ReactNode }) {
  const [register, setRegister] = useState(REGISTER);
  const [added, setLeads] = useState(LEADS);
  const [moved, setMoved] = useState<Record<string, Stage>>({});
  const talks = useTalks();
  const agency = useAccount().user?.agency?.name ?? "Enclave Properties";
  // People who wrote to this agency on the website are leads too
  const leads = useMemo(
    () => [
      ...Object.values(talks)
        .filter((x) => x.t.id.startsWith("ask-") && x.t.seller === agency)
        .map((x): Lead => ({ id: x.t.id, name: x.t.buyer, phone: "", source: "Zamulk", need: x.t.about, budget: "Not said", stage: moved[x.t.id] ?? "New", agent: "ali", last: "Wrote to you" })),
      ...added,
    ],
    [talks, agency, moved, added],
  );
  const [deals, setDeals] = useState(DEALS);
  const [hidden, setHidden] = useState(HIDDEN_STALE);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((text: string, tone: Toast["tone"] = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, text, tone }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const isStale = useCallback((r: RegItem) => r.confirmedDays >= 7 && (r.status === "Available" || r.status === "Booked"), []);

  const value = useMemo<Desk>(
    () => ({
      register,
      leads,
      staleCount: hidden + register.filter(isStale).length,
      isStale,
      confirm: (ids) => setRegister((rs) => rs.map((r) => (ids.includes(r.id) ? { ...r, confirmedDays: 0 } : r))),
      confirmAll: () => {
        setRegister((rs) => rs.map((r) => (isStale(r) ? { ...r, confirmedDays: 0 } : r)));
        setHidden(0);
      },
      setStatus: (id, s) => setRegister((rs) => rs.map((r) => (r.id === id ? { ...r, status: s, confirmedDays: 0, published: s === "Available" || s === "Booked" ? r.published : false } : r))),
      togglePublish: (id) => setRegister((rs) => rs.map((r) => (r.id === id ? { ...r, published: !r.published } : r))),
      assign: (ids, agent) => setRegister((rs) => rs.map((r) => (ids.includes(r.id) ? { ...r, agent } : r))),
      publish: (ids) => setRegister((rs) => rs.map((r) => (ids.includes(r.id) && r.status !== "Sold" && r.status !== "Rented" ? { ...r, published: true } : r))),
      addProperty: (r) => setRegister((rs) => [r, ...rs]),
      moveLead: (id, stage) => id.startsWith("ask-") ? setMoved((m) => ({ ...m, [id]: stage })) : setLeads((ls) => ls.map((l) => (l.id === id ? { ...l, stage, last: "Just now" } : l))),
      addLead: (l) => setLeads((ls) => [l, ...ls]),
      deals,
      markPaid: (id) => setDeals((ds) => ds.map((d) => (d.id === id ? { ...d, status: "Paid", step: 4, month: d.month ?? "2026-12" } : d))),
      addDeal: (d) => setDeals((ds) => [d, ...ds]),
      // Reaching "Transfer" books the commission into this month; "Commission paid" marks it paid.
      setDealStep: (id, step) =>
        setDeals((ds) => ds.map((d) => (d.id === id ? { ...d, step, status: step === 4 ? "Paid" : step === 3 ? "Due" : "Pending", month: step >= 3 ? (d.month ?? "2026-12") : undefined } : d))),
      toasts,
      toast,
    }),
    [register, leads, deals, hidden, isStale, toasts, toast],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useDesk() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useDesk must be used inside DeskProvider");
  return v;
}

export const SMALL_BTN = "flex h-[32px] w-full items-center gap-[6px] rounded-[9px] border border-[#d9e1ec] bg-white px-[10px] text-left text-[12.5px] whitespace-nowrap text-ink transition hover:border-brand-400";
