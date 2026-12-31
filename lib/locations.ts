"use client";

/**
 * Cities and societies the admin adds, renames or hides. They join the built-in lists, so every search box, filter and
 * form offers them straight away. Kept in this browser until there is a server.
 */
import { useSyncExternalStore } from "react";
import { AREAS, slugify, type Area } from "./areas";
import { takeOff } from "./search";
import { TOWNS, TOWN_OPTIONS, addTowns, onPlaces, townOf } from "./towns";

export type NewCity = { slug: string; name: string; province: string; lat: number; lng: number };
export type NewSociety = { city: string; slug: string; name: string; lat: number; lng: number; blocks: string[] };
type State = { cities: NewCity[]; societies: NewSociety[]; /** "lahore/dha-phase-6" → another name or other blocks */ edits: Record<string, { name: string; blocks: string[] }>; /** "lahore", "lahore/dha-phase-6", or a listing's id */ hidden: string[] };

const KEY = "zamulk-places-v1";
const NONE: State = { cities: [], societies: [], edits: {}, hidden: [] };
let state = NONE;
let loaded = false;
const subs = new Set<() => void>();

const FIRST = { areas: AREAS.map((a) => ({ ...a })), options: [...TOWN_OPTIONS] };
/** Puts the admin's changes into the lists everything else reads. */
function apply() {
  addTowns(state.cities);
  const mine = state.societies.flatMap((s): Area[] => (townOf(s.city) ? [{ ...s, cityName: townOf(s.city)!.name }] : []));
  AREAS.splice(0, AREAS.length, ...[...FIRST.areas, ...mine].map((a) => ({ ...a, ...state.edits[`${a.city}/${a.slug}`], hidden: state.hidden.includes(`${a.city}/${a.slug}`) || state.hidden.includes(a.city) || undefined })));
  TOWN_OPTIONS.splice(0, TOWN_OPTIONS.length, ...[...FIRST.options, ...state.cities.map((c) => ({ value: c.slug, label: c.name, hint: c.province, also: undefined }))].filter((t) => !state.hidden.includes(t.value)));
  takeOff(state.hidden);
  onPlaces.forEach((f) => f());
}
function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    state = { ...NONE, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  } catch {
    state = NONE;
  }
  if (state.cities.length || state.societies.length || state.hidden.length || Object.keys(state.edits).length) apply();
}
function save(next: Partial<State>) {
  load();
  state = { ...state, ...next };
  apply();
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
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
/** Call it wherever cities or societies are offered, so what the admin added is there. */
export const useLocations = () => useSyncExternalStore(subscribe, () => (load(), state), () => NONE);

export const locations = {
  /** False when the city is already on the list. */
  addCity(name: string, province: string, at: { lat: number; lng: number }) {
    load();
    const slug = slugify(name);
    if (!slug || TOWNS.some((t) => t.slug === slug)) return false;
    save({ cities: [...state.cities, { slug, name: name.trim(), province, lat: at.lat, lng: at.lng }] });
    return true;
  },
  addSociety(city: string, name: string, blocks: string[], at?: { lat: number; lng: number }) {
    load();
    const slug = slugify(name);
    const town = townOf(city);
    if (!slug || !town || AREAS.some((a) => a.city === city && a.slug === slug)) return false;
    save({ societies: [...state.societies, { city, slug, name: name.trim(), blocks, lat: at?.lat ?? town.lat, lng: at?.lng ?? town.lng }] });
    return true;
  },
  edit: (city: string, slug: string, name: string, blocks: string[]) => (load(), save({ edits: { ...state.edits, [`${city}/${slug}`]: { name: name.trim(), blocks } } })),
  hide: (key: string, off: boolean) => (load(), save({ hidden: off ? [...new Set([...state.hidden, key])] : state.hidden.filter((k) => k !== key) })),
  /** Only for what was added here. */
  remove: (key: string) => (load(), save({ cities: state.cities.filter((c) => c.slug !== key), societies: state.societies.filter((s) => `${s.city}/${s.slug}` !== key && s.city !== key), hidden: state.hidden.filter((k) => k !== key) })),
};
