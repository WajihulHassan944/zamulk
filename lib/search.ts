/**
 * One set of search filters, kept in the URL: /properties/buy?city=lahore&area=dha-phase-6&type=house&max=30000000&size=10
 * The homepage search, the results page and the city pages all read and write it.
 */
import { listings, type Listing, type Purpose } from "./listings";
import { CITIES, SOCIETIES } from "./places";
import { BUY, RENT } from "./routes";

export type Query = { city: string; area: string; type: string; min: number; max: number; size: string; beds: number; sort: string };
export const EMPTY: Query = { city: "", area: "", type: "", min: 0, max: 0, size: "", beds: 0, sort: "" };

export const TYPES = [
  { value: "house", label: "House", plural: "Houses", is: "House" },
  { value: "flat", label: "Flat", plural: "Flats", is: "Apartment" },
  { value: "plot", label: "Plot", plural: "Plots", is: "Plot" },
  { value: "shop", label: "Shop or office", plural: "Shops and offices", is: "Commercial" },
  { value: "farmhouse", label: "Farmhouse", plural: "Farmhouses", is: "Farmhouse" },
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

export const slugify = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const SEARCH_CITIES = CITIES.slice(0, 8);

/** Societies you can pick in a city: the ones with a page, plus any that has a listing. */
export function areasIn(city: string): { value: string; label: string }[] {
  const name = CITIES.find((c) => c.slug === city)?.name;
  const all = new Map<string, string>();
  for (const s of SOCIETIES) if (s.city === city) all.set(slugify(s.name), s.name);
  for (const l of listings) if (l.city === name) all.set(slugify(l.society), l.society);
  return [...all].map(([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label));
}

export function readQuery(p: { get: (k: string) => string | null }, base: Partial<Query> = {}): Query {
  const s = (k: keyof Query) => p.get(k) ?? String(base[k] ?? "");
  const n = (k: keyof Query) => Math.max(0, Number(s(k)) || 0);
  return { city: s("city"), area: s("area"), type: s("type"), min: n("min"), max: n("max"), size: s("size"), beds: n("beds"), sort: s("sort") };
}

export function writeQuery(q: Partial<Query>) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(q)) if (v) p.set(k, String(v));
  const s = p.toString();
  return s ? `?${s}` : "";
}

export const searchHref = (purpose: Purpose, q: Partial<Query>) => `${purpose === "rent" ? RENT : BUY}${writeQuery(q)}`;

export function search(purpose: Purpose, q: Query): Listing[] {
  const city = CITIES.find((c) => c.slug === q.city)?.name;
  const type = TYPES.find((t) => t.value === q.type)?.is;
  const size = SIZES.find((s) => s.value === q.size);
  const out = listings.filter(
    (l) =>
      l.purpose === purpose &&
      (!city || l.city === city) &&
      (!q.area || slugify(l.society) === q.area) &&
      (!type || l.type === type) &&
      (!q.min || l.price >= q.min) &&
      (!q.max || l.price <= q.max) &&
      (!size || (l.marla >= size.from && l.marla <= size.to)) &&
      (!q.beds || l.beds >= q.beds),
  );
  if (q.sort === "low") return out.sort((a, b) => a.price - b.price);
  if (q.sort === "high") return out.sort((a, b) => b.price - a.price);
  if (q.sort === "big") return out.sort((a, b) => b.marla - a.marla);
  return out.sort((a, b) => a.confirmedHours - b.confirmedHours);
}

/** "Houses for sale in DHA Phase 6, Lahore" */
export function titleOf(purpose: Purpose, q: Query) {
  const type = TYPES.find((t) => t.value === q.type)?.plural ?? "Property";
  const city = CITIES.find((c) => c.slug === q.city)?.name;
  const area = q.area && areasIn(q.city).find((a) => a.value === q.area)?.label;
  return `${type} for ${purpose === "rent" ? "rent" : "sale"} in ${area ? `${area}, ${city}` : (city ?? "Pakistan")}`;
}
