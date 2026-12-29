"use client";

/**
 * Forms people fill in on the site: a 360 tour, overseas help, an investment plan, a bid. Kept in this browser until there
 * is a server, and shown in the admin dashboard. Each form also opens WhatsApp with the details, so it does reach the team.
 */
import { useSyncExternalStore } from "react";
import { CONTACT } from "./site";

export const REQUEST_KINDS = { tour: "360 tour", overseas: "Overseas help", plan: "Investment plan", bid: "Auction bid", publish: "Developer update" } as const;
export type RequestKind = keyof typeof REQUEST_KINDS;
export type SiteRequest = { id: string; kind: RequestKind; at: number; name: string; phone: string; about: string; status: "New" | "Contacted" | "Done"; /** what was asked for, for the page that sent it */ ref?: string; amount?: number };

const KEY = "zamulk-requests-v1";
const NONE: SiteRequest[] = [];
let rows = NONE;
let loaded = false;
const subs = new Set<() => void>();
function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    rows = JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    rows = NONE;
  }
}
function save(next: SiteRequest[]) {
  rows = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(rows));
  } catch {
    // Storage is full or blocked: it stays for this visit
  }
  subs.forEach((f) => f());
}
const subscribe = (f: () => void) => {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
};
export const useRequests = () => useSyncExternalStore(subscribe, () => (load(), rows), () => NONE);
export function addRequest(r: Pick<SiteRequest, "kind" | "name" | "phone" | "about" | "ref" | "amount">) {
  load();
  save([{ ...r, id: `${r.kind}-${Date.now().toString(36)}`, at: Date.now(), status: "New" }, ...rows]);
}
export const setRequest = (id: string, status: SiteRequest["status"]) => (load(), save(rows.map((r) => (r.id === id ? { ...r, status } : r))));

/** Opens WhatsApp to the Zamulk team with the message ready to send. */
export const tellTeam = (lines: (string | false | undefined)[]) => window.open(`${CONTACT.whatsapp}?text=${encodeURIComponent(lines.filter(Boolean).join("\n"))}`, "_blank", "noopener");
