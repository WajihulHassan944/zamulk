/**
 * One set of search filters, kept in the URL: /properties/buy?city=lahore&area=dha-phase-6&type=house&max=30000000&beds=4,5
 * The homepage search, the results page, the map and the city pages all read and write it.
 */
import { AREAS, areaOf, slugify } from "./areas";
import { groupOf, kindOf, typeLabel, type Kind } from "./kinds";
import { byPurpose, listings, type Listing, type Purpose } from "./listings";
import { CITIES } from "./places";
import { pkr } from "./rates";
import { BUY, RENT } from "./routes";

export { slugify };

export type Query = {
  city: string;
  area: string;
  block: string;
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
  pay: string;
  /** added within this many days */
  days: number;
  tour: string;
  agency: string;
  q: string;
  sort: string;
};
export const EMPTY: Query = { city: "", area: "", block: "", type: "", min: 0, max: 0, amin: 0, amax: 0, size: "", beds: "", baths: "", status: "", tags: "", pay: "", days: 0, tour: "", agency: "", q: "", sort: "" };
const NUMBERS = ["min", "max", "amin", "amax", "days"];

/** The short list of types used by the simple forms (add a property, post a request). */
export const TYPES = [
  { value: "house", label: "House", plural: "Houses" },
  { value: "flat", label: "Flat", plural: "Flats" },
  { value: "plot", label: "Plot", plural: "Plots" },
  { value: "shop", label: "Shop or office", plural: "Shops and offices" },
  { value: "farmhouse", label: "Farmhouse", plural: "Farmhouses" },
] as const;

export const SIZES = [
  { value: "5", label: "5 Marla", from: 0, to: 6 },
  { value: "8", label: "7 – 8 Marla", from: 6.01, to: 8.9 },
  { value: "10", label: "10 Marla", from: 9, to: 14 },
  { value: "20", label: "1 Kanal", from: 15, to: 25 },
  { value: "40", label: "2 Kanal +", from: 26, to: Infinity },
];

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

export const SEARCH_CITIES = CITIES.slice(0, 8);
const CITY_SLUG = new Map(CITIES.map((c) => [c.name, c.slug]));

/** A listing with the parts filters compare against worked out once. */
const INDEX = listings.map((l) => ({
  l,
  city: CITY_SLUG.get(l.city) ?? "",
  area: slugify(l.society),
  block: slugify(l.block),
  agency: slugify(l.agency),
  tags: l.tags.map(slugify),
  text: `${l.title} ${l.block} ${l.society} ${l.city} ${l.agency} ${l.tags.join(" ")}`.toLowerCase(),
}));

/** Societies you can pick in a city, A to Z. */
export function areasIn(city: string): { value: string; label: string }[] {
  return AREAS.filter((a) => a.city === city)
    .map((a) => ({ value: a.slug, label: a.name }))
    .sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true }));
}

/** Every society as a place to type for: "DHA Phase 6, Lahore". */
export const PLACES = AREAS.map((a) => ({ value: a.slug, label: a.name, city: a.city, cityName: a.cityName }));
export type Place = (typeof PLACES)[number];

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
export function mapHref(purpose: Purpose, q: Partial<Query>) {
  const s = writeQuery({ ...q, sort: "" });
  return `/search-on-maps${s}${purpose === "rent" ? `${s ? "&" : "?"}for=rent` : ""}`;
}

const list = (s: string) => (s ? s.split(",").filter(Boolean) : []);
/** Adds a value to a "3,4" list, or takes it out. */
export const toggle = (s: string, v: string) => (list(s).includes(v) ? list(s).filter((x) => x !== v) : [...list(s), v]).sort().join(",");
export const picks = list;

const counted = (chosen: string[], n: number, most: string) => !chosen.length || chosen.some((c) => (c === most ? n >= +c : n === +c));

