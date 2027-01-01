"use client";

/**
 * Changes an approved agency or developer asks for. The site keeps showing what was approved until the team has checked the
 * new details against their papers. An agency's own page (cover, about, services) works the same way.
 * Kept in this browser until there is a server.
 */
import { useSyncExternalStore } from "react";
import { account, type Paper } from "./account";
import { NAMES, type Told, type Values } from "./profile";

export type { Values } from "./profile";
export type Change = { id: string; kind: "page" | "agency" | "company"; /** the account's phone, or the address of a page */ key: string; name: string; was: Values; next: Values; papers?: Paper[]; at: number; status: "Waiting" | "Approved" | "Refused"; why?: string };
export const WHAT = { page: "Agency page", agency: "Agency details", company: "Company details" } as const;
export const LABELS: Record<string, string> = { ...NAMES, name: "Name", office: "Office address", phone: "Office phone", tagline: "Short line", areas: "Areas", team: "Team", photo: "Logo", cover: "Cover photo", logo: "Logo", about: "About", services: "What they do", hours: "Open", since: "Working since", langs: "Languages", gallery: "Office photos" };
export const isPhoto = (field: string) => ["photo", "cover", "logo", "gallery"].includes(field);

const KEY = "zamulk-changes-v1";
/** An example, so the page can be judged before anyone sends one. */
const FIRST: Change[] = [
  {
    id: "c-sample", kind: "agency", key: "sample-grand", name: "Grand Associates", at: Date.UTC(2026, 11, 30, 9),
    was: { office: "Office 3, Civic Centre, Bahria Town Phase 4", phone: "+92 51 111 000 222" }, next: { office: "2nd floor, Giga Mall, GT Road, Rawalpindi", phone: "+92 51 111 000 222" },
    papers: [{ kind: "Registration or licence", name: "Registration.pdf" }, { kind: "Proof of office address", name: "Rent agreement, Giga Mall.pdf" }], status: "Waiting",
  },
];
let state = FIRST;
let loaded = false;
const subs = new Set<() => void>();
function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const kept = localStorage.getItem(KEY);
    if (kept) state = JSON.parse(kept);
  } catch {
    state = FIRST;
  }
}
/** False when the browser had no room, which photos can cause. */
function save(next: Change[]) {
  state = next;
  let kept = true;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    kept = false;
  }
  subs.forEach((f) => f());
  return kept;
}
const subscribe = (f: () => void) => {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
};
export const useChanges = () => useSyncExternalStore(subscribe, () => (load(), state), () => FIRST);

const same = (a: Values[string], b: Values[string]) => JSON.stringify(a ?? "") === JSON.stringify(b ?? "");
export const changed = (c: Pick<Change, "was" | "next">) => Object.keys(c.next).filter((k) => !same(c.was[k], c.next[k]));

/** Sends new details to the team. A second try before they looked replaces the first. */
export function propose(c: Pick<Change, "kind" | "key" | "name" | "was" | "next" | "papers">) {
  load();
  const rest = state.filter((x) => !(x.kind === c.kind && x.key === c.key && x.status === "Waiting"));
  if (!changed(c).length) return save(rest);
  return save([{ ...c, id: `c-${Date.now().toString(36)}`, at: Date.now(), status: "Waiting" }, ...rest]);
}
export function settle(id: string, ok: boolean, why?: string) {
  load();
  const c = state.find((x) => x.id === id);
  if (!c) return;
  if (ok && c.kind !== "page") account.approve(c.key, c.kind, Object.fromEntries(changed(c).map((k) => [k, c.next[k]])));
  save(state.map((x) => (x.id === id ? { ...x, status: ok ? "Approved" : "Refused", why } : x)));
}

export const waitingOf = (all: Change[], kind: Change["kind"], key: string) => all.find((c) => c.kind === kind && c.key === key && c.status === "Waiting");
export const lastOf = (all: Change[], kind: Change["kind"], key: string) => all.find((c) => c.kind === kind && c.key === key);

/** What an agency that signed up here starts its page with: its own answers. */
export const pageFirst = (a: Told): Values => ({ services: a.services, since: a.since, langs: a.langs, hours: a.hours });
/** What an agency's page says before it changes anything. */
const PAGES: Record<string, Values> = {
  "enclave-properties": { about: "We help families buy and sell in Bahria Town and DHA. Every home we list has been visited by someone from our team.", services: ["Buying and selling", "Renting", "Plots and files", "Overseas buyers"], hours: "Monday to Saturday, 10 AM to 8 PM", since: "2011", langs: ["Urdu", "English"] },
};
/** What is on the site: the first version with everything approved since. */
export const liveOf = <T extends Values>(all: Change[], kind: Change["kind"], key: string, first: T): T => all.filter((c) => c.kind === kind && c.key === key && c.status === "Approved").reduceRight<T>((v, c) => ({ ...v, ...c.next }), first);
export const pageOf = (all: Change[], key: string, /** what they said at sign-up */ first?: Values): Values => liveOf(all, "page", key, first ?? PAGES[key] ?? {});
