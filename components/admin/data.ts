"use client";

import { useSyncExternalStore } from "react";
import { account, useAccount, type MyListing, type User } from "@/lib/account";
import { brokers } from "@/lib/agents";

/** Example queue. Anything published from Add property in this browser joins it. */
let queue: (MyListing & { by: string })[] = [
  { id: "ZM-2052", title: "1 Kanal house", place: "DHA Phase 6, Lahore", price: 79_000_000, purpose: "Sell", img: "/img/px/house-12.webp", status: "In review", views: 0, enquiries: 0, added: "24 Dec", by: "Grand Associates" },
  { id: "ZM-2051", title: "3 bed flat", place: "Clifton, Karachi", price: 195_000, purpose: "Rent", img: "/img/px/flat-5.webp", status: "In review", views: 0, enquiries: 0, added: "24 Dec", by: "Sapphire Estate" },
  { id: "ZM-2049", title: "5 Marla plot", place: "Citi Housing, Faisalabad", price: 2_700_000, purpose: "Sell", img: "/img/px/plot-3.webp", status: "In review", views: 0, enquiries: 0, added: "23 Dec", by: "Private seller" },
  { id: "ZM-2041", title: "10 Marla house", place: "Bahria Town Phase 8, Rawalpindi", price: 32_500_000, purpose: "Sell", img: "/img/px/house-1.webp", status: "Live", views: 486, enquiries: 14, added: "12 Dec", by: "Enclave Properties" },
  { id: "ZM-2038", title: "2 bed flat", place: "E-11, Islamabad", price: 115_000, purpose: "Rent", img: "/img/px/flat-4.webp", status: "Live", views: 312, enquiries: 9, added: "9 Dec", by: "Sapphire Estate" },
];
let agents = brokers.map((b) => ({ id: b.id, name: b.name, agency: b.agency, photo: b.photo, deals: b.deals, verified: b.verified }));
const subs = new Set<() => void>();
const sub = (f: () => void) => (subs.add(f), () => void subs.delete(f));
const tell = () => subs.forEach((f) => f());

const nameOf = (u?: User) => u?.agency?.name ?? u?.name ?? "Private seller";
export function useQueue() {
  const { accounts, listings } = useAccount().everyone;
  const rest = useSyncExternalStore(sub, () => queue, () => queue);
  return [...listings.map((l) => ({ ...l, by: nameOf(accounts.find((u) => u.phone === l.owner)) })), ...rest];
}
export function decide(id: string, status: MyListing["status"], why?: string) {
  edit(id, { status, why });
}
/** Changes anything about a listing someone sent. */
export function edit(id: string, patch: Partial<MyListing>) {
  account.editListing(id, patch);
  queue = queue.map((l) => (l.id === id ? { ...l, ...patch } : l));
  tell();
}
/** What the team decided about anything else (a user blocked, a post hidden), by "module:id". Kept in this browser. */
const KEY = "zamulk-admin-v1";
const NO_MARKS: Record<string, string> = {};
let marks = NO_MARKS;
let loaded = false;
function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    marks = JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    marks = NO_MARKS;
  }
}
export const useMarks = () => useSyncExternalStore(sub, () => (load(), marks), () => NO_MARKS);
export function mark(key: string, status: string) {
  load();
  marks = { ...marks, [key]: status };
  try {
    localStorage.setItem(KEY, JSON.stringify(marks));
  } catch {
    // Kept for this visit only
  }
  tell();
}

/** Agencies that signed up in this browser come first, then the examples. */
export function useAgents() {
  const { accounts } = useAccount().everyone;
  const rest = useSyncExternalStore(sub, () => agents, () => agents);
  return [...accounts.flatMap((u) => (u.agency ? [{ id: u.phone, name: u.name, agency: u.agency.name, photo: u.agency.photo ?? "", deals: 0, verified: u.agency.verified }] : [])), ...rest];
}
export function verify(id: string, verified: boolean) {
  account.verifyAgency(id, verified);
  agents = agents.map((a) => (a.id === id ? { ...a, verified } : a));
  tell();
}