/** Everything that matches, before sorting. `skip` leaves one filter out, for the counts beside its choices. */
function matching(purpose: Purpose, q: Query, skip?: "area" | "block" | "type" | "status") {
  const group = groupOf(q.type) === q.type ? q.type : "";
  const size = SIZES.find((s) => s.value === q.size);
  const beds = list(q.beds);
  const baths = list(q.baths);
  const tags = list(q.tags);
  const words = q.q.toLowerCase().split(/\s+/).filter(Boolean);
  return INDEX.filter(
    ({ l, city, area, block, agency, tags: has, text }) =>
      l.purpose === purpose &&
      (!q.city || city === q.city) &&
      (skip === "area" || !q.area || area === q.area) &&
      (skip === "area" || skip === "block" || !q.block || block === q.block) &&
      (skip === "type" || !q.type || (group ? kindOf(l.kind)!.group === group : l.kind === q.type)) &&
      (!q.min || l.price >= q.min) &&
      (!q.max || l.price <= q.max) &&
      (!q.amin || l.marla >= q.amin) &&
      (!q.amax || l.marla <= q.amax) &&
      (!size || (l.marla >= size.from && l.marla <= size.to)) &&
      counted(beds, l.beds, BEDS[BEDS.length - 1]) &&
      counted(baths, l.baths, BATHS[BATHS.length - 1]) &&
      (skip === "status" || !q.status || l.verified === (q.status === "verified")) &&
      (!q.pay || l.tags.includes("Installments") === (q.pay === "installments")) &&
      (!q.days || l.confirmedHours <= q.days * 24) &&
      (!q.tour || l.tour) &&
      (!q.agency || agency === q.agency) &&
      tags.every((t) => has.includes(t)) &&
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

/** How many homes each choice would show, keeping every other filter as it is. */
export function countBy(purpose: Purpose, q: Query, by: "area" | "block" | "type" | "status"): Map<string, number> {
  const out = new Map<string, number>();
  const add = (k: string) => out.set(k, (out.get(k) ?? 0) + 1);
  for (const x of matching(purpose, q, by)) {
    if (by === "type") {
      add(x.l.kind);
      add(kindOf(x.l.kind)!.group);
    } else if (by === "status") add(x.l.verified ? "verified" : "unverified");
    else if (by === "area") add(`${x.city}/${x.area}`);
    else add(x.block);
  }
  return out;
}

/** "Houses for sale in DHA Phase 6, Lahore" */
export function titleOf(purpose: Purpose, q: Query) {
  const type = q.type === "homes" ? "Homes" : q.type === "commercial" ? "Commercial property" : (typeLabel(q.type) ?? "Property");
  const city = CITIES.find((c) => c.slug === q.city)?.name;
  const area = areaOf(q.city, q.area);
  const block = area?.blocks.find((b) => slugify(b) === q.block);
  return `${type} for ${purpose === "rent" ? "rent" : "sale"} in ${area ? `${block ? `${block}, ` : ""}${area.name}, ${city}` : (city ?? "Pakistan")}`;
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

/** What is switched on, as short labels, each with the change that takes it off again. */
export function active(q: Query, base: Partial<Query> = {}): { label: string; off: Partial<Query> }[] {
  const out: { label: string; off: Partial<Query> }[] = [];
  const add = (label: string | undefined | false | 0, off: Partial<Query>) => {
    if (label && (Object.keys(off) as (keyof Query)[]).some((k) => q[k] !== (base[k] ?? EMPTY[k]))) out.push({ label, off });
  };
  const area = areaOf(q.city, q.area);
  add(area?.name ?? CITIES.find((c) => c.slug === q.city)?.name, area ? { area: "", block: "" } : { city: "", area: "", block: "" });
  add(area?.blocks.find((b) => slugify(b) === q.block), { block: "" });
  add(typeLabel(q.type), { type: "" });
  add(priceText(q), { min: 0, max: 0 });
  add(sizeText(q), { amin: 0, amax: 0 });
  add(bedsText({ beds: q.beds, baths: "" }), { beds: "" });
  add(bedsText({ beds: "", baths: q.baths }), { baths: "" });
  add(q.status && (q.status === "verified" ? "Verified" : "Not verified"), { status: "" });
  for (const t of list(q.tags)) add(FEATURES.find((f) => slugify(f) === t), { tags: toggle(q.tags, t) });
  add(q.pay && (q.pay === "cash" ? "Cash" : "Instalments"), { pay: "" });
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
const KNOWN = PLACES.map((p) => ({ p, name: plain(p.label), full: plain(`${p.label} ${p.cityName}`) }));

/** Turns a sentence into filters. */
export function parse(text: string): Partial<Query> & { rent?: boolean } {
  const t = plain(text);
  const out: Partial<Query> & { rent?: boolean } = {};
  const city = SEARCH_CITIES.find((c) => t.includes(plain(c.name)));
  const place = KNOWN.filter((k) => t.includes(k.name) && (!city || k.p.city === city.slug)).sort((a, b) => b.name.length - a.name.length)[0]?.p;
  if (place) Object.assign(out, { city: place.city, area: place.value });
  else if (city) out.city = city.slug;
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
  if (/ (rent|kiraya|kiraye) /.test(t)) out.rent = true;
  return out;
}

const POPULAR = ["rawalpindi/bahria-town-phase-8", "lahore/dha-phase-6", "islamabad/dha-phase-2", "karachi/clifton", "islamabad/e-11", "lahore/johar-town", "islamabad/gulberg-greens", "karachi/dha-phase-8"];
const popular = (p: Place) => POPULAR.indexOf(`${p.city}/${p.value}`);

/** Societies for what has been typed so far. Looks at the end of the sentence, so "5 marla house in bah" still finds Bahria. */
export function findPlaces(text: string, city = "", most = 7): Place[] {
  const pool = KNOWN.filter((k) => !city || k.p.city === city);
  const words = plain(text).trim().split(" ").filter(Boolean);
  if (!words.length) return pool.filter((k) => city || popular(k.p) >= 0).sort((a, b) => (popular(a.p) + 99) % 99 - ((popular(b.p) + 99) % 99)).slice(0, most).map((k) => k.p);
  for (let n = Math.min(5, words.length); n > 0; n--) {
    const tail = ` ${words.slice(-n).join(" ")}`;
    const hit = pool.filter((k) => k.full.includes(tail));
    if (hit.length)
      return hit
        .sort((a, b) => Number(b.name.startsWith(tail)) - Number(a.name.startsWith(tail)) || a.p.label.localeCompare(b.p.label, undefined, { numeric: true }))
        .slice(0, most)
        .map((k) => k.p);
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
