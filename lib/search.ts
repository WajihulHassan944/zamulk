/**
 * One set of search filters, kept in the URL: /properties/buy?city=lahore&area=dha-phase-6&type=house&max=30000000&beds=4,5
 * The homepage search, the results page, the map and the city pages all read and write it.
 */
import { SIZES } from "./sizes";
import { AREAS, areaOf, slugify, type Area } from "./areas";
import { AGES, FLOORS, NEARBY, ROOMS, SAFETY, SUPPLY, detailsOf } from "./details";
import { KINDS, groupOf, kindOf, typeLabel, type Kind } from "./kinds";
import { byPurpose, listings, type Listing, type Purpose } from "./listings";
import { FAMILIES, MAKERS, familyOf, familyWith, makerOf, type Family } from "./makers";
import { CITIES } from "./places";
import { pkr } from "./rates";
import { BUY, RENT } from "./routes";
import { ALSO_CALLED, TOWNS, TOWN_OPTIONS, kmBetween, onPlaces, townName, townOf } from "./towns";

export { slugify };

export type Query = {
  /** any city or town in lib/towns.ts */
  city: string;
  /** a society ("dha-phase-6"), or all of one maker's societies ("dha") */
  area: string;
  block: string;
  /** a street number, "12" */
  street: string;
  /** a group ("homes", "plots", "commercial") or one kind in it ("house", "shop") */
  type: string;
  min: number;
  max: number;
  /** size range, always in marla */
  amin: number;
  amax: number;
  /** a named size from SIZES, used by links; the filters turn it into amin and amax */
  size: string;
  /** "3" or "3,4"; the last choice on offer means that many or more */
  beds: string;
  baths: string;
  status: string;
  /** features, "corner,furnished" */
  tags: string;
  /** plots: "yes" once the society has drawn a plot number, "no" before that */
  ballot: string;
  /** plots: "yes" when you can build now */
  poss: string;
  pay: string;
  /** with instalments: the most you can pay on booking, and each month */
  down: number;
  monthly: number;
  /* The advanced ones */
  /** price per marla */
  rmin: number;
  rmax: number;
  /** "north,east" */
  face: string;
  /** at least this many feet */
  road: number;
  /** from AGES */
  age: string;
  /** from FLOORS */
  floor: string;
  /** rooms, utilities, safety and what is near: "gas,lawn" */
  has: string;
  /** who made the society, from lib/makers.ts */
  maker: string;
  /** added within this many days */
  days: number;
  tour: string;
  agency: string;
  q: string;
  sort: string;
};
export const EMPTY: Query = { city: "", area: "", block: "", street: "", type: "", min: 0, max: 0, amin: 0, amax: 0, size: "", beds: "", baths: "", status: "", tags: "", ballot: "", poss: "", pay: "", down: 0, monthly: 0, rmin: 0, rmax: 0, face: "", road: 0, age: "", floor: "", has: "", maker: "", days: 0, tour: "", agency: "", q: "", sort: "" };
const NUMBERS = ["min", "max", "amin", "amax", "days", "down", "monthly", "rmin", "rmax", "road"];

/** The short list of types used by the simple forms (add a property, post a request). */
export const TYPES = [
  { value: "house", label: "House", plural: "Houses" },
  { value: "flat", label: "Flat", plural: "Flats" },
  { value: "plot", label: "Plot", plural: "Plots" },
  { value: "shop", label: "Shop or office", plural: "Shops and offices" },
  { value: "farmhouse", label: "Farmhouse", plural: "Farmhouses" },
] as const;

export { SIZES };

