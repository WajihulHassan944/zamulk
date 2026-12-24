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
  { id: "bt8-10m-overseas-a", purpose: "buy", title: "Designer 10 Marla house near Grand Mosque", type: "House", price: 32_500_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Overseas A", beds: 5, baths: 6, area: "10 Marla", marla: 10, img: "/img/px/house-1.webp", photos: 24, featured: true, confirmedHours: 9, a: "enclave", replyMins: 12, tags: ["Corner", "Park facing"], pin: { x: 38, y: 34 } },
  { id: "bt8-1k-sector-f", purpose: "buy", title: "1 Kanal modern villa with basement", type: "House", price: 62_000_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Sector F", beds: 6, baths: 7, area: "1 Kanal", marla: 20, img: "/img/px/house-11.webp", photos: 31, tour: true, confirmedHours: 30, a: "sapphire", replyMins: 8, tags: ["Basement", "Installments"], pin: { x: 61, y: 33 } },
  { id: "bt8-10m-sector-e", purpose: "buy", title: "Brand new 10 Marla, solar ready", type: "House", price: 29_000_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Sector E", beds: 5, baths: 5, area: "10 Marla", marla: 10, img: "/img/px/house-2.webp", photos: 18, confirmedHours: 52, a: "hafiz", replyMins: 18, tags: ["Park facing"], pin: { x: 47, y: 56 } },
  { id: "bt8-1k-rafi", purpose: "buy", title: "1 Kanal luxury house, Rafi Block", type: "House", price: 68_000_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Rafi Block", beds: 6, baths: 7, area: "1 Kanal", marla: 20, img: "/img/px/house-7.webp", photos: 27, tour: true, confirmedHours: 70, a: "grand", replyMins: 25, tags: ["Corner"], pin: { x: 72, y: 48 } },
  { id: "bt8-8m-usman", purpose: "buy", title: "8 Marla family home, Usman Block", type: "House", price: 24_500_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Usman Block", beds: 4, baths: 4, area: "8 Marla", marla: 8, img: "/img/px/house-5.webp", photos: 15, confirmedHours: 120, a: "zenith", replyMins: 15, tags: ["Installments"], pin: { x: 28, y: 64 } },
  { id: "bt8-5m-ali", purpose: "buy", title: "5 Marla double storey, Ali Block", type: "House", price: 16_200_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Ali Block", beds: 3, baths: 4, area: "5 Marla", marla: 5, img: "/img/px/house-6.webp", photos: 12, confirmedHours: 90, a: "enclave", replyMins: 22, tags: [], pin: { x: 55, y: 67 } },
  { id: "bt8-apt-heights", purpose: "buy", title: "2 bed apartment, Bahria Heights", type: "Apartment", price: 9_400_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Bahria Heights", beds: 2, baths: 2, area: "1,150 sq ft", marla: 4, img: "/img/px/flat-1.webp", photos: 14, confirmedHours: 110, a: "sapphire", replyMins: 30, tags: ["Installments"], pin: { x: 83, y: 35 } },
  { id: "bt8-1k-plot-p", purpose: "buy", title: "1 Kanal plot, Sector P, possession", type: "Plot", price: 22_500_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Sector P", beds: 0, baths: 0, area: "1 Kanal", marla: 20, img: "/img/px/plot-2.webp", photos: 6, confirmedHours: 130, a: "hafiz", replyMins: 40, tags: ["Corner"], pin: { x: 19, y: 41 } },

  { id: "rent-bt8-10m-a", purpose: "rent", title: "10 Marla upper portion, Overseas A", type: "House", price: 95_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Overseas A", beds: 3, baths: 3, area: "10 Marla", marla: 10, img: "/img/px/house-4.webp", photos: 16, featured: true, confirmedHours: 6, a: "enclave", replyMins: 10, tags: ["Park facing"], pin: { x: 38, y: 34 } },
  { id: "rent-bt8-1k-f", purpose: "rent", title: "1 Kanal full house with lawn", type: "House", price: 260_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Sector F", beds: 5, baths: 6, area: "1 Kanal", marla: 20, img: "/img/px/house-3.webp", photos: 22, tour: true, confirmedHours: 26, a: "sapphire", replyMins: 9, tags: ["Corner"], pin: { x: 61, y: 33 } },
  { id: "rent-bt8-apt", purpose: "rent", title: "Furnished 2 bed apartment", type: "Apartment", price: 120_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Bahria Heights", beds: 2, baths: 2, area: "1,150 sq ft", marla: 4, img: "/img/px/room-1.webp", photos: 19, confirmedHours: 48, a: "zenith", replyMins: 14, tags: ["Furnished"], pin: { x: 83, y: 35 } },
  { id: "rent-bt8-8m", purpose: "rent", title: "8 Marla house, family only", type: "House", price: 110_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Usman Block", beds: 4, baths: 4, area: "8 Marla", marla: 8, img: "/img/px/house-10.webp", photos: 13, confirmedHours: 90, a: "hafiz", replyMins: 20, tags: [], pin: { x: 28, y: 64 } },
  { id: "rent-bt8-5m", purpose: "rent", title: "5 Marla lower portion", type: "House", price: 65_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Ali Block", beds: 2, baths: 2, area: "5 Marla", marla: 5, img: "/img/px/house-8.webp", photos: 10, confirmedHours: 160, a: "grand", replyMins: 28, tags: [], pin: { x: 55, y: 67 } },
  { id: "rent-bt8-shop", purpose: "rent", title: "Ground floor shop, Spring North", type: "Commercial", price: 180_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Spring North", beds: 0, baths: 1, area: "600 sq ft", marla: 2, img: "/img/px/shop-1.webp", photos: 8, confirmedHours: 140, a: "enclave", replyMins: 35, tags: ["Corner"], pin: { x: 72, y: 48 } },

  /* Other cities */
  { id: "isb-1k-dha2", purpose: "buy", title: "1 Kanal house on a wide street", type: "House", price: 98_000_000, society: "DHA Phase 2", city: "Islamabad", block: "Sector C", beds: 5, baths: 6, area: "1 Kanal", marla: 20, img: "/img/px/house-12.webp", photos: 21, tour: true, featured: true, confirmedHours: 5, a: "sapphire", replyMins: 9, tags: ["Corner"], pin: { x: 50, y: 50 } },
  { id: "isb-10m-enclave", purpose: "buy", title: "10 Marla house with a front lawn", type: "House", price: 44_500_000, society: "Bahria Enclave", city: "Islamabad", block: "Sector C2", beds: 4, baths: 5, area: "10 Marla", marla: 10, img: "/img/px/house-3.webp", photos: 17, confirmedHours: 14, a: "grand", replyMins: 14, tags: ["Park facing"], pin: { x: 50, y: 50 } },
  { id: "isb-7m-b17", purpose: "buy", title: "7 Marla house, Multi Gardens", type: "House", price: 19_800_000, society: "Multi Gardens B-17", city: "Islamabad", block: "Block C", beds: 4, baths: 4, area: "7 Marla", marla: 7, img: "/img/px/house-5.webp", photos: 14, confirmedHours: 33, a: "zenith", replyMins: 16, tags: [], pin: { x: 50, y: 50 } },
  { id: "isb-flat-e11", purpose: "buy", title: "3 bed flat with a balcony", type: "Apartment", price: 26_500_000, society: "E-11", city: "Islamabad", block: "E-11/2", beds: 3, baths: 3, area: "1,850 sq ft", marla: 8, img: "/img/px/flat-4.webp", photos: 12, confirmedHours: 20, a: "sapphire", replyMins: 11, tags: [], pin: { x: 50, y: 50 } },
  { id: "isb-10m-plot-dha2", purpose: "buy", title: "10 Marla plot, ready to build", type: "Plot", price: 23_800_000, society: "DHA Phase 2", city: "Islamabad", block: "Sector E", beds: 0, baths: 0, area: "10 Marla", marla: 10, img: "/img/px/plot-1.webp", photos: 15, confirmedHours: 44, a: "enclave", replyMins: 19, tags: [], pin: { x: 50, y: 50 } },
  { id: "isb-farm-gulberg", purpose: "buy", title: "4 Kanal farmhouse", type: "Farmhouse", price: 145_000_000, society: "Gulberg Greens", city: "Islamabad", block: "Block B", beds: 6, baths: 7, area: "4 Kanal", marla: 80, img: "/img/px/house-13.webp", photos: 8, tour: true, confirmedHours: 61, a: "grand", replyMins: 21, tags: ["Park facing"], pin: { x: 50, y: 50 } },
  { id: "lhr-1k-dha6", purpose: "buy", title: "1 Kanal modern house near the main boulevard", type: "House", price: 82_000_000, society: "DHA Phase 6", city: "Lahore", block: "Block D", beds: 5, baths: 6, area: "1 Kanal", marla: 20, img: "/img/px/house-9.webp", photos: 21, tour: true, featured: true, confirmedHours: 3, a: "grand", replyMins: 8, tags: ["Corner"], pin: { x: 50, y: 50 } },
  { id: "lhr-10m-bahria", purpose: "buy", title: "10 Marla family house", type: "House", price: 33_500_000, society: "Bahria Town Lahore", city: "Lahore", block: "Jasmine Block", beds: 4, baths: 5, area: "10 Marla", marla: 10, img: "/img/px/house-10.webp", photos: 10, confirmedHours: 17, a: "hafiz", replyMins: 12, tags: ["Park facing"], pin: { x: 50, y: 50 } },
  { id: "lhr-5m-johar", purpose: "buy", title: "5 Marla double storey house", type: "House", price: 19_500_000, society: "Johar Town", city: "Lahore", block: "Block F2", beds: 3, baths: 4, area: "5 Marla", marla: 5, img: "/img/px/house-6.webp", photos: 12, confirmedHours: 28, a: "zenith", replyMins: 15, tags: [], pin: { x: 50, y: 50 } },
  { id: "lhr-flat-gulberg", purpose: "buy", title: "2 bed flat in the heart of Gulberg", type: "Apartment", price: 28_000_000, society: "Gulberg", city: "Lahore", block: "Gulberg III", beds: 2, baths: 2, area: "1,300 sq ft", marla: 6, img: "/img/px/flat-3.webp", photos: 8, confirmedHours: 39, a: "sapphire", replyMins: 10, tags: ["Installments"], pin: { x: 50, y: 50 } },
  { id: "lhr-5m-plot", purpose: "buy", title: "5 Marla residential plot", type: "Plot", price: 9_200_000, society: "Bahria Town Lahore", city: "Lahore", block: "Talha Block", beds: 0, baths: 0, area: "5 Marla", marla: 5, img: "/img/px/plot-3.webp", photos: 21, confirmedHours: 52, a: "hafiz", replyMins: 24, tags: [], pin: { x: 50, y: 50 } },
  { id: "khi-500-dha8", purpose: "buy", title: "500 sq yd house by the sea", type: "House", price: 115_000_000, society: "DHA Phase 8", city: "Karachi", block: "Zone A", beds: 5, baths: 6, area: "500 Sq Yd", marla: 20, img: "/img/px/house-8.webp", photos: 12, featured: true, confirmedHours: 7, a: "grand", replyMins: 13, tags: ["Corner"], pin: { x: 50, y: 50 } },
  { id: "khi-flat-clifton", purpose: "buy", title: "3 bed flat, Clifton Block 5", type: "Apartment", price: 47_500_000, society: "Clifton", city: "Karachi", block: "Block 5", beds: 3, baths: 3, area: "2,000 sq ft", marla: 9, img: "/img/px/flat-5.webp", photos: 8, confirmedHours: 22, a: "enclave", replyMins: 9, tags: [], pin: { x: 50, y: 50 } },
  { id: "khi-240-gulshan", purpose: "buy", title: "240 sq yd house, ground plus one", type: "House", price: 52_000_000, society: "Gulshan-e-Iqbal", city: "Karachi", block: "Block 13-D", beds: 5, baths: 5, area: "240 Sq Yd", marla: 10, img: "/img/px/house-2.webp", photos: 17, confirmedHours: 47, a: "zenith", replyMins: 18, tags: [], pin: { x: 50, y: 50 } },
  { id: "khi-250-plot", purpose: "buy", title: "250 sq yd plot, DHA City", type: "Plot", price: 5_800_000, society: "DHA City", city: "Karachi", block: "Sector 3", beds: 0, baths: 0, area: "250 Sq Yd", marla: 10, img: "/img/px/plot-2.webp", photos: 12, confirmedHours: 70, a: "hafiz", replyMins: 26, tags: ["Installments"], pin: { x: 50, y: 50 } },
  { id: "fsd-10m-citi", purpose: "buy", title: "10 Marla house in a gated block", type: "House", price: 27_500_000, society: "Citi Housing", city: "Faisalabad", block: "Executive Block", beds: 4, baths: 5, area: "10 Marla", marla: 10, img: "/img/px/house-4.webp", photos: 12, confirmedHours: 25, a: "hafiz", replyMins: 17, tags: [], pin: { x: 50, y: 50 } },
  { id: "fsd-5m-plot", purpose: "buy", title: "5 Marla plot near the main gate", type: "Plot", price: 2_600_000, society: "Citi Housing", city: "Faisalabad", block: "Block B", beds: 0, baths: 0, area: "5 Marla", marla: 5, img: "/img/px/plot-1.webp", photos: 21, confirmedHours: 80, a: "zenith", replyMins: 29, tags: [], pin: { x: 50, y: 50 } },
  { id: "rent-isb-flat-e11", purpose: "rent", title: "2 bed flat, furnished", type: "Apartment", price: 115_000, society: "E-11", city: "Islamabad", block: "E-11/3", beds: 2, baths: 2, area: "1,200 sq ft", marla: 5, img: "/img/px/room-2.webp", photos: 15, featured: true, confirmedHours: 4, a: "sapphire", replyMins: 8, tags: ["Furnished"], pin: { x: 50, y: 50 } },
  { id: "rent-isb-upper-dha", purpose: "rent", title: "Upper portion, 3 bed", type: "House", price: 130_000, society: "DHA Phase 2", city: "Islamabad", block: "Sector B", beds: 3, baths: 3, area: "10 Marla", marla: 10, img: "/img/px/room-5.webp", photos: 22, confirmedHours: 19, a: "enclave", replyMins: 12, tags: [], pin: { x: 50, y: 50 } },
  { id: "rent-isb-gulberg", purpose: "rent", title: "1 Kanal house with a garden", type: "House", price: 240_000, society: "Gulberg Greens", city: "Islamabad", block: "Block A", beds: 5, baths: 6, area: "1 Kanal", marla: 20, img: "/img/px/house-12.webp", photos: 8, confirmedHours: 36, a: "grand", replyMins: 14, tags: ["Park facing"], pin: { x: 50, y: 50 } },
  { id: "rent-lhr-dha6", purpose: "rent", title: "10 Marla full house", type: "House", price: 170_000, society: "DHA Phase 6", city: "Lahore", block: "Block B", beds: 4, baths: 5, area: "10 Marla", marla: 10, img: "/img/px/house-9.webp", photos: 19, confirmedHours: 8, a: "grand", replyMins: 9, tags: [], pin: { x: 50, y: 50 } },
  { id: "rent-lhr-gulberg", purpose: "rent", title: "1 bed studio flat", type: "Apartment", price: 75_000, society: "Gulberg", city: "Lahore", block: "Gulberg II", beds: 1, baths: 1, area: "650 sq ft", marla: 3, img: "/img/px/room-4.webp", photos: 8, confirmedHours: 27, a: "zenith", replyMins: 11, tags: ["Furnished"], pin: { x: 50, y: 50 } },
  { id: "rent-lhr-johar", purpose: "rent", title: "5 Marla lower portion", type: "House", price: 48_000, society: "Johar Town", city: "Lahore", block: "Block H", beds: 2, baths: 2, area: "5 Marla", marla: 5, img: "/img/px/house-6.webp", photos: 10, confirmedHours: 55, a: "hafiz", replyMins: 20, tags: [], pin: { x: 50, y: 50 } },
  { id: "rent-khi-clifton", purpose: "rent", title: "3 bed flat with parking", type: "Apartment", price: 210_000, society: "Clifton", city: "Karachi", block: "Block 2", beds: 3, baths: 3, area: "1,900 sq ft", marla: 8, img: "/img/px/room-3.webp", photos: 8, confirmedHours: 10, a: "enclave", replyMins: 10, tags: [], pin: { x: 50, y: 50 } },
  { id: "rent-khi-dha8", purpose: "rent", title: "250 sq yd bungalow", type: "House", price: 260_000, society: "DHA Phase 8", city: "Karachi", block: "Zone B", beds: 4, baths: 5, area: "250 Sq Yd", marla: 10, img: "/img/px/house-8.webp", photos: 19, confirmedHours: 31, a: "sapphire", replyMins: 13, tags: [], pin: { x: 50, y: 50 } },
  { id: "rent-khi-gulshan", purpose: "rent", title: "Ground floor shop", type: "Commercial", price: 140_000, society: "Gulshan-e-Iqbal", city: "Karachi", block: "Block 10-A", beds: 0, baths: 1, area: "450 sq ft", marla: 2, img: "/img/px/shop-2.webp", photos: 8, confirmedHours: 64, a: "zenith", replyMins: 25, tags: [], pin: { x: 50, y: 50 } },
  { id: "rent-fsd-citi", purpose: "rent", title: "5 Marla house, family only", type: "House", price: 42_000, society: "Citi Housing", city: "Faisalabad", block: "Block A", beds: 3, baths: 3, area: "5 Marla", marla: 5, img: "/img/px/house-5.webp", photos: 19, confirmedHours: 42, a: "hafiz", replyMins: 19, tags: [], pin: { x: 50, y: 50 } },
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
    return opts.short ? `${v} Cr` : `PKR ${v} Crore`;
  }
  if (n >= 100_000) {
    const v = (n / 100_000).toFixed(1).replace(/\.0$/, "");
    return opts.short ? `${v} Lakh` : `PKR ${v} Lakh`;
  }
  return opts.short ? `${Math.round(n / 1000)}K` : `PKR ${n.toLocaleString("en-PK")}`;
}

export function freshness(hours: number) {
  if (hours < 24) return hours <= 1 ? "Confirmed 1 hour ago" : `Confirmed ${hours} hours ago`;
  const d = Math.round(hours / 24);
  return d === 1 ? "Confirmed yesterday" : `Confirmed ${d} days ago`;
}
