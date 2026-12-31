/**
 * Every city and town of Pakistan, largest first (scripts/pull-cities.mjs, from GeoNames). They live in the site itself,
 * so searching any of them needs no outside service. Cities with homes on Zamulk are the ones in lib/areas.json.
 */
import raw from "./towns.json";

const PROVINCES = { P: "Punjab", S: "Sindh", K: "Khyber Pakhtunkhwa", B: "Balochistan", I: "Islamabad", A: "Azad Kashmir", G: "Gilgit-Baltistan" } as const;

export type Town = { slug: string; name: string; province: string; lat: number; lng: number };

const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const TOWNS: Town[] = (raw as unknown as [string, keyof typeof PROVINCES, number, number][]).map(([name, p, lat, lng]) => ({ slug: slug(name), name, province: PROVINCES[p], lat, lng }));

const BY_SLUG = new Map(TOWNS.map((t) => [t.slug, t]));
const FIRST = TOWNS.length;
/** Towns the admin added (lib/locations.ts). They sit after the built-in ones and replace what was added before. */
export function addTowns(more: Town[]) {
  for (const t of TOWNS.splice(FIRST)) BY_SLUG.delete(t.slug);
  for (const t of more) {
    TOWNS.push(t);
    BY_SLUG.set(t.slug, t);
  }
}
/** Run after the lists change, for anything built from them. */
export const onPlaces: (() => void)[] = [];
export const townOf = (s: string) => BY_SLUG.get(s);
export const townName = (s: string) => BY_SLUG.get(s)?.name;

/** Short names and old names people still type. */
export const ALSO_CALLED: Record<string, string> = {
  islamabad: "isb islamabd",
  rawalpindi: "pindi rwp",
  lahore: "lhr lahor",
  karachi: "khi karachy",
  faisalabad: "fsd lyallpur",
  hyderabad: "hyd",
  peshawar: "pesh",
  "rahim-yar-khan": "ryk",
  "dera-ghazi-khan": "dg khan d g khan",
  "dera-ismail-khan": "di khan d i khan",
  mingora: "swat",
  nawabshah: "shaheed benazirabad",
  "karimabad-hunza": "hunza",
  "aliabad-hunza": "hunza",
  mirpur: "mirpur azad kashmir",
  "mandi-bahauddin": "mandi bahaudin mbdin",
  "toba-tek-singh": "tt singh",
  "wah-cantt": "wah cantonment",
  "chenab-nagar": "rabwah",
  farooqabad: "chuharkana",
  sahiwal: "montgomery",
  "nathia-gali": "nathiagali galiyat",
  gwadar: "gawadar",
};

const KM = 111.2;
export const kmBetween = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => Math.hypot((a.lat - b.lat) * KM, (a.lng - b.lng) * KM * Math.cos((a.lat * Math.PI) / 180));

/** For pick lists: every town, its province beside it, found by its short or old name too. */
export const TOWN_OPTIONS: { value: string; label: string; hint?: string; also?: string }[] = TOWNS.map((t) => ({ value: t.slug, label: t.name, hint: t.province === t.name ? undefined : t.province, also: ALSO_CALLED[t.slug] }));
