/** Demo inventory for the public portal (design phase). Prices in PKR. */

export type Purpose = "buy" | "rent";

export type Listing = {
  id: string;
  /** Numeric id, as on the original zamulk.com (/property/{slug}-{num}) */
  num: number;
  /** SEO path, e.g. /property/10-marla-house-for-sale-in-overseas-a-bahria-town-phase-8-90101 */
  path: string;
  purpose: Purpose;
  title: string;
  type: "House" | "Plot" | "Apartment" | "Commercial" | "Farmhouse";
  price: number; // PKR (sale) or PKR / month (rent)
  society: string;
  city: string;
  block: string;
  beds: number;
  baths: number;
  area: string; // display, e.g. "10 Marla"
  marla: number;
  img: string;
  photos: number;
  tour?: boolean;
  featured?: boolean;
  confirmedHours: number; // hours since the agency last re-confirmed availability
  agency: string;
  agencyLogo: string; // /img/agencies/*.png
  replyMins: number;
  tags: string[];
  pin: { x: number; y: number }; // % position on the map artwork
};

const A = {
  enclave: ["Enclave Properties", "/img/agencies/premium-estate.png"],
  sapphire: ["Sapphire Estate", "/img/agencies/apex-properties.png"],
  hafiz: ["Al-Hafiz Properties", "/img/agencies/bahria-associates.png"],
  grand: ["Grand Associates", "/img/agencies/capital-realtors.png"],
  zenith: ["Zenith Links", "/img/agencies/zenith-links.png"],
} as const;

type Seed = Omit<Listing, "agency" | "agencyLogo" | "num" | "path"> & { a: keyof typeof A };

