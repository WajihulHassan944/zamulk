"use client";

/**
 * Accounts, and what each person listed or booked. Frontend only for now: everything stays in this
 * browser, and no code is really sent. Swap the bodies of these functions for API calls later.
 */
import { useSyncExternalStore } from "react";
import { photosFor } from "./photoSets";
import { SAMPLE_PERSON, type Told } from "./profile";
import { NEW_PROPERTY, type PropertyDetails } from "./propertyShape";
import { SAMPLE_HOMES, shortlist } from "./shortlist";

export type Role = "member" | "agent" | "developer";
/** A paper the team checks an agency or company against. */
export type Paper = { kind: string; name: string; /** a small copy, when it is a photo */ img?: string };
export const PAPERS = ["Registration or licence", "NTN certificate", "Proof of office address"] as const;
export const BUILDER_PAPERS = [...PAPERS, "Approval letter (NOC)", "Land papers"] as const;
/** A developer's company, checked by the team before its projects go live. */
export type Company = { name: string; city: string; office: string; photo?: string; papers?: Paper[]; verified: boolean } & Told;
export type Agency = { name: string; city: string; office: string; areas: string[]; photo?: string; tagline?: string; papers?: Paper[]; verified: boolean } & Told;
export type Alerts = { homes: boolean; replies: boolean; prices: boolean };
export type User = {
  name: string;
  /** With its country code: +923001234567 */
  phone: string;
  role: Role;
  email?: string;
  city?: string;
  /** the country they live in, when it is not Pakistan; "" when they said they live here */
  overseas?: string;
  wants?: string[];
  alerts?: Alerts;
  agency?: Agency;
  company?: Company;
} & Omit<Told, "phone">;
export type MyListing = {
  id: string; title: string; place: string; price: number; purpose: "Sell" | "Rent"; img: string;
  status: "In review" | "Live" | "Rejected" | "Sold"; views: number; enquiries: number; added: string; owner?: string;
  /** all of its photos, the cover first */
  photos?: string[];
  /** what the owner filled in */
  details?: PropertyDetails;
  /** why the team said no */
  why?: string;
};
/** When an agent can show a home */
export const VISIT_TIMES = ["10:00 AM", "12:00 PM", "3:00 PM", "5:00 PM"];
export type Visit = { id: string; day: string; time: string; owner?: string };
/** `me` is the phone number of whoever is signed in. */
type State = { accounts: User[]; me: string | null; listings: MyListing[]; visits: Visit[] };

const KEY = "zamulk-account-v2";
const OLD_KEY = "zamulk-account-v1";
/** Example rows, so the dashboards can be judged before there is a backend. */
export const EXAMPLES: MyListing[] = [
  { id: "ZM-2041", title: "10 Marla house", place: "Bahria Town Phase 8, Rawalpindi", price: 32_500_000, purpose: "Sell", img: "/img/px/house-1.webp", status: "Live", views: 486, enquiries: 14, added: "12 Dec", photos: photosFor("house", "/img/px/house-1.webp"), details: { ...NEW_PROPERTY, kind: "house", city: "rawalpindi", cityName: "Rawalpindi", areaName: "Bahria Town Phase 8", block: "Sector F", street: "14", no: "212", size: 10, beds: 4, baths: 5, storeys: 2, facing: "East", road: "40", age: "5", tags: ["Corner", "Solar panels"], has: ["Drawing room", "Lawn", "Car porch", "Gas", "Electricity", "Water supply", "Gated community", "Mosque nearby"], pay: "cash" } },
  { id: "ZM-2038", title: "2 bed flat", place: "E-11, Islamabad", price: 115_000, purpose: "Rent", img: "/img/px/flat-4.webp", status: "Live", views: 312, enquiries: 9, added: "9 Dec", photos: photosFor("flat", "/img/px/flat-4.webp"), details: { ...NEW_PROPERTY, kind: "flat", city: "islamabad", cityName: "Islamabad", areaName: "E-11", block: "E-11/2", street: "7", size: 1150, unit: "sq ft", beds: 2, baths: 2, floor: "high", facing: "North", age: "5", tags: ["Lift", "Parking"], has: ["TV lounge", "Electricity", "Backup power", "Security guards", "Market nearby"] } },
];
/** Who you look around as from the sign-in page. */
const SAMPLE: User = { name: "Sana Malik", phone: "+923000000000", role: "member", city: "rawalpindi", wants: ["Buy a home", "Sell or rent out"], ...SAMPLE_PERSON };
export const ALERTS: Alerts = { homes: true, replies: true, prices: false };
const EMPTY: State = { accounts: [], me: null, listings: [], visits: [] };