const L = 100_000;
const CR = 10_000_000;
/** value is "min-max" in PKR; 0 means open. */
export const BUDGETS: Record<Purpose, { value: string; label: string }[]> = {
  buy: [
    { value: `0-${CR}`, label: "Under 1 Crore" },
    { value: `${CR}-${2 * CR}`, label: "1 – 2 Crore" },
    { value: `${2 * CR}-${5 * CR}`, label: "2 – 5 Crore" },
    { value: `${5 * CR}-${10 * CR}`, label: "5 – 10 Crore" },
    { value: `${10 * CR}-0`, label: "10 Crore +" },
  ],
  rent: [
    { value: "0-50000", label: "Under 50,000" },
    { value: `50000-${L}`, label: "50,000 – 1 Lakh" },
    { value: `${L}-${2.5 * L}`, label: "1 – 2.5 Lakh" },
    { value: `${2.5 * L}-0`, label: "2.5 Lakh +" },
  ],
};

export const BEDS = ["1", "2", "3", "4", "5", "6", "7"];
export const BATHS = ["1", "2", "3", "4", "5", "6"];
export const FEATURES = ["Corner", "Park facing", "Main road", "Furnished", "Basement", "Solar panels", "Lift", "Parking", "Possession"];
export const HAS: string[] = [...ROOMS, ...SUPPLY, ...SAFETY, ...NEARBY];
export const ADDED = [
  { value: 0, label: "Any time" },
  { value: 1, label: "Last 24 hours" },
  { value: 3, label: "Last 3 days" },
  { value: 7, label: "Last 7 days" },
  { value: 30, label: "Last 30 days" },
];
export const AGENCIES = [...new Set(listings.map((l) => l.agency))].sort().map((label) => ({ value: slugify(label), label }));

/** Area units people use, in marla. */
export const UNITS = [
  { value: "marla", label: "Marla", marla: 1 },
  { value: "kanal", label: "Kanal", marla: 20 },
  { value: "sqft", label: "Sq ft", marla: 1 / 225 },
  { value: "sqyd", label: "Sq yd", marla: 1 / 25 },
];

/** The cities that have homes on Zamulk today. Every other town can be searched too, and says when there is nothing yet. */
export const SEARCH_CITIES = CITIES.filter((c) => AREAS.some((a) => a.city === c.slug));
export const hasHomes = (city: string) => SEARCH_CITIES.some((c) => c.slug === city);
/** The closest cities that do have homes, with how far they are. */
export function closestTo(city: string, most = 3) {
  const from = townOf(city);
  if (!from) return [];
  return SEARCH_CITIES.filter((c) => c.slug !== city)
    .map((c) => ({ slug: c.slug, name: c.name, km: Math.round(kmBetween(from, townOf(c.slug)!)) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, most);
}
const CITY_SLUG = new Map(CITIES.map((c) => [c.name, c.slug]));

/** A listing with the parts filters compare against worked out once. */
const INDEX = listings.map((l) => ({
  l,
  city: CITY_SLUG.get(l.city) ?? "",
  area: slugify(l.society),
  family: familyWith({ city: CITY_SLUG.get(l.city) ?? "", slug: slugify(l.society) })?.slug ?? "",
  block: slugify(l.block),
  agency: slugify(l.agency),
  tags: l.tags.map(slugify),
  d: detailsOf(l),
  has: detailsOf(l).has.map(slugify),
  maker: makerOf({ city: CITY_SLUG.get(l.city) ?? "", name: l.society })?.slug ?? "",
  text: `${l.title} ${l.block} ${l.society} ${l.city} ${l.agency} ${l.tags.join(" ")}${detailsOf(l).street ? ` street ${detailsOf(l).street}` : ""}${l.type === "Plot" && detailsOf(l).no ? ` plot ${detailsOf(l).no}` : ""}`.toLowerCase(),
}));

/** Societies you can pick in a city, A to Z. */
export function areasIn(city: string): { value: string; label: string }[] {
  return AREAS.filter((a) => a.city === city && !a.hidden)
    .map((a) => ({ value: a.slug, label: a.name }))
    .sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true }));
}

