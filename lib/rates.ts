/**
 * Zamulk's own rates: median asking price per marla, worked out from listings on zamulk.com
 * by scripts/pull-rates.mjs and scripts/build-rates.mjs. There is no price history yet, so nothing
 * here (or on the page) claims a rise or fall.
 */
import data from "./rates.json";
import { CITIES, SOCIETIES } from "./places";

export type Deal = "homes" | "plots" | "rent";
export type Rate = { v: number; n: number };
type Rates = Partial<Record<Deal, Rate>>;
export type AreaRate = Rates & { name: string };
export type CityRate = Record<Deal, Rate> & { slug: string; name: string; areas: AreaRate[] };

const raw = data.cities as unknown as Record<string, Record<Deal, Rate> & { areas: AreaRate[] }>;

export const RATED_LISTINGS = data.listings;
/** Said under every figure that uses these rates. */
export const RATES_NOTE = "Middle asking price on Zamulk listings, mostly from 2024. A guide, not a valuation.";

export const CITY_RATES: CityRate[] = CITIES.filter((c) => raw[c.slug]).map((c) => ({ slug: c.slug, name: c.name, ...raw[c.slug] }));
export const cityRate = (slug: string) => CITY_RATES.find((c) => c.slug === slug);

const plain = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** The rate for a society when we have enough listings there, otherwise the city's. */
export function rateFor(city: string, area: string | undefined, deal: Deal): (Rate & { of: string; exact: boolean }) | null {
  const c = cityRate(city);
  if (!c) return null;
  const a = area && c.areas.find((x) => plain(x.name) === plain(area));
  const hit = a && a[deal];
  if (a && hit) return { ...hit, of: a.name, exact: true };
  return { ...c[deal], of: c.name, exact: false };
}

/** The page about an area, when the site has one. */
export function areaHref(city: string, area: string) {
  const s = SOCIETIES.find((x) => x.city === city && plain(x.name) === plain(area));
  return s ? `/society/${s.city}/${s.slug}` : undefined;
}

/** "PKR 48.8 Lakh", "PKR 2.4 Crore", "PKR 9,700" */
export function pkr(n: number) {
  if (n >= 9_950_000) return `PKR ${(n / 10_000_000).toFixed(2).replace(/\.?0+$/, "")} Crore`;
  if (n >= 100_000) return `PKR ${(n / 100_000).toFixed(1).replace(/\.0$/, "")} Lakh`;
  return `PKR ${Math.round(n).toLocaleString("en-PK")}`;
}
