"use client";

/**
 * Visitor shortlists kept in the browser: saved homes, the compare "cart" (up to 3 homes), recently viewed homes,
 * and the contact details a visitor shared once to reach agents (so we can track every enquiry as a lead).
 */
import { useSyncExternalStore } from "react";
import { SAMPLE_ASKED, enquiry, sampleLeads } from "./enquiries";

type State = { saved: string[]; compare: string[]; recent: string[]; lead: { name: string; phone: string } | null; leads: { id: string; via: string; at: number; /** the question they sent */ ask?: string }[] };
const KEY = "zamulk-shortlist-v1";
const EMPTY: State = { saved: [], compare: [], recent: [], lead: null, leads: [] };

let state: State = EMPTY;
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
  state = { ...state, ...next };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
  subs.forEach((f) => f());
}
function subscribe(f: () => void) {
  load();
  subs.add(f);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    loaded = false;
    load();
    f();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    subs.delete(f);
    window.removeEventListener("storage", onStorage);
  };
}

export function useShortlist() {
  return useSyncExternalStore(
    subscribe,
    () => (load(), state),
    () => EMPTY,
  );
}

export const MAX_COMPARE = 3;
export const SAMPLE_HOMES = ["bt8-1k-sector-f", "bt8-10m-overseas-a", "bt8-8m-usman"];

export const shortlist = {
  toggleSaved(id: string) {
    load();
    set({ saved: state.saved.includes(id) ? state.saved.filter((x) => x !== id) : [id, ...state.saved] });
  },
  toggleCompare(id: string) {
    load();
    const c = state.compare;
    set({ compare: c.includes(id) ? c.filter((x) => x !== id) : [...c, id].slice(-MAX_COMPARE) });
  },
  /** Fills an empty shortlist for the sample account, and takes the same homes out again when it signs out. */
  sample(on: boolean) {
    load();
    if (!on) {
      enquiry.sample(false);
      return set({ saved: state.saved.filter((x) => !SAMPLE_HOMES.includes(x)), leads: state.leads.filter((l) => !SAMPLE_ASKED.includes(l.id)) });
    }
    if (state.saved.length || state.leads.length) return;
    enquiry.sample(true);
    set({ saved: SAMPLE_HOMES, leads: sampleLeads() });
  },
  clearCompare: () => set({ compare: [] }),
  viewed(id: string) {
    load();
    set({ recent: [id, ...state.recent.filter((x) => x !== id)].slice(0, 8) });
  },
  clearRecent: () => set({ recent: [] }),
  saveLead(lead: { name: string; phone: string }) {
    load();
    set({ lead });
  },
  /** Counts as one enquiry however many messages follow. */
  messaged(id: string) {
    load();
    if (!state.leads.some((l) => l.id === id && l.via === "message")) this.logLead(id, "message");
  },
  logLead(id: string, via: string, ask?: string) {
    load();
    set({ leads: [{ id, via, at: Date.now(), ask }, ...state.leads].slice(0, 50) });
  },
};