let state = EMPTY;
let loaded = false;
const subs = new Set<() => void>();

/** Carries over someone who signed in before accounts were kept. */
function fromOld(): State {
  const old = JSON.parse(localStorage.getItem(OLD_KEY) || "{}") as { user?: User; listings?: MyListing[]; visits?: Visit[] };
  if (!old.user) return EMPTY;
  const user = { ...old.user, phone: old.user.phone.replace(/^0/, "+92") };
  const mine = <T,>(rows: T[] = []) => rows.map((r) => ({ ...r, owner: user.phone }));
  return { accounts: [user], me: user.phone, listings: mine(old.listings), visits: mine(old.visits) };
}
function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const kept = localStorage.getItem(KEY);
    state = kept ? { ...EMPTY, ...JSON.parse(kept) } : fromOld();
  } catch {
    state = EMPTY;
  }
}
/** False when the browser refused to keep it (storage is full or blocked). */
function set(next: Partial<State>) {
  load();
  state = { ...state, ...next };
  let kept = true;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    kept = false;
  }
  subs.forEach((f) => f());
  return kept;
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
/** Signed out: go home on a fresh page. Nothing re-renders first, or the page would send them to sign in. */
function leave(next: Partial<State>) {
  load();
  if (state.me === SAMPLE.phone) shortlist.sample(false);
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...state, ...next }));
  } catch {
    // Nothing was kept, so the fresh page is signed out anyway
  }
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load is the point
  window.location.assign("/");
}
const current = () => (load(), state.accounts.find((u) => u.phone === state.me) ?? null);

/** `ready` is false while the server's HTML is still showing, before we can know who is signed in. */
export function useAccount() {
  const s = useSyncExternalStore(subscribe, () => (load(), state), () => null);
  const { accounts, me, listings, visits } = s ?? EMPTY;
  return {
    user: accounts.find((u) => u.phone === me) ?? null,
    listings: listings.filter((l) => (l.owner ?? null) === me),
    visits: visits.filter((v) => !v.owner || v.owner === me),
    /** Everyone's, for the admin dashboard */
    everyone: { accounts, listings, visits },
    ready: s !== null,
  };
}

/** A number confirmed on the sign-in page that has no account yet; the sign-up page picks it up. */
let confirmed: string | null = null;

