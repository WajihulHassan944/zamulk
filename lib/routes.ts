/**
 * Listing search URLs, kept identical to the original zamulk.com so rankings carry over:
 *   /properties/buy, /properties/rent/2, /properties/buy/residential/house, /properties/hot
 */
import type { Purpose } from "./listings";

export const BUY = "/properties/buy";
export const RENT = "/properties/rent";

export const CATEGORY_TYPES = {
  residential: ["house", "flat", "plot"],
  commercial: ["plot", "building", "office", "flat", "shop", "warehouse"],
  agricultural: ["land", "farmhouse"],
} as const;
export type Category = keyof typeof CATEGORY_TYPES;

export const FEEDS = { recent: "Recently added", hot: "Hot", featured: "Featured" } as const;
export type Feed = keyof typeof FEEDS;

/** Search dropdown value for an old-site type ("Any property" when there is no close match). */
export function searchTypeFor(cat?: Category, type?: string) {
  if (!cat) return "any";
  if (cat === "commercial") return "Commercial";
  if (cat === "agricultural") return "any";
  return type === "house" ? "House" : type === "flat" ? "Apartment" : type === "plot" ? "Plot" : "any";
}

const LABEL: Record<string, string> = { house: "Houses", flat: "Flats", plot: "Plots", building: "Buildings", office: "Offices", shop: "Shops", warehouse: "Warehouses", land: "Agricultural land", farmhouse: "Farmhouses" };

export type ParsedSearch = { purpose: Purpose | "wanted"; feed?: Feed; cat?: Category; type?: string; page: number; title: string };

export function parseSearch(parts: string[]): ParsedSearch | undefined {
  const [head, ...rest] = parts;
  const page = rest.length && /^\d+$/.test(rest[rest.length - 1]) ? +rest.pop()! : 1;
  if (head in FEEDS && rest.length === 0) {
    const feed = head as Feed;
    return { purpose: "buy", feed, page, title: `${FEEDS[feed]} properties in Pakistan` };
  }
  if (head !== "buy" && head !== "rent" && head !== "wanted") return;
  const [cat, type] = rest as [Category | undefined, string | undefined];
  if (cat && !(cat in CATEGORY_TYPES)) return;
  if (type && !(CATEGORY_TYPES[cat!] as readonly string[]).includes(type)) return;
  if (rest.length > 2) return;
  const what = type ? `${cat === "commercial" && (type === "plot" || type === "flat") ? "Commercial " + LABEL[type].toLowerCase() : LABEL[type]}` : cat ? `${cat[0].toUpperCase()}${cat.slice(1)} property` : "Property";
  const verb = head === "rent" ? "for rent" : head === "wanted" ? "wanted" : "for sale";
  return { purpose: head, cat, type, page, title: `${what} ${verb} in Pakistan` };
}

export const searchPath = (p: { purpose: string; cat?: string; type?: string; page?: number }) =>
  `/properties/${[p.purpose, p.cat, p.type, p.page && p.page > 1 ? p.page : undefined].filter(Boolean).join("/")}`;