/** What you can type for: a city, all of one maker's societies in a city, or one society. */
export type Place = { kind: "city" | "family" | "area" | "block"; value: string; /** one block of the society */ block?: string; label: string; city: string; /** the city, for a city its province, for a block its society */ cityName: string; /** "8 phases" */ note?: string };
export const phasesOf = (f: Family) => `${f.areas.length} ${f.areas.every((a) => /Phase|City/.test(a.name)) ? "phases" : f.slug === "cda" ? "sectors" : "societies"}`;
const offeredTowns = () => {
  const on = new Set(TOWN_OPTIONS.map((t) => t.value));
  return TOWNS.filter((t) => on.has(t.slug));
};
const placesNow = (areas = AREAS.filter((a) => !a.hidden)): Place[] => [
  ...offeredTowns().map((t) => ({ kind: "city" as const, value: "", label: t.name, city: t.slug, cityName: t.province })),
  ...FAMILIES.map((f) => ({ kind: "family" as const, value: f.slug, label: f.name, city: f.city, cityName: f.cityName, note: phasesOf(f) })),
  ...areas.map((a) => ({ kind: "area" as const, value: a.slug, label: a.name, city: a.city, cityName: a.cityName })),
  ...areas.flatMap((a) => a.blocks.map((b) => ({ kind: "block" as const, value: a.slug, block: slugify(b), label: b, city: a.city, cityName: `${a.name}, ${a.cityName}` }))),
];
export const placeKey = (p: Pick<Place, "city" | "value" | "block">) => `${p.city}/${p.value}${p.block ? `/${p.block}` : ""}`;

/** The society or group of societies a search is about. A maker without a city ("dha") means all of its societies. */
export function placeAt(city: string, slug: string): { name: string; cityName: string; area?: Area; family?: Family; areas: Area[] } | undefined {
  if (!slug) return;
  const area = areaOf(city, slug);
  if (area) return { name: area.name, cityName: area.cityName, area, family: familyWith(area), areas: [area] };
  const family = familyOf(city, slug);
  if (family) return { name: family.name, cityName: family.cityName, family, areas: family.areas };
  const maker = !city && MAKERS.find((m) => m.slug === slug && m.group);
  if (maker) return { name: maker.group!, cityName: "Pakistan", areas: FAMILIES.filter((f) => f.slug === slug).flatMap((f) => f.areas) };
}

export function readQuery(p: { get: (k: string) => string | null }, base: Partial<Query> = {}): Query {
  const out = { ...EMPTY, ...base } as Record<string, string | number>;
  for (const k of Object.keys(EMPTY)) {
    const v = p.get(k);
    if (v !== null) out[k] = NUMBERS.includes(k) ? Math.max(0, Number(v) || 0) : v;
  }
  const q = out as Query;
  const size = SIZES.find((s) => s.value === q.size);
  if (size && !q.amin && !q.amax) Object.assign(q, { amin: size.from, amax: size.to === Infinity ? 0 : size.to });
  return { ...q, size: "" };
}

export function writeQuery(q: Partial<Query>) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(q)) if (v) p.set(k, String(v));
  const s = p.toString().replaceAll("%2C", ",");
  return s ? `?${s}` : "";
}

export const searchHref = (purpose: Purpose, q: Partial<Query>) => `${purpose === "rent" ? RENT : BUY}${writeQuery(q)}`;
/** `pencil` opens the map with the pencil already in hand. */
export function mapHref(purpose: Purpose, q: Partial<Query>, pencil = false) {
  const s = writeQuery({ ...q, sort: "" });
  const more = [purpose === "rent" && "for=rent", pencil && "pencil=1"].filter(Boolean).join("&");
  return `/search-on-maps${s}${more ? `${s ? "&" : "?"}${more}` : ""}`;
}

const list = (s: string) => (s ? s.split(",").filter(Boolean) : []);
/** Adds a value to a "3,4" list, or takes it out. */
export const toggle = (s: string, v: string) => (list(s).includes(v) ? list(s).filter((x) => x !== v) : [...list(s), v]).sort().join(",");
export const picks = list;

