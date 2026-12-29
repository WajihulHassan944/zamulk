"use client";

/**
 * What a person keeps about each enquiry: how far it is, their offer, a private note, a reminder and what they
 * checked. Homes are kept by listing id, people asking by their own id. Stays in this browser until there is a server.
 */
import { useSyncExternalStore } from "react";
import { listings, type Listing } from "./listings";

export const STAGES = ["Waiting", "Replied", "Visit planned", "Offer made", "Closed"] as const;
export type Stage = (typeof STAGES)[number];
export type Mark = { stage?: Stage; reason?: string; note?: string; /** 2027-01-04 */ follow?: string; offer?: number; checks?: string[]; replies?: { at: number; text: string }[]; log?: { at: number; text: string }[] };

const KEY = "zamulk-enquiries-v1";
type State = Record<string, Mark>;
const EMPTY: State = {};
let state: State = EMPTY;
let loaded = false;
const subs = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    state = JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    state = EMPTY;
  }
}
function save(next: State) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage is full or blocked: it still works until the page is closed
  }
  subs.forEach((f) => f());
}
function subscribe(f: () => void) {
  subs.add(f);
  const other = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    loaded = false;
    load();
    f();
  };
  window.addEventListener("storage", other);
  return () => {
    subs.delete(f);
    window.removeEventListener("storage", other);
  };
}
export const useMarks = () => useSyncExternalStore(subscribe, () => (load(), state), () => EMPTY);

/** Changes one enquiry; `says` is the line it adds to the history. */
function change(id: string, next: Partial<Mark>, says?: string) {
  load();
  const was = state[id] ?? {};
  save({ ...state, [id]: { ...was, ...next, log: says ? [{ at: Date.now(), text: says }, ...(was.log ?? [])].slice(0, 40) : was.log } });
}

const HOUR = 3_600_000;
/** What the sample person has asked about: listing, how, hours ago, the question, and how far it is. */
const SAMPLE: [id: string, via: "whatsapp" | "call", hours: number, ask: string | undefined, mark: (now: number) => Mark][] = [
  ["bt8-8m-usman", "whatsapp", 2, "Is it still available?", () => ({})],
  ["bt8-1k-sector-f", "whatsapp", 20, "Can I see the papers?", () => ({ checks: ["papers"] })],
  ["bt8-10m-overseas-a", "call", 27, undefined, () => ({ note: "Corner of the street, close to the mosque. Ask about the gas meter." })],
  ["isb-10m-enclave", "whatsapp", 75, "What is the final price?", (now) => ({ stage: "Offer made", offer: 42_000_000, follow: isoDay(new Date(now + 24 * HOUR)), log: [{ at: now - 26 * HOUR, text: "You offered PKR 4.2 Crore" }, { at: now - 50 * HOUR, text: "Marked as replied" }] })],
  ["rent-bt8-apt", "whatsapp", 98, "What is the security deposit?", (now) => ({ stage: "Replied", note: "Deposit is two months. Free from the 5th.", log: [{ at: now - 95 * HOUR, text: "Marked as replied" }] })],
  ["lhr-flat-gulberg", "call", 190, undefined, (now) => ({ stage: "Closed", reason: "Over my budget", log: [{ at: now - 170 * HOUR, text: "Closed: over my budget" }] })],
];
export const sampleLeads = () => SAMPLE.map(([id, via, hours, ask]) => ({ id, via, ask, at: Date.now() - hours * HOUR }));
export const SAMPLE_ASKED = SAMPLE.map(([id]) => id);

export const enquiry = {
  change,
  sample(on: boolean) {
    load();
    const rest = Object.fromEntries(Object.entries(state).filter(([id]) => !SAMPLE_ASKED.includes(id)));
    save(on ? { ...rest, ...Object.fromEntries(SAMPLE.map(([id, , , , mark]) => [id, mark(Date.now())])) } : rest);
  },
};

/** A booked visit moves an enquiry on by itself; an offer or a closed one is already past that. */
export const stageOf = (m: Mark | undefined, visit: boolean): Stage => (visit && (!m?.stage || m.stage === "Waiting" || m.stage === "Replied") ? "Visit planned" : (m?.stage ?? "Waiting"));

export const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const dayName = (d: Date) => d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }).replace(",", "");
/** "Today, 11:20 AM", "Yesterday, 4:05 PM", "Sat 27 Dec" */
export function whenSaid(at: number, now: number) {
  const d = new Date(at);
  const days = Math.round((new Date(isoDay(new Date(now))).getTime() - new Date(isoDay(d)).getTime()) / (24 * HOUR));
  return days > 1 ? dayName(d) : `${days ? "Yesterday" : "Today"}, ${d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
}

/**
 * What the same kind of property asks in the same society, each worked out for the size of this one: close sizes if
 * there are enough, otherwise every size. Never the whole city, where cheaper societies would make any price look
 * high. Null with too few to say.
 */
export function priceAround(l: Listing) {
  const here = listings.filter((x) => x.id !== l.id && x.city === l.city && x.society === l.society && x.purpose === l.purpose && x.kind === l.kind);
  const close = here.filter((x) => x.marla >= l.marla * 0.7 && x.marla <= l.marla * 1.4);
  const pool = close.length >= 5 ? close : here;
  if (pool.length < 5) return null;
  const v = pool.map((x) => (x.price / x.marla) * l.marla).sort((a, b) => a - b);
  const middle = v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2;
  return { n: v.length, of: l.society, middle, low: Math.min(v[0], l.price), high: Math.max(v[v.length - 1], l.price), off: Math.round((l.price / middle - 1) * 100) };
}

/* ---- People asking about your own property. Examples until the site is connected. ---- */
export type Person = { id: string; name: string; city: string; /** index into EXAMPLES */ home: 0 | 1; hours: number; wants: string; budget: number; ready: string; offer?: number; said: { me?: boolean; text: string; hours: number }[]; stage?: Stage };
export const PEOPLE: Person[] = [
  { id: "p-usman", name: "Usman Baig", city: "Rawalpindi", home: 0, hours: 0.2, wants: "10 Marla house, ready to move in", budget: 33_000_000, ready: "This month", said: [{ text: "Assalam o Alaikum. Can I visit the 10 Marla house on Sunday?", hours: 0.2 }] },
  { id: "p-hira", name: "Hira Tahir", city: "Islamabad", home: 1, hours: 2, wants: "Furnished flat for a family of three", budget: 120_000, ready: "From 1 January", said: [{ text: "Is the E-11 flat furnished?", hours: 2.1 }, { text: "Also, which floor is it on?", hours: 2 }] },
  { id: "p-fahad", name: "Fahad Raza", city: "Dubai, UAE", home: 0, hours: 26, wants: "House for parents, near a mosque", budget: 31_000_000, ready: "Within 3 months", offer: 30_500_000, stage: "Offer made", said: [{ text: "What is your final price for the house?", hours: 30 }, { me: true, text: "It is slightly negotiable. What do you have in mind?", hours: 28 }, { text: "I can do 3.05 crore, full payment.", hours: 26 }] },
  { id: "p-saad", name: "Saad Mehmood", city: "Islamabad", home: 1, hours: 52, wants: "2 bed flat close to work in F-11", budget: 110_000, ready: "Next month", stage: "Replied", said: [{ text: "Is parking included in the rent?", hours: 53 }, { me: true, text: "Yes, one covered space in the basement.", hours: 52 }] },
];