export const account = {
  find: (phone: string) => (load(), state.accounts.find((u) => u.phone === phone) ?? null),
  signIn: (phone: string) => set({ me: phone }),
  signUp: (user: User) => (load(), set({ accounts: [...state.accounts.filter((u) => u.phone !== user.phone), user], me: user.phone })),
  /** Signs in as the sample person, with a few homes saved and two visits coming up. */
  trySample: () => {
    load();
    const day = (n: number) => new Date(Date.now() + n * 86_400_000).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }).replace(",", "");
    shortlist.sample(true);
    set({
      accounts: [...state.accounts.filter((u) => u.phone !== SAMPLE.phone), SAMPLE],
      me: SAMPLE.phone,
      visits: [
        { id: SAMPLE_HOMES[0], day: day(1), time: "12:00 PM", owner: SAMPLE.phone },
        { id: SAMPLE_HOMES[1], day: day(3), time: "5:00 PM", owner: SAMPLE.phone },
        ...state.visits.filter((v) => v.owner !== SAMPLE.phone),
      ],
    });
  },
  signOut: () => leave({ me: null }),
  update: (patch: Partial<Omit<User, "phone">>) => (load(), set({ accounts: state.accounts.map((u) => (u.phone === state.me ? { ...u, ...patch } : u)) })),
  /** Moves the account, its listings and its visits to the new number. */
  changePhone: (phone: string) => {
    load();
    const was = state.me;
    const move = <T extends { owner?: string }>(rows: T[]) => rows.map((r) => (r.owner === was ? { ...r, owner: phone } : r));
    set({ accounts: state.accounts.map((u) => (u.phone === was ? { ...u, phone } : u)), me: phone, listings: move(state.listings), visits: move(state.visits) });
  },
  remove: () => {
    load();
    const was = state.me;
    leave({ accounts: state.accounts.filter((u) => u.phone !== was), me: null, listings: state.listings.filter((l) => l.owner !== was), visits: state.visits.filter((v) => v.owner !== was) });
  },
  verifyAgency: (phone: string, verified: boolean) => (load(), set({ accounts: state.accounts.map((u) => (u.phone === phone && u.agency ? { ...u, agency: { ...u.agency, verified } } : u)) })),
  verifyCompany: (phone: string, verified: boolean) => (load(), set({ accounts: state.accounts.map((u) => (u.phone === phone && u.company ? { ...u, company: { ...u.company, verified } } : u)) })),
  /** What the team approved for an agency or company that is already on the site. */
  approve: (phone: string, kind: "agency" | "company", patch: Partial<Agency & Company>) =>
    (load(), set({ accounts: state.accounts.map((u) => (u.phone === phone && u[kind] ? { ...u, [kind]: { ...u[kind], ...patch } } : u)) })),
  editListing: (id: string, patch: Partial<MyListing>) => (load(), set({ listings: state.listings.map((l) => (l.id === id ? { ...l, ...patch } : l)) })),
  removeListing: (id: string) => (load(), set({ listings: state.listings.filter((l) => l.id !== id) })),
  setConfirmed: (phone: string | null) => {
    confirmed = phone;
  },
  getConfirmed: () => confirmed,
  addListing: (l: MyListing) => {
    load();
    const was = state.listings;
    const mine = { ...l, owner: current()?.phone };
    // A browser keeps about 5 MB. When the photos do not fit, the cover is kept and the listing is still saved
    if (!set({ listings: [mine, ...was] })) set({ listings: [{ ...mine, photos: [l.img] }, ...was] });
  },
  /** One visit per property: booking again changes the time. */
  bookVisit: (v: Visit) => {
    load();
    const owner = current()?.phone;
    set({ visits: [{ ...v, owner }, ...state.visits.filter((x) => x.id !== v.id || x.owner !== owner)] });
  },
  cancelVisit: (id: string) => (load(), set({ visits: state.visits.filter((v) => v.id !== id || (v.owner && v.owner !== state.me)) })),
  setStatus: (id: string, status: MyListing["status"]) => (load(), set({ listings: state.listings.map((l) => (l.id === id ? { ...l, status } : l)) })),
};

export const homeOf = (role: Role) => (role === "agent" ? "/desk" : role === "developer" ? "/developer" : "/account");
/** Only ever return to a page on this site after signing in. */
export const safeNext = (next: string | null) => (next && /^\/(?![/\\])/.test(next) ? next : null);

/** Where people sign up from: home, and the countries most overseas Pakistanis live in. */
export const COUNTRIES = [
  { value: "92", label: "+92", hint: "Pakistan" },
  { value: "971", label: "+971", hint: "UAE" },
  { value: "966", label: "+966", hint: "Saudi Arabia" },
  { value: "44", label: "+44", hint: "United Kingdom" },
  { value: "1", label: "+1", hint: "USA and Canada" },
  { value: "974", label: "+974", hint: "Qatar" },
  { value: "968", label: "+968", hint: "Oman" },
  { value: "965", label: "+965", hint: "Kuwait" },
  { value: "973", label: "+973", hint: "Bahrain" },
  { value: "61", label: "+61", hint: "Australia" },
  { value: "49", label: "+49", hint: "Germany" },
  { value: "39", label: "+39", hint: "Italy" },
];
/** The full number, or null when it can't be a mobile number. Accepts 0300…, 300…, +92 300… and spaces or dashes. */
export function toPhone(country: string, typed: string) {
  let d = typed.replace(/\D/g, "").replace(/^00/, "");
  if (/^\s*(\+|00)/.test(typed) && d.startsWith(country)) d = d.slice(country.length);
  else if (country === "92" && /^92\d{10}$/.test(d)) d = d.slice(2);
  d = d.replace(/^0/, "");
  return (country === "92" ? /^3\d{9}$/ : /^\d{7,12}$/).test(d) ? `+${country}${d}` : null;
}
/** 0300 1234567 at home, +971 501234567 abroad. */
export function showPhone(phone: string) {
  if (/^\+92\d{10}$/.test(phone)) return `0${phone.slice(3, 6)} ${phone.slice(6)}`;
  const c = COUNTRIES.find((x) => phone.startsWith(`+${x.value}`));
  return c ? `+${c.value} ${phone.slice(c.value.length + 1)}` : phone;
}
export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
