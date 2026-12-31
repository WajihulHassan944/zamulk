"use client";

/** The developer dashboard's data: a sample company until there is a server. Changes stay in this browser. */
import { useSyncExternalStore } from "react";
import type { Message } from "./messages";
import { projects, type Project } from "./projects";

export const SAMPLE_COMPANY = { name: "Ravi Builders", person: "Omar Farooq", city: "Lahore" };
export const UNIT_STATES = ["Available", "Booked", "Sold"] as const;
export type UnitState = (typeof UNIT_STATES)[number];
export const LEAD_STATES = ["New", "Contacted", "Visiting", "Booked"] as const;
export type LeadState = (typeof LEAD_STATES)[number];

export type DevProject = { id: string; name: string; city: string; place: string; img: string; built: number; keys: string; status: "Live" | "In review"; downPct: number; years: number; plans: { unit: string; price: number }[] };
export type Unit = { id: string; project: string; no: string; type: string; price: number; state: UnitState; buyer?: string; paid: number };
export type DevLead = { id: string; name: string; from: string; project: string; wants: string; ago: string; state: LeadState };
type State = { projects: DevProject[]; units: Unit[]; leads: DevLead[] };

const BUYERS = ["Hamza Sheikh", "Nadia Iqbal", "Tariq Mehmood", "Ayesha Noor", "Bilal Aslam", "Sadia Rauf", "Imran Qureshi", "Farah Javed"];
const fromSite = (p: Project): DevProject => ({ id: p.id, name: p.name, city: p.city, place: p.location, img: p.img, built: p.progress, keys: p.keys.label, status: "Live", downPct: p.downPct, years: p.years, plans: p.plans });
const mine = projects.filter((p) => p.developer === SAMPLE_COMPANY.name).map(fromSite);
const SAMPLE: State = {
  projects: mine,
  units: mine.flatMap((p, a) =>
    p.plans.flatMap((u, b) =>
      Array.from({ length: 6 }, (_, i): Unit => {
        const k = (a * 7 + b * 5 + i * 3) % 10;
        const state: UnitState = k < 4 ? "Sold" : k < 6 ? "Booked" : "Available";
        return { id: `${p.id}-${b}-${i}`, project: p.id, no: /plot/i.test(u.unit) ? `Plot ${b * 40 + i + 11}` : `${String.fromCharCode(65 + b)}-${(i + 1) * 100 + b + 1}`, type: u.unit, price: u.price, state, buyer: state === "Available" ? undefined : BUYERS[(a * 3 + b * 2 + i) % BUYERS.length], paid: state === "Sold" ? 1 + ((i * 4 + b) % 9) : 0 };
      }),
    ),
  ),
  leads: [
    { id: "d1", name: "Kamran Yousaf", from: "WhatsApp", project: "zaiton-gardens-apartments", wants: "2 bed, higher floor, on instalments", ago: "20 min ago", state: "New" },
    { id: "d2", name: "Saima Tariq", from: "Call", project: "chenab-greens", wants: "5 Marla plot, corner if there is one", ago: "2 h ago", state: "New" },
    { id: "d3", name: "Asad Mirza", from: "WhatsApp", project: "zaiton-gardens-apartments", wants: "Lives in Dubai, wants a video call", ago: "Yesterday", state: "Contacted" },
    { id: "d4", name: "Rabia Anwar", from: "Website", project: "chenab-greens", wants: "Two 3 Marla plots side by side", ago: "Yesterday", state: "Visiting" },
    { id: "d5", name: "Junaid Akhtar", from: "WhatsApp", project: "zaiton-gardens-apartments", wants: "1 bed as an investment", ago: "2 days ago", state: "Booked" },
  ],
};

const KEY = "zamulk-developer-v1";
let state = SAMPLE;
let loaded = false;
const subs = new Set<() => void>();
function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    state = { ...SAMPLE, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  } catch {
    state = SAMPLE;
  }
}
function set(next: Partial<State>) {
  load();
  state = { ...state, ...next };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Kept for this visit only
  }
  subs.forEach((f) => f());
}
const subscribe = (f: () => void) => {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
};
export const useDeveloper = () => useSyncExternalStore(subscribe, () => (load(), state), () => SAMPLE);

export const developer = {
  addProject: (p: DevProject) => (load(), set({ projects: [p, ...state.projects] })),
  editProject: (id: string, patch: Partial<DevProject>) => (load(), set({ projects: state.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
  addUnits: (units: Unit[]) => (load(), set({ units: [...units, ...state.units] })),
  setUnit: (id: string, to: UnitState, buyer?: string) => (load(), set({ units: state.units.map((u) => (u.id === id ? { ...u, state: to, buyer: to === "Available" ? undefined : (buyer ?? u.buyer), paid: to === "Sold" ? Math.max(1, u.paid) : 0 } : u)) })),
  setLead: (id: string, to: LeadState) => (load(), set({ leads: state.leads.map((l) => (l.id === id ? { ...l, state: to } : l)) })),
};

/** What a buyer pays on booking and each month. */
export function planFor(p: Pick<DevProject, "downPct" | "years">, price: number) {
  const down = (price * p.downPct) / 100;
  const months = Math.max(1, p.years * 12);
  return { down, months, monthly: (price - down) / months };
}

/** How the example enquiries started. */
const AGO: Record<string, number> = { "20 min ago": 0.33, "2 h ago": 2, Yesterday: 26, "2 days ago": 49 };
export const leadTalk = (l: DevLead, now: number): Message[] => [
  ...(l.from === "Call" ? [{ at: now - AGO[l.ago] * 3.6e6 - 60_000, from: "buyer" as const, text: `${l.name.split(" ")[0]} called`, via: "call" as const }] : []),
  { at: now - (AGO[l.ago] ?? 0) * 3.6e6, from: "buyer", text: `Assalam o Alaikum. ${l.wants}.`, via: l.from === "WhatsApp" ? "WhatsApp" : undefined },
];
