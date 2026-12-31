"use client";

/**
 * What a person keeps about each enquiry: a private note, a reminder, and whether it is over. Homes are kept by listing
 * id, people asking by their own id. The messages are in lib/messages.ts. Stays in this browser until there is a server.
 */
import { useSyncExternalStore } from "react";
import { listings, type Listing } from "./listings";
import type { Message, Side } from "./messages";

export type Mark = { /** why it is over */ closed?: string; note?: string; /** 2027-01-04 */ follow?: string; log?: { at: number; text: string }[]; /** the example conversation of the sample person */ talk?: Message[] };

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
type Said = [hours: number, from: Side, text: string];
/** What the sample person has asked about: listing, how, hours ago, the question, what was said next, and their own notes. */
const SAMPLE: [id: string, via: "whatsapp" | "call" | "message", hours: number, ask: string | undefined, said: Said[], mark?: (now: number) => Mark][] = [
  ["bt8-8m-usman", "message", 2, undefined, [[2, "buyer", "Assalam o Alaikum. Is it still available?"], [1.8, "seller", "Wa alaikum assalam. Yes, it is. Would you like to see it this week?"]]],
  ["bt8-1k-sector-f", "message", 20, undefined, [[20, "buyer", "Can I see the papers?"]]],
  ["bt8-10m-overseas-a", "call", 27, undefined, [], () => ({ note: "Corner of the street, close to the mosque. Ask about the gas meter." })],
  ["isb-10m-enclave", "message", 75, undefined, [[75, "buyer", "What is the final price?"], [74, "seller", "The owner wants 4.35 crore. What can you do?"], [26, "buyer", "I can offer PKR 4.2 crore, full payment."]], (now) => ({ follow: isoDay(new Date(now + 24 * HOUR)) })],
  ["rent-bt8-apt", "message", 98, undefined, [[98, "buyer", "What is the security deposit?"], [95, "seller", "Two months. The flat is free from the 5th."]], () => ({ note: "Deposit is two months." })],
  ["lhr-flat-gulberg", "call", 190, undefined, [], () => ({ closed: "Over my budget" })],
];
export const sampleLeads = () => SAMPLE.map(([id, via, hours, ask]) => ({ id, via, ask, at: Date.now() - hours * HOUR }));
export const SAMPLE_ASKED = SAMPLE.map(([id]) => id);

export const enquiry = {
  change,
  sample(on: boolean) {
    load();
    const rest = Object.fromEntries(Object.entries(state).filter(([id]) => !SAMPLE_ASKED.includes(id)));
    const now = Date.now();
    save(on ? { ...rest, ...Object.fromEntries(SAMPLE.map(([id, , , , said, mark]) => [id, { ...mark?.(now), talk: said.map(([h, from, text]) => ({ at: now - h * HOUR, from, text })) }])) } : rest);
  },
};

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
export type Person = { id: string; name: string; city: string; /** index into EXAMPLES */ home: 0 | 1; hours: number; wants: string; budget: number; ready: string; offer?: number; said: { me?: boolean; text: string; hours: number }[] };
export const PEOPLE: Person[] = [
  { id: "p-usman", name: "Usman Baig", city: "Rawalpindi", home: 0, hours: 0.2, wants: "10 Marla house, ready to move in", budget: 33_000_000, ready: "This month", said: [{ text: "Assalam o Alaikum. Can I visit the 10 Marla house on Sunday?", hours: 0.2 }] },
  { id: "p-hira", name: "Hira Tahir", city: "Islamabad", home: 1, hours: 2, wants: "Furnished flat for a family of three", budget: 120_000, ready: "From 1 January", said: [{ text: "Is the E-11 flat furnished?", hours: 2.1 }, { text: "Also, which floor is it on?", hours: 2 }] },
  { id: "p-fahad", name: "Fahad Raza", city: "Dubai, UAE", home: 0, hours: 26, wants: "House for parents, near a mosque", budget: 31_000_000, ready: "Within 3 months", offer: 30_500_000, said: [{ text: "What is your final price for the house?", hours: 30 }, { me: true, text: "It is slightly negotiable. What do you have in mind?", hours: 28 }, { text: "I can do 3.05 crore, full payment.", hours: 26 }] },
  { id: "p-saad", name: "Saad Mehmood", city: "Islamabad", home: 1, hours: 52, wants: "2 bed flat close to work in F-11", budget: 110_000, ready: "Next month", said: [{ text: "Is parking included in the rent?", hours: 53 }, { me: true, text: "Yes, one covered space in the basement.", hours: 52 }] },
];
export const personTalk = (p: Person, now: number): Message[] => p.said.map((s) => ({ at: now - s.hours * HOUR, from: s.me ? "seller" : "buyer", text: s.text }));