const counted = (chosen: string[], n: number, most: string) => !chosen.length || chosen.some((c) => (c === most ? n >= +c : n === +c));

/** Cities, societies ("lahore/dha-phase-6") and homes (by id) the admin took off the search: see lib/locations.ts */
let off = new Set<string>();
export const takeOff = (keys: string[]) => {
  off = new Set(keys);
};

type By = "city" | "area" | "block" | "type" | "status";
/** Everything that matches, before sorting. `skip` leaves one filter out, for the counts beside its choices. */
function matching(purpose: Purpose, q: Query, skip?: By) {
  const group = groupOf(q.type) === q.type ? q.type : "";
  const size = SIZES.find((s) => s.value === q.size);
  const beds = list(q.beds);
  const baths = list(q.baths);
  const tags = list(q.tags);
  const faces = list(q.face);
  const wants = list(q.has);
  const age = AGES.find((a) => a.value === q.age);
  const floor = FLOORS.find((f) => f.value === q.floor);
  const words = q.q.toLowerCase().split(/\s+/).filter(Boolean);
  return INDEX.filter(
    ({ l, city, area, family, block, agency, tags: marks, d, has, maker, text }) =>
      l.purpose === purpose &&
      (!off.size || !(off.has(l.id) || off.has(city) || off.has(`${city}/${area}`))) &&
      (skip === "city" || !q.city || city === q.city) &&
      (skip === "city" || skip === "area" || !q.area || area === q.area || family === q.area) &&
      (skip === "city" || skip === "area" || skip === "block" || !q.block || block === q.block) &&
      (!q.street || String(d.street ?? "") === q.street) &&
      (skip === "type" || !q.type || (group ? kindOf(l.kind)!.group === group : l.kind === q.type)) &&
      (!q.min || l.price >= q.min) &&
      (!q.max || l.price <= q.max) &&
      (!q.amin || l.marla >= q.amin) &&
      (!q.amax || l.marla <= q.amax) &&
      (!size || (l.marla >= size.from && l.marla <= size.to)) &&
      counted(beds, l.beds, BEDS[BEDS.length - 1]) &&
      counted(baths, l.baths, BATHS[BATHS.length - 1]) &&
      (skip === "status" || !q.status || l.verified === (q.status === "verified")) &&
      (!q.ballot || l.balloted === (q.ballot === "yes")) &&
      (!q.poss || (l.balloted !== undefined && l.tags.includes("Possession") === (q.poss === "yes"))) &&
      (!q.pay || l.tags.includes("Installments") === (q.pay === "installments")) &&
      (!q.down || (!!l.plan && l.plan.down <= q.down)) &&
      (!q.monthly || (!!l.plan && l.plan.monthly <= q.monthly)) &&
      (!q.rmin || l.price / l.marla >= q.rmin) &&
      (!q.rmax || l.price / l.marla <= q.rmax) &&
      (!faces.length || (!!d.facing && faces.includes(d.facing.toLowerCase()))) &&
      (!q.road || (d.road ?? 0) >= q.road) &&
      (!age || (d.age !== undefined && d.age <= age.most)) &&
      (!floor || (d.floor !== undefined && d.floor >= floor.from && d.floor <= floor.to)) &&
      wants.every((w) => has.includes(w)) &&
      (!q.maker || maker === q.maker) &&
      (!q.days || l.confirmedHours <= q.days * 24) &&
      (!q.tour || l.tour) &&
      (!q.agency || agency === q.agency) &&
      tags.every((t) => marks.includes(t)) &&
      words.every((w) => text.includes(w)),
  );
}

export function search(purpose: Purpose, q: Query): Listing[] {
  const out = matching(purpose, q).map((x) => x.l);
  if (q.sort === "low") return out.sort((a, b) => a.price - b.price);
  if (q.sort === "high") return out.sort((a, b) => b.price - a.price);
  if (q.sort === "big") return out.sort((a, b) => b.marla - a.marla);
  return out.sort((a, b) => a.confirmedHours - b.confirmedHours);
}

