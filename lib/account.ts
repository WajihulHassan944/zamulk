"use client";

/**
 * Who is signed in, and what they listed or booked. Frontend only for now: everything stays in this
 * browser, and no code is really sent. Swap the bodies of these functions for API calls later.
 */
import { useSyncExternalStore } from "react";

export type Role = "member" | "agent";
export type User = { name: string; phone: string; role: Role };
export type MyListing = {
  id: string; title: string; place: string; price: number; purpose: "Sell" | "Rent"; img: string;
  status: "In review" | "Live" | "Rejected" | "Sold"; views: number; enquiries: number; added: string;
};
export type Visit = { id: string; day: string; time: string };
type State = { user: User | null; listings: MyListing[]; visits: Visit[] };

const KEY = "zamulk-account-v1";
/** Example rows, so the dashboards can be judged before there is a backend. */
export const EXAMPLES: MyListing[] = [
  { id: "ZM-2041", title: "10 Marla house", place: "Bahria Town Phase 8, Rawalpindi", price: 32_500_000, purpose: "Sell", img: "/img/px/house-1.webp", status: "Live", views: 486, enquiries: 14, added: "12 Dec" },
  { id: "ZM-2038", title: "2 bed flat", place: "E-11, Islamabad", price: 115_000, purpose: "Rent", img: "/img/px/flat-4.webp", status: "Live", views: 312, enquiries: 9, added: "9 Dec" },
];
const EMPTY: State = { user: null, listings: [], visits: [] };

let state = EMPTY;
let loaded = false;
const subs = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    state = { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  } catch {}
}
function set(next: Partial<State>) {
  load();
  state = { ...state, ...next };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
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

/** `ready` is false while the server's HTML is still showing, before we can know who is signed in. */
export function useAccount() {
  const s = useSyncExternalStore(subscribe, () => (load(), state), () => null);
  return { ...(s ?? EMPTY), ready: s !== null };
}

export const account = {
  signIn: (user: User) => set({ user }),
  signOut: () => set({ user: null }),
  addListing: (l: MyListing) => {
    load();
    set({ listings: [l, ...state.listings] });
  },
  /** One visit per property: booking again changes the time. */
  bookVisit: (v: Visit) => {
    load();
    set({ visits: [v, ...state.visits.filter((x) => x.id !== v.id)] });
  },
  cancelVisit: (id: string) => {
    load();
    set({ visits: state.visits.filter((v) => v.id !== id) });
  },
  setStatus: (id: string, status: MyListing["status"]) => {
    load();
    set({ listings: state.listings.map((l) => (l.id === id ? { ...l, status } : l)) });
  },
};

export const homeOf = (role: Role) => (role === "agent" ? "/desk" : "/account");
/** Only ever return to a page on this site after signing in. */
export const safeNext = (next: string | null) => (next && /^\/(?![/\\])/.test(next) ? next : null);
