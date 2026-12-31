"use client";

/**
 * Messages people send each other inside Zamulk, kept so there is proof if a deal goes wrong. The admin can read them.
 * They stay in this browser until there is a server. Example conversations are passed in by each page as `seed`.
 */
import { useSyncExternalStore } from "react";

export type Side = "buyer" | "seller" | "zamulk";
export type Message = { at: number; from: Side; text: string; /** how it was sent, when it was not here */ via?: "WhatsApp" | "call" };
export type Thread = { id: string; buyer: string; seller: string; as: "Agency" | "Developer" | "Owner" | "Zamulk"; about: string; href?: string; img?: string };
type State = Record<string, { t: Thread; msgs: Message[]; reported?: boolean }>;

const KEY = "zamulk-messages-v1";
const NONE: State = {};
let state = NONE;
let loaded = false;
const subs = new Set<() => void>();
function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    state = JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    state = NONE;
  }
}
function save(next: State) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage is full or blocked: it stays for this visit
  }
  subs.forEach((f) => f());
}
function subscribe(f: () => void) {
  subs.add(f);
  // Two tabs, one as the buyer and one as the agent, see each other's messages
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
export const useTalks = () => useSyncExternalStore(subscribe, () => (load(), state), () => NONE);

const add = (t: Thread, m: Message, more?: { reported: boolean }) => {
  load();
  const was = state[t.id];
  save({ ...state, [t.id]: { ...was, t, msgs: [...(was?.msgs ?? []), m], ...more } });
};
export const say = (t: Thread, from: Side, text: string) => add(t, { at: Date.now(), from, text });
export const report = (t: Thread) => add(t, { at: Date.now(), from: "zamulk", text: "This conversation was reported. The Zamulk team can now read it and will reply here." }, { reported: true });

/** The whole conversation, oldest first. */
export const talkOf = (state: State, id: string, seed: Message[] = []) => [...seed, ...(state[id]?.msgs ?? [])].sort((a, b) => a.at - b.at);

/** What a buyer writes to about a listing, a project or an agent. */
export const askId = (id: string) => `ask-${id}`;

/** Words that show up in most property scams. */
export function worry(text: string): "money" | "leaving" | "" {
  if (/easy ?paisa|jazz ?cash|\btoken\b|\badvance\b|\bbiyana\b|send .*(pkr|rs|rupees|money)/i.test(text)) return "money";
  return /whats ?app|(?:\+?92|\b0)[\s-]?3\d{2}[\s-]?\d{7}/i.test(text) ? "leaving" : "";
}