const OFFERED = { buy: new Set(byPurpose("buy").map((l) => l.kind)), rent: new Set(byPurpose("rent").map((l) => l.kind)) };
/** Nobody sells a single room or rents out a plot file, so those kinds stay out of the way. */
export const offered = (purpose: Purpose, kind: Kind) => OFFERED[purpose].has(kind);

/** The same search for the other purpose. Prices and payment never carry over, nor does a type nobody offers there: there are no plots to rent. */
export function carry(purpose: Purpose, q: Query): Query {
  const next = { ...q, min: 0, max: 0, rmin: 0, rmax: 0, pay: "", down: 0, monthly: 0, sort: "" };
  const fits = !q.type || KINDS.some((k) => (k.value === q.type || k.group === q.type) && offered(purpose, k.value));
  return fits ? next : { ...next, type: "", ballot: "", poss: "" };
}

/** How many homes each choice would show, keeping every other filter as it is. */
export function countBy(purpose: Purpose, q: Query, by: By): Map<string, number> {
  const out = new Map<string, number>();
  const add = (k: string) => out.set(k, (out.get(k) ?? 0) + 1);
  for (const x of matching(purpose, q, by)) {
    if (by === "type") {
      add(x.l.kind);
      add(kindOf(x.l.kind)!.group);
    } else if (by === "status") add(x.l.verified ? "verified" : "unverified");
    else if (by === "city") add(x.city);
    else if (by === "area") {
      add(`${x.city}/${x.area}`);
      if (x.family) add(`${x.city}/${x.family}`);
      add(`${x.city}/${x.area}/${x.block}`);
      add(`${x.city}/`);
    }
    else add(x.block);
  }
  return out;
}

/** "Houses for sale in DHA Phase 6, Lahore" */
export function titleOf(purpose: Purpose, q: Query) {
  const type = q.type === "homes" ? "Homes" : q.type === "commercial" ? "Commercial property" : (typeLabel(q.type) ?? "Property");
  const place = placeAt(q.city, q.area);
  const at = [q.street && `Street ${q.street}`, place?.area?.blocks.find((b) => slugify(b) === q.block)].filter(Boolean).join(", ");
  const named = place && (place.name.includes(place.cityName) ? place.name : `${place.name}, ${place.cityName}`);
  return `${type} for ${purpose === "rent" ? "rent" : "sale"} in ${at ? `${at}, ` : ""}${named ?? townName(q.city) ?? "Pakistan"}`;
}

/** "5 – 10 Marla", "1 Kanal +" */
export function sizeText(q: Pick<Query, "amin" | "amax">) {
  const one = (m: number) => (m >= 20 && m % 20 === 0 ? `${m / 20} Kanal` : `${+m.toFixed(1)} Marla`);
  const named = SIZES.find((s) => s.from === q.amin && (s.to === Infinity ? 0 : s.to) === q.amax);
  if (named) return named.label;
  if (!q.amin && !q.amax) return "";
  return !q.amax ? `${one(q.amin)} +` : !q.amin ? `Up to ${one(q.amax)}` : q.amin === q.amax ? one(q.amin) : `${one(q.amin)} – ${one(q.amax)}`;
}
export function priceText(q: Pick<Query, "min" | "max">) {
  if (!q.min && !q.max) return "";
  const s = (n: number) => pkr(n).replace("PKR ", "");
  return !q.max ? `Over ${s(q.min)}` : !q.min ? `Under ${s(q.max)}` : `${s(q.min)} – ${s(q.max)}`;
}
const plusLast = (s: string, all: string[]) => list(s).map((v) => (v === all[all.length - 1] ? `${v}+` : v)).join(", ");
export const bedsText = (q: Pick<Query, "beds" | "baths">) => [q.beds && `${plusLast(q.beds, BEDS)} bed`, q.baths && `${plusLast(q.baths, BATHS)} bath`].filter(Boolean).join(", ");