const seed: Seed[] = [
  { id: "bt8-10m-overseas-a", purpose: "buy", title: "Designer 10 Marla house near Grand Mosque", type: "House", price: 18_500_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Overseas A", beds: 5, baths: 6, area: "10 Marla", marla: 10, img: "/img/listing-1.jpg", photos: 24, featured: true, confirmedHours: 9, a: "enclave", replyMins: 12, tags: ["Corner", "Park facing"], pin: { x: 38, y: 34 } },
  { id: "bt8-1k-sector-f", purpose: "buy", title: "1 Kanal modern villa with basement", type: "House", price: 32_500_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Sector F", beds: 6, baths: 7, area: "1 Kanal", marla: 20, img: "/img/listing-2.jpg", photos: 31, tour: true, confirmedHours: 30, a: "sapphire", replyMins: 8, tags: ["Basement", "Installments"], pin: { x: 61, y: 33 } },
  { id: "bt8-10m-sector-e", purpose: "buy", title: "Brand new 10 Marla, solar ready", type: "House", price: 21_000_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Sector E", beds: 5, baths: 5, area: "10 Marla", marla: 10, img: "/img/listing-3.jpg", photos: 18, confirmedHours: 52, a: "hafiz", replyMins: 18, tags: ["Park facing"], pin: { x: 47, y: 56 } },
  { id: "bt8-1k-rafi", purpose: "buy", title: "1 Kanal luxury house, Rafi Block", type: "House", price: 47_500_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Rafi Block", beds: 6, baths: 7, area: "1 Kanal", marla: 20, img: "/img/listing-4.jpg", photos: 27, tour: true, confirmedHours: 70, a: "grand", replyMins: 25, tags: ["Corner"], pin: { x: 72, y: 48 } },
  { id: "bt8-8m-usman", purpose: "buy", title: "8 Marla family home, Usman Block", type: "House", price: 15_800_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Usman Block", beds: 4, baths: 4, area: "8 Marla", marla: 8, img: "/img/project-3.jpg", photos: 15, confirmedHours: 120, a: "zenith", replyMins: 15, tags: ["Installments"], pin: { x: 28, y: 64 } },
  { id: "bt8-5m-ali", purpose: "buy", title: "5 Marla double storey, Ali Block", type: "House", price: 11_200_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Ali Block", beds: 3, baths: 4, area: "5 Marla", marla: 5, img: "/img/inspection-house.jpg", photos: 12, confirmedHours: 200, a: "enclave", replyMins: 22, tags: [], pin: { x: 55, y: 67 } },
  { id: "bt8-apt-heights", purpose: "buy", title: "2 bed apartment, Bahria Heights", type: "Apartment", price: 9_400_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Bahria Heights", beds: 2, baths: 2, area: "1,150 sq ft", marla: 4, img: "/img/project-2.jpg", photos: 14, confirmedHours: 400, a: "sapphire", replyMins: 30, tags: ["Installments"], pin: { x: 83, y: 35 } },
  { id: "bt8-1k-plot-p", purpose: "buy", title: "1 Kanal plot, Sector P, possession", type: "Plot", price: 13_500_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Sector P", beds: 0, baths: 0, area: "1 Kanal", marla: 20, img: "/img/locality-bahria.jpg", photos: 6, confirmedHours: 600, a: "hafiz", replyMins: 40, tags: ["Corner"], pin: { x: 19, y: 41 } },

  { id: "rent-bt8-10m-a", purpose: "rent", title: "10 Marla upper portion, Overseas A", type: "House", price: 95_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Overseas A", beds: 3, baths: 3, area: "10 Marla", marla: 10, img: "/img/listing-1.jpg", photos: 16, featured: true, confirmedHours: 6, a: "enclave", replyMins: 10, tags: ["Park facing"], pin: { x: 38, y: 34 } },
  { id: "rent-bt8-1k-f", purpose: "rent", title: "1 Kanal full house with lawn", type: "House", price: 260_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Sector F", beds: 5, baths: 6, area: "1 Kanal", marla: 20, img: "/img/listing-2.jpg", photos: 22, tour: true, confirmedHours: 26, a: "sapphire", replyMins: 9, tags: ["Corner"], pin: { x: 61, y: 33 } },
  { id: "rent-bt8-apt", purpose: "rent", title: "Furnished 2 bed apartment", type: "Apartment", price: 120_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Bahria Heights", beds: 2, baths: 2, area: "1,150 sq ft", marla: 4, img: "/img/interior-1.jpg", photos: 19, confirmedHours: 48, a: "zenith", replyMins: 14, tags: ["Furnished"], pin: { x: 83, y: 35 } },
  { id: "rent-bt8-8m", purpose: "rent", title: "8 Marla house, family only", type: "House", price: 110_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Usman Block", beds: 4, baths: 4, area: "8 Marla", marla: 8, img: "/img/listing-3.jpg", photos: 13, confirmedHours: 90, a: "hafiz", replyMins: 20, tags: [], pin: { x: 28, y: 64 } },
  { id: "rent-bt8-5m", purpose: "rent", title: "5 Marla lower portion", type: "House", price: 65_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Ali Block", beds: 2, baths: 2, area: "5 Marla", marla: 5, img: "/img/inspection-house.jpg", photos: 10, confirmedHours: 160, a: "grand", replyMins: 28, tags: [], pin: { x: 55, y: 67 } },
  { id: "rent-bt8-shop", purpose: "rent", title: "Ground floor shop, Spring North", type: "Commercial", price: 180_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Spring North", beds: 0, baths: 1, area: "600 sq ft", marla: 2, img: "/img/project-1.jpg", photos: 8, confirmedHours: 500, a: "enclave", replyMins: 35, tags: ["Corner"], pin: { x: 72, y: 48 } },
];

const slugify = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const listings: Listing[] = seed.map(({ a, ...l }, i) => {
  const num = 90101 + i;
  const what = l.type === "Apartment" ? "flat" : l.type === "Commercial" ? "shop" : l.type.toLowerCase();
  const path = `/property/${slugify(`${l.area} ${what} for ${l.purpose === "rent" ? "rent" : "sale"} in ${l.block} ${l.society}`)}-${num}`;
  return { ...l, num, path, agency: A[a][0], agencyLogo: A[a][1] };
});

export const byPurpose = (p: Purpose) => listings.filter((l) => l.purpose === p);
/** Accepts the SEO slug ("…-90101") or the internal id. */
export const getListing = (key: string) => {
  const n = key.match(/-(\d+)$/);
  return (n && listings.find((l) => l.num === +n[1])) || listings.find((l) => l.id === key);
};

/** 1.85 Crore / 95 Lakh / 95,000 */
export function formatPKR(n: number, opts: { short?: boolean } = {}) {
  if (n >= 10_000_000) {
    const v = (n / 10_000_000).toFixed(2).replace(/\.?0+$/, "");
    return opts.short ? `${v} Cr` : `PKR ${(n / 10_000_000).toFixed(2)} Crore`;
  }
  if (n >= 100_000) {
    const v = (n / 100_000).toFixed(1).replace(/\.0$/, "");
    return opts.short ? `${v} Lac` : `PKR ${v} Lakh`;
  }
  return opts.short ? `${Math.round(n / 1000)}K` : `PKR ${n.toLocaleString("en-PK")}`;
}

export function freshness(hours: number) {
  if (hours < 24) return hours <= 1 ? "Confirmed 1 hour ago" : `Confirmed ${hours} hours ago`;
  const d = Math.round(hours / 24);
  return d === 1 ? "Confirmed yesterday" : `Confirmed ${d} days ago`;
}
