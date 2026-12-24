"use client";

import { useSyncExternalStore } from "react";
import { account, useAccount, type MyListing } from "@/lib/account";
import { brokers } from "@/lib/agents";

/** Example queue. Anything published from Add property in this browser joins it. */
let queue: (MyListing & { by: string })[] = [
  { id: "ZM-2052", title: "1 Kanal house", place: "DHA Phase 6, Lahore", price: 79_000_000, purpose: "Sell", img: "/img/px/house-12.webp", status: "In review", views: 0, enquiries: 0, added: "24 Dec", by: "Grand Associates" },
  { id: "ZM-2051", title: "3 bed flat", place: "Clifton, Karachi", price: 195_000, purpose: "Rent", img: "/img/px/flat-5.webp", status: "In review", views: 0, enquiries: 0, added: "24 Dec", by: "Sapphire Estate" },
  { id: "ZM-2049", title: "5 Marla plot", place: "Citi Housing, Faisalabad", price: 2_700_000, purpose: "Sell", img: "/img/px/plot-3.webp", status: "In review", views: 0, enquiries: 0, added: "23 Dec", by: "Private seller" },
  { id: "ZM-2041", title: "10 Marla house", place: "Bahria Town Phase 8, Rawalpindi", price: 32_500_000, purpose: "Sell", img: "/img/px/house-1.webp", status: "Live", views: 486, enquiries: 14, added: "12 Dec", by: "Enclave Properties" },
  { id: "ZM-2038", title: "2 bed flat", place: "E-11, Islamabad", price: 115_000, purpose: "Rent", img: "/img/px/flat-4.webp", status: "Live", views: 312, enquiries: 9, added: "9 Dec", by: "Sapphire Estate" },
];
let agents = brokers.map((b, i) => ({ id: b.id, name: b.name, agency: b.agency, photo: b.photo, deals: b.deals, verified: i < 4 }));
const subs = new Set<() => void>();
const sub = (f: () => void) => (subs.add(f), () => void subs.delete(f));
const tell = () => subs.forEach((f) => f());

export function useQueue() {
  const { listings, user } = useAccount();
  const rest = useSyncExternalStore(sub, () => queue, () => queue);
  return [...listings.map((l) => ({ ...l, by: user?.name ?? "Private seller" })), ...rest];
}
export function decide(id: string, status: MyListing["status"]) {
  account.setStatus(id, status);
  queue = queue.map((l) => (l.id === id ? { ...l, status } : l));
  tell();
}
export const useAgents = () => useSyncExternalStore(sub, () => agents, () => agents);
export function verify(id: string, verified: boolean) {
  agents = agents.map((a) => (a.id === id ? { ...a, verified } : a));
  tell();
}