const short = (n: number) => pkr(n).replace("PKR ", "");
/** What is switched on, as short labels, each with the change that takes it off again. */
export function active(q: Query, base: Partial<Query> = {}): { label: string; off: Partial<Query> }[] {
  const out: { label: string; off: Partial<Query> }[] = [];
  const add = (label: string | undefined | false | 0, off: Partial<Query>) => {
    if (label && (Object.keys(off) as (keyof Query)[]).some((k) => q[k] !== (base[k] ?? EMPTY[k]))) out.push({ label, off });
  };
  const place = placeAt(q.city, q.area);
  add(place?.name ?? townName(q.city), place ? { area: "", block: "", street: "" } : { city: "", area: "", block: "", street: "" });
  add(place?.area?.blocks.find((b) => slugify(b) === q.block), { block: "" });
  add(q.street && `Street ${q.street}`, { street: "" });
  add(typeLabel(q.type), { type: "" });
  add(priceText(q), { min: 0, max: 0 });
  add(sizeText(q), { amin: 0, amax: 0 });
  add(bedsText({ beds: q.beds, baths: "" }), { beds: "" });
  add(bedsText({ beds: "", baths: q.baths }), { baths: "" });
  add(q.status && (q.status === "verified" ? "Verified" : "Not verified"), { status: "" });
  for (const t of list(q.tags)) add(FEATURES.find((f) => slugify(f) === t), { tags: toggle(q.tags, t) });
  add(q.ballot && (q.ballot === "yes" ? "Balloted" : "Not balloted"), { ballot: "" });
  add(q.poss && (q.poss === "yes" ? "Possession given" : "No possession yet"), { poss: "" });
  add(q.pay && (q.pay === "cash" ? "Cash" : "On instalments"), { pay: "", down: 0, monthly: 0 });
  add(q.down && `Up to ${short(q.down)} on booking`, { down: 0 });
  add(q.monthly && `Up to ${short(q.monthly)} a month`, { monthly: 0 });
  const rate = priceText({ min: q.rmin, max: q.rmax });
  add(rate && `${rate} a marla`, { rmin: 0, rmax: 0 });
  add(q.face && `Facing ${list(q.face).join(", ")}`, { face: "" });
  add(q.road && `Road ${q.road} ft or wider`, { road: 0 });
  add(AGES.find((a) => a.value === q.age)?.label, { age: "" });
  const level = FLOORS.find((f) => f.value === q.floor)?.label;
  add(level && `${level} floor`, { floor: "" });
  for (const w of list(q.has)) add(HAS.find((h) => slugify(h) === w), { has: toggle(q.has, w) });
  add(MAKERS.find((m) => m.slug === q.maker)?.name, { maker: "" });
  add(ADDED.find((a) => a.value === q.days && a.value)?.label, { days: 0 });
  add(q.tour && "With a video tour", { tour: "" });
  add(AGENCIES.find((a) => a.value === q.agency)?.label, { agency: "" });
  add(q.q && `“${q.q}”`, { q: "" });
  return out;
}

/* ── Saying it in words ── */

const WORDS: [string, string[]][] = [
  ["farmhouse", ["farmhouse", "farm house"]],
  ["upper", ["upper portion"]],
  ["lower", ["lower portion", "ground portion"]],
  ["penthouse", ["penthouse"]],
  ["commercial-plot", ["commercial plot"]],
  ["file", ["file"]],
  ["land", ["agricultural", "farm land"]],
  ["house", ["house", "home", "ghar", "makan", "villa", "bungalow", "portion", "kothi"]],
  ["flat", ["flat", "apartment"]],
  ["plot", ["plot", "zameen", "land"]],
  ["office", ["office"]],
  ["warehouse", ["warehouse", "godown"]],
  ["building", ["building", "plaza"]],
  ["shop", ["shop", "dukan"]],
  ["commercial", ["commercial"]],
  ["room", ["room "]],
];

/** Lower case, one space between words, "ph 8" as "phase 8" and "f6" as "f 6". */
export const plain = (t: string) =>
  ` ${t.toLowerCase().replace(/[^a-z0-9]+/g, " ").replace(/\bph(?:ase)? ?(\d)/g, "phase $1").replace(/\b([b-i])(\d{1,2})\b/g, "$1 $2").trim()} `;
const knownNow = () => placesNow().map((p) => ({ p, name: plain(p.label), full: plain(`${p.label} ${p.kind === "city" ? (ALSO_CALLED[p.city] ?? "") : p.cityName}`) }));
let KNOWN = knownNow();
const cityWords = () => offeredTowns().map((t) => ({ slug: t.slug, words: [t.name, ...(ALSO_CALLED[t.slug]?.split(" ").filter((w) => w.length > 2) ?? [])].map(plain) }));
let CITY_WORDS = cityWords();
onPlaces.push(() => {
  KNOWN = knownNow();
  CITY_WORDS = cityWords();
});
/** How people say a whole group. */
const SAID: [string, string[]][] = [["bahria-town", ["bahria"]], ["dha", ["dha", "defence"]], ["askari", ["askari"]]];

const STREET = /\b(?:street|str|st|gali|gully)\.?\s*(?:number|no\.?|#)?\s*(\d{1,3})\b/i;
/** "street 12 bahria phase 8" is street 12, and "bahria phase 8" is still to be looked up. */
export function readStreet(text: string) {
  const hit = text.match(STREET);
  return hit ? { street: String(+hit[1]), rest: text.replace(hit[0], " ").replace(/^[\s,]+|[\s,]+$/g, "").replace(/\s+/g, " ") } : { street: "", rest: text };
}

/** Turns a sentence into filters. */
export function parse(text: string): Partial<Query> & { rent?: boolean } {
  const t = plain(text);
  const out: Partial<Query> & { rent?: boolean } = {};
  // Largest city first; a three-letter town ("Hub") only counts when it is all that was typed.
  const city = CITY_WORDS.find((c) => c.words.some((w) => t.includes(w) && (w.length > 5 || t === w || hasHomes(c.slug))));
  const place = KNOWN.filter((k) => (k.p.kind === "area" || k.p.kind === "family") && t.includes(k.name) && (!city || k.p.city === city.slug)).sort((a, b) => b.name.length - a.name.length)[0]?.p;
  const said = SAID.find(([, words]) => words.some((w) => t.includes(` ${w} `)))?.[0];
  if (place?.kind === "area") Object.assign(out, { city: place.city, area: place.value });
  else if (said && (!city || familyOf(city.slug, said))) Object.assign(out, { city: city?.slug ?? "", area: said });
  else if (place) Object.assign(out, { city: place.city, area: place.value });
  else if (city) out.city = city.slug;
  const block = place?.kind === "area" && KNOWN.find((k) => k.p.kind === "block" && k.p.city === place.city && k.p.value === place.value && t.includes(k.name));
  if (block) out.block = block.p.block;
  const { street } = readStreet(text);
  if (street) out.street = street;
  const type = WORDS.find(([, ws]) => ws.some((w) => t.includes(` ${w}`)))?.[0];
  if (type) out.type = type;
  const size = t.match(/(\d+) (marla|kanal)/);
  if (size) {
    const m = +size[1] * (size[2] === "kanal" ? 20 : 1);
    const band = SIZES.find((s) => m >= s.from && m <= s.to)!;
    Object.assign(out, { amin: band.from, amax: band.to === Infinity ? 0 : band.to });
  }
  const beds = t.match(/(\d) bed/);
  if (beds) out.beds = String(Math.min(+beds[1], BEDS.length));
  const under = text.toLowerCase().match(/(?:under|below|upto|up to|max)\s*(\d+(?:\.\d+)?)\s*(crore|cr|lakh|lac)/);
  if (under) out.max = +under[1] * (under[2].startsWith("c") ? CR : L);
  if (/ furnished /.test(t)) out.tags = "furnished";
  if (/ (instal+ments?|qist|qiston|kist) /.test(t)) out.pay = "installments";
  if (/ (non|not|un|without) ?ballot/.test(t)) out.ballot = "no";
  else if (/ ballot/.test(t)) out.ballot = "yes";
  if (/ possession /.test(t)) out.poss = "yes";
  const face = t.match(/ (north|south|east|west) (?:facing|open) /);
  if (face) out.face = face[1];
  if ((out.ballot || out.poss) && !out.type) out.type = "plots";
  if (/ (rent|kiraya|kiraye) /.test(t)) out.rent = true;
  return out;
}

const POPULAR = ["islamabad/", "lahore/", "karachi/", "rawalpindi/", "rawalpindi/bahria-town", "lahore/dha", "rawalpindi/bahria-town-phase-8", "lahore/dha-phase-6", "islamabad/cda", "karachi/clifton"];
const ORDER = { city: 0, family: 1, area: 2, block: 3 };

/**
 * Cities, groups and societies for what has been typed so far. Looks at the end of the sentence, so "5 marla house in bah"
 * still finds Bahria. Inside a chosen city it offers that city's groups and societies.
 */
export function findPlaces(text: string, city = "", most = 7): Place[] {
  let pool = KNOWN.filter((k) => (city ? k.p.city === city && k.p.kind !== "city" : true));
  const words = plain(text).trim().split(" ").filter(Boolean);
  if (!words.length) {
    pool = pool.filter((k) => k.p.kind !== "block");
    if (!city) return POPULAR.flatMap((key) => pool.find((k) => placeKey(k.p) === key)?.p ?? []).slice(0, most);
    return pool.map((k) => k.p).sort((a, b) => ORDER[a.kind] - ORDER[b.kind] || a.label.localeCompare(b.label, undefined, { numeric: true })).slice(0, most);
  }
  for (let n = Math.min(5, words.length); n > 0; n--) {
    const tail = ` ${words.slice(-n).join(" ")}`;
    const hit = pool.filter((k) => k.full.includes(tail));
    if (!hit.length) continue;
    const near = (k: (typeof pool)[number]) => (k.name.trim() === tail.trim() ? 0 : k.name.startsWith(tail) ? 1 : 2);
    // Towns are already largest first, so their own order stands.
    const sorted = hit.map((k, i) => ({ k, i })).sort((a, b) => near(a.k) - near(b.k) || ORDER[a.k.p.kind] - ORDER[b.k.p.kind] || (a.k.p.kind === "city" ? a.i - b.i : a.k.p.label.localeCompare(b.k.p.label, undefined, { numeric: true }))).map((x) => x.k.p);
    const towns = sorted.filter((p) => p.kind === "city");
    const rest = sorted.filter((p) => p.kind !== "city");
    // Many towns can share a first letter; leave room for societies.
    const room = Math.max(most - rest.length, Math.ceil(most / 2));
    const keep = new Set([...towns.slice(0, room), ...rest].slice(0, most));
    return sorted.filter((p) => keep.has(p));
  }
  return [];
}

/** "1.5 crore", "80 lakh", "75k" or plain digits, as rupees. */
export function readMoney(text: string) {
  const m = text.toLowerCase().replace(/,/g, "").match(/(\d+(?:\.\d+)?)\s*(crore|cr|c|lakh|lac|l|k|thousand)?/);
  if (!m) return 0;
  const by = !m[2] ? 1 : m[2].startsWith("c") ? CR : m[2].startsWith("l") ? L : 1000;
  return Math.round(+m[1] * by);
}
