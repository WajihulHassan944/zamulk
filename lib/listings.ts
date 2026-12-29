/** Demo inventory for the public portal (design phase). Prices in PKR. */
import { AREAS, slugify, type Area } from "./areas";
import { kindOf, type Kind } from "./kinds";
import { rateFor } from "./rates";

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
  /** The finer type people filter by: upper portion, shop, plot file… */
  kind: Kind;
  /** Zamulk has checked the papers, the photos and the agent. Everything else opens with a notice. */
  verified: boolean;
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
  confirmedHours: number; // hours since the agency last re-confirmed availability (or, when not verified, since it was added)
  agency: string;
  agencyLogo: string; // /img/agencies/*.png
  replyMins: number;
  tags: string[];
  /** Plots and plot files: has the society drawn a plot number for it yet? */
  balloted?: boolean;
  /** Paid over time: what you pay on booking, then every month. */
  plan?: { down: number; monthly: number; months: number };
};

const A = {
  enclave: ["Enclave Properties", "/img/agencies/premium-estate.png"],
  sapphire: ["Sapphire Estate", "/img/agencies/apex-properties.png"],
  hafiz: ["Al-Hafiz Properties", "/img/agencies/bahria-associates.png"],
  grand: ["Grand Associates", "/img/agencies/capital-realtors.png"],
  zenith: ["Zenith Links", "/img/agencies/zenith-links.png"],
} as const;
/** Who lists in each city: agencies we have checked, and one we have not (it has no logo). */
const LOCAL: Record<string, [(keyof typeof A)[], string]> = {
  rawalpindi: [["enclave", "sapphire", "grand", "hafiz"], "Metro Property Point"],
  islamabad: [["enclave", "sapphire", "grand", "zenith"], "City Star Estate"],
  lahore: [["grand", "zenith"], "City Star Estate"],
  karachi: [["sapphire", "enclave"], "New Homes Marketing"],
  faisalabad: [["hafiz"], "Metro Property Point"],
  multan: [["hafiz", "grand"], "Metro Property Point"],
  peshawar: [["sapphire", "enclave"], "Metro Property Point"],
  gujranwala: [["hafiz", "zenith"], "City Star Estate"],
  sialkot: [["zenith", "hafiz"], "City Star Estate"],
  quetta: [["sapphire"], "Metro Property Point"],
  murree: [["enclave", "sapphire"], "Metro Property Point"],
  jhelum: [["grand", "hafiz"], "Metro Property Point"],
  okara: [["hafiz"], "City Star Estate"],
  gwadar: [["sapphire", "enclave"], "New Homes Marketing"],
};

type Seed = Omit<Listing, "agency" | "agencyLogo" | "num" | "path" | "kind" | "verified"> & { a: keyof typeof A };

const round = (n: number) => {
  const step = n < 100_000 ? 1000 : n < 1_000_000 ? 5000 : n < 10_000_000 ? 50_000 : n < 50_000_000 ? 250_000 : 1_000_000;
  return Math.round(n / step) * step;
};

/** The parts that follow from the rest: a file has no plot number yet, a plot with possession does, and instalments need a plan. */
function terms(l: Pick<Listing, "kind" | "tags" | "price" | "num" | "purpose">): Pick<Listing, "balloted" | "plan"> {
  const r = dice(l.num + 500_000);
  const out: Pick<Listing, "balloted" | "plan"> = {};
  if (l.kind === "file") out.balloted = false;
  else if (l.kind === "plot" || l.kind === "commercial-plot") out.balloted = l.tags.includes("Possession") || r() < 0.55;
  if (l.purpose === "buy" && l.tags.includes("Installments")) {
    const [share, months] = l.kind === "file" ? [0.2, 48] : l.tags.includes("Possession") ? [0.35, 24] : [0.25, 36];
    const down = round(l.price * share);
    out.plan = { down, months, monthly: round((l.price - down) / months) };
  }
  return out;
}

/** Hand-written homes that have not been checked, so both kinds can be seen from the first page of results. */
const NOT_VERIFIED = ["bt8-5m-ali", "bt8-1k-plot-p", "rent-bt8-5m", "rent-bt8-shop", "isb-7m-b17", "lhr-5m-plot", "rent-lhr-johar", "khi-250-plot", "rent-khi-gulshan", "fsd-5m-plot"];

const seed: Seed[] = [
  { id: "bt8-10m-overseas-a", purpose: "buy", title: "Designer 10 Marla house near Grand Mosque", type: "House", price: 32_500_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Overseas A", beds: 5, baths: 6, area: "10 Marla", marla: 10, img: "/img/px/house-1.webp", photos: 24, featured: true, confirmedHours: 9, a: "enclave", replyMins: 12, tags: ["Corner", "Park facing"] },
  { id: "bt8-1k-sector-f", purpose: "buy", title: "1 Kanal modern villa with basement", type: "House", price: 62_000_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Sector F", beds: 6, baths: 7, area: "1 Kanal", marla: 20, img: "/img/px/house-11.webp", photos: 31, tour: true, confirmedHours: 30, a: "sapphire", replyMins: 8, tags: ["Basement", "Installments"] },
  { id: "bt8-10m-sector-e", purpose: "buy", title: "Brand new 10 Marla, solar ready", type: "House", price: 29_000_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Sector E", beds: 5, baths: 5, area: "10 Marla", marla: 10, img: "/img/px/house-2.webp", photos: 18, confirmedHours: 52, a: "hafiz", replyMins: 18, tags: ["Park facing"] },
  { id: "bt8-1k-rafi", purpose: "buy", title: "1 Kanal luxury house, Rafi Block", type: "House", price: 68_000_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Rafi Block", beds: 6, baths: 7, area: "1 Kanal", marla: 20, img: "/img/px/house-7.webp", photos: 27, tour: true, confirmedHours: 70, a: "grand", replyMins: 25, tags: ["Corner"] },
  { id: "bt8-8m-usman", purpose: "buy", title: "8 Marla family home, Usman Block", type: "House", price: 24_500_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Usman Block", beds: 4, baths: 4, area: "8 Marla", marla: 8, img: "/img/px/house-5.webp", photos: 15, confirmedHours: 120, a: "zenith", replyMins: 15, tags: ["Installments"] },
  { id: "bt8-5m-ali", purpose: "buy", title: "5 Marla double storey, Ali Block", type: "House", price: 16_200_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Ali Block", beds: 3, baths: 4, area: "5 Marla", marla: 5, img: "/img/px/house-6.webp", photos: 12, confirmedHours: 90, a: "enclave", replyMins: 22, tags: [] },
  { id: "bt8-apt-heights", purpose: "buy", title: "2 bed apartment, Bahria Heights", type: "Apartment", price: 9_400_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Bahria Heights", beds: 2, baths: 2, area: "1,150 sq ft", marla: 4, img: "/img/px/flat-1.webp", photos: 14, confirmedHours: 110, a: "sapphire", replyMins: 30, tags: ["Installments"] },
  { id: "bt8-1k-plot-p", purpose: "buy", title: "1 Kanal plot, Sector P, possession", type: "Plot", price: 22_500_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Sector P", beds: 0, baths: 0, area: "1 Kanal", marla: 20, img: "/img/px/plot-2.webp", photos: 6, confirmedHours: 130, a: "hafiz", replyMins: 40, tags: ["Corner"] },

  { id: "rent-bt8-10m-a", purpose: "rent", title: "10 Marla upper portion, Overseas A", type: "House", price: 95_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Overseas A", beds: 3, baths: 3, area: "10 Marla", marla: 10, img: "/img/px/house-4.webp", photos: 16, featured: true, confirmedHours: 6, a: "enclave", replyMins: 10, tags: ["Park facing"] },
  { id: "rent-bt8-1k-f", purpose: "rent", title: "1 Kanal full house with lawn", type: "House", price: 260_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Sector F", beds: 5, baths: 6, area: "1 Kanal", marla: 20, img: "/img/px/house-3.webp", photos: 22, tour: true, confirmedHours: 26, a: "sapphire", replyMins: 9, tags: ["Corner"] },
  { id: "rent-bt8-apt", purpose: "rent", title: "Furnished 2 bed apartment", type: "Apartment", price: 120_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Bahria Heights", beds: 2, baths: 2, area: "1,150 sq ft", marla: 4, img: "/img/px/room-1.webp", photos: 19, confirmedHours: 48, a: "zenith", replyMins: 14, tags: ["Furnished"] },
  { id: "rent-bt8-8m", purpose: "rent", title: "8 Marla house, family only", type: "House", price: 110_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Usman Block", beds: 4, baths: 4, area: "8 Marla", marla: 8, img: "/img/px/house-10.webp", photos: 13, confirmedHours: 90, a: "hafiz", replyMins: 20, tags: [] },
  { id: "rent-bt8-5m", purpose: "rent", title: "5 Marla lower portion", type: "House", price: 65_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Ali Block", beds: 2, baths: 2, area: "5 Marla", marla: 5, img: "/img/px/house-8.webp", photos: 10, confirmedHours: 160, a: "grand", replyMins: 28, tags: [] },
  { id: "rent-bt8-shop", purpose: "rent", title: "Ground floor shop, Spring North", type: "Commercial", price: 180_000, society: "Bahria Town Phase 8", city: "Rawalpindi", block: "Spring North", beds: 0, baths: 1, area: "600 sq ft", marla: 2, img: "/img/px/shop-1.webp", photos: 8, confirmedHours: 140, a: "enclave", replyMins: 35, tags: ["Corner"] },

  /* Other cities */
  { id: "isb-1k-dha2", purpose: "buy", title: "1 Kanal house on a wide street", type: "House", price: 98_000_000, society: "DHA Phase 2", city: "Islamabad", block: "Sector C", beds: 5, baths: 6, area: "1 Kanal", marla: 20, img: "/img/px/house-12.webp", photos: 21, tour: true, featured: true, confirmedHours: 5, a: "sapphire", replyMins: 9, tags: ["Corner"] },
  { id: "isb-10m-enclave", purpose: "buy", title: "10 Marla house with a front lawn", type: "House", price: 44_500_000, society: "Bahria Enclave", city: "Islamabad", block: "Sector C2", beds: 4, baths: 5, area: "10 Marla", marla: 10, img: "/img/px/house-3.webp", photos: 17, confirmedHours: 14, a: "grand", replyMins: 14, tags: ["Park facing"] },
  { id: "isb-7m-b17", purpose: "buy", title: "7 Marla house, Multi Gardens", type: "House", price: 19_800_000, society: "Multi Gardens B-17", city: "Islamabad", block: "Block C", beds: 4, baths: 4, area: "7 Marla", marla: 7, img: "/img/px/house-5.webp", photos: 14, confirmedHours: 33, a: "zenith", replyMins: 16, tags: [] },
  { id: "isb-flat-e11", purpose: "buy", title: "3 bed flat with a balcony", type: "Apartment", price: 26_500_000, society: "E-11", city: "Islamabad", block: "E-11/2", beds: 3, baths: 3, area: "1,850 sq ft", marla: 8, img: "/img/px/flat-4.webp", photos: 12, confirmedHours: 20, a: "sapphire", replyMins: 11, tags: [] },
  { id: "isb-10m-plot-dha2", purpose: "buy", title: "10 Marla plot, ready to build", type: "Plot", price: 23_800_000, society: "DHA Phase 2", city: "Islamabad", block: "Sector E", beds: 0, baths: 0, area: "10 Marla", marla: 10, img: "/img/px/plot-1.webp", photos: 15, confirmedHours: 44, a: "enclave", replyMins: 19, tags: [] },
  { id: "isb-farm-gulberg", purpose: "buy", title: "4 Kanal farmhouse", type: "Farmhouse", price: 145_000_000, society: "Gulberg Greens", city: "Islamabad", block: "Block B", beds: 6, baths: 7, area: "4 Kanal", marla: 80, img: "/img/px/house-13.webp", photos: 8, tour: true, confirmedHours: 61, a: "grand", replyMins: 21, tags: ["Park facing"] },
  { id: "lhr-1k-dha6", purpose: "buy", title: "1 Kanal modern house near the main boulevard", type: "House", price: 82_000_000, society: "DHA Phase 6", city: "Lahore", block: "Block D", beds: 5, baths: 6, area: "1 Kanal", marla: 20, img: "/img/px/house-9.webp", photos: 21, tour: true, featured: true, confirmedHours: 3, a: "grand", replyMins: 8, tags: ["Corner"] },
  { id: "lhr-10m-bahria", purpose: "buy", title: "10 Marla family house", type: "House", price: 33_500_000, society: "Bahria Town Lahore", city: "Lahore", block: "Jasmine Block", beds: 4, baths: 5, area: "10 Marla", marla: 10, img: "/img/px/house-10.webp", photos: 10, confirmedHours: 17, a: "hafiz", replyMins: 12, tags: ["Park facing"] },
  { id: "lhr-5m-johar", purpose: "buy", title: "5 Marla double storey house", type: "House", price: 19_500_000, society: "Johar Town", city: "Lahore", block: "Block F2", beds: 3, baths: 4, area: "5 Marla", marla: 5, img: "/img/px/house-6.webp", photos: 12, confirmedHours: 28, a: "zenith", replyMins: 15, tags: [] },
  { id: "lhr-flat-gulberg", purpose: "buy", title: "2 bed flat in the heart of Gulberg", type: "Apartment", price: 28_000_000, society: "Gulberg", city: "Lahore", block: "Gulberg III", beds: 2, baths: 2, area: "1,300 sq ft", marla: 6, img: "/img/px/flat-3.webp", photos: 8, confirmedHours: 39, a: "sapphire", replyMins: 10, tags: ["Installments"] },
  { id: "lhr-5m-plot", purpose: "buy", title: "5 Marla residential plot", type: "Plot", price: 9_200_000, society: "Bahria Town Lahore", city: "Lahore", block: "Talha Block", beds: 0, baths: 0, area: "5 Marla", marla: 5, img: "/img/px/plot-3.webp", photos: 21, confirmedHours: 52, a: "hafiz", replyMins: 24, tags: [] },
  { id: "khi-500-dha8", purpose: "buy", title: "500 sq yd house by the sea", type: "House", price: 115_000_000, society: "DHA Phase 8", city: "Karachi", block: "Zone A", beds: 5, baths: 6, area: "500 Sq Yd", marla: 20, img: "/img/px/house-8.webp", photos: 12, featured: true, confirmedHours: 7, a: "grand", replyMins: 13, tags: ["Corner"] },
  { id: "khi-flat-clifton", purpose: "buy", title: "3 bed flat, Clifton Block 5", type: "Apartment", price: 47_500_000, society: "Clifton", city: "Karachi", block: "Block 5", beds: 3, baths: 3, area: "2,000 sq ft", marla: 9, img: "/img/px/flat-5.webp", photos: 8, confirmedHours: 22, a: "enclave", replyMins: 9, tags: [] },
  { id: "khi-240-gulshan", purpose: "buy", title: "240 sq yd house, ground plus one", type: "House", price: 52_000_000, society: "Gulshan-e-Iqbal", city: "Karachi", block: "Block 13-D", beds: 5, baths: 5, area: "240 Sq Yd", marla: 10, img: "/img/px/house-2.webp", photos: 17, confirmedHours: 47, a: "zenith", replyMins: 18, tags: [] },
  { id: "khi-250-plot", purpose: "buy", title: "250 sq yd plot, DHA City", type: "Plot", price: 5_800_000, society: "DHA City", city: "Karachi", block: "Sector 3", beds: 0, baths: 0, area: "250 Sq Yd", marla: 10, img: "/img/px/plot-2.webp", photos: 12, confirmedHours: 70, a: "hafiz", replyMins: 26, tags: ["Installments"] },
  { id: "fsd-10m-citi", purpose: "buy", title: "10 Marla house in a gated block", type: "House", price: 27_500_000, society: "Citi Housing", city: "Faisalabad", block: "Executive Block", beds: 4, baths: 5, area: "10 Marla", marla: 10, img: "/img/px/house-4.webp", photos: 12, confirmedHours: 25, a: "hafiz", replyMins: 17, tags: [] },
  { id: "fsd-5m-plot", purpose: "buy", title: "5 Marla plot near the main gate", type: "Plot", price: 2_600_000, society: "Citi Housing", city: "Faisalabad", block: "Block B", beds: 0, baths: 0, area: "5 Marla", marla: 5, img: "/img/px/plot-1.webp", photos: 21, confirmedHours: 80, a: "zenith", replyMins: 29, tags: [] },
  { id: "rent-isb-flat-e11", purpose: "rent", title: "2 bed flat, furnished", type: "Apartment", price: 115_000, society: "E-11", city: "Islamabad", block: "E-11/3", beds: 2, baths: 2, area: "1,200 sq ft", marla: 5, img: "/img/px/room-2.webp", photos: 15, featured: true, confirmedHours: 4, a: "sapphire", replyMins: 8, tags: ["Furnished"] },
  { id: "rent-isb-upper-dha", purpose: "rent", title: "Upper portion, 3 bed", type: "House", price: 130_000, society: "DHA Phase 2", city: "Islamabad", block: "Sector B", beds: 3, baths: 3, area: "10 Marla", marla: 10, img: "/img/px/room-5.webp", photos: 22, confirmedHours: 19, a: "enclave", replyMins: 12, tags: [] },
  { id: "rent-isb-gulberg", purpose: "rent", title: "1 Kanal house with a garden", type: "House", price: 240_000, society: "Gulberg Greens", city: "Islamabad", block: "Block A", beds: 5, baths: 6, area: "1 Kanal", marla: 20, img: "/img/px/house-12.webp", photos: 8, confirmedHours: 36, a: "grand", replyMins: 14, tags: ["Park facing"] },
  { id: "rent-lhr-dha6", purpose: "rent", title: "10 Marla full house", type: "House", price: 170_000, society: "DHA Phase 6", city: "Lahore", block: "Block B", beds: 4, baths: 5, area: "10 Marla", marla: 10, img: "/img/px/house-9.webp", photos: 19, confirmedHours: 8, a: "grand", replyMins: 9, tags: [] },
  { id: "rent-lhr-gulberg", purpose: "rent", title: "1 bed studio flat", type: "Apartment", price: 75_000, society: "Gulberg", city: "Lahore", block: "Gulberg II", beds: 1, baths: 1, area: "650 sq ft", marla: 3, img: "/img/px/room-4.webp", photos: 8, confirmedHours: 27, a: "zenith", replyMins: 11, tags: ["Furnished"] },
  { id: "rent-lhr-johar", purpose: "rent", title: "5 Marla lower portion", type: "House", price: 48_000, society: "Johar Town", city: "Lahore", block: "Block H", beds: 2, baths: 2, area: "5 Marla", marla: 5, img: "/img/px/house-6.webp", photos: 10, confirmedHours: 55, a: "hafiz", replyMins: 20, tags: [] },
  { id: "rent-khi-clifton", purpose: "rent", title: "3 bed flat with parking", type: "Apartment", price: 210_000, society: "Clifton", city: "Karachi", block: "Block 2", beds: 3, baths: 3, area: "1,900 sq ft", marla: 8, img: "/img/px/room-3.webp", photos: 8, confirmedHours: 10, a: "enclave", replyMins: 10, tags: [] },
  { id: "rent-khi-dha8", purpose: "rent", title: "250 sq yd bungalow", type: "House", price: 260_000, society: "DHA Phase 8", city: "Karachi", block: "Zone B", beds: 4, baths: 5, area: "250 Sq Yd", marla: 10, img: "/img/px/house-8.webp", photos: 19, confirmedHours: 31, a: "sapphire", replyMins: 13, tags: [] },
  { id: "rent-khi-gulshan", purpose: "rent", title: "Ground floor shop", type: "Commercial", price: 140_000, society: "Gulshan-e-Iqbal", city: "Karachi", block: "Block 10-A", beds: 0, baths: 1, area: "450 sq ft", marla: 2, img: "/img/px/shop-2.webp", photos: 8, confirmedHours: 64, a: "zenith", replyMins: 25, tags: [] },
  { id: "rent-fsd-citi", purpose: "rent", title: "5 Marla house, family only", type: "House", price: 42_000, society: "Citi Housing", city: "Faisalabad", block: "Block A", beds: 3, baths: 3, area: "5 Marla", marla: 5, img: "/img/px/house-5.webp", photos: 19, confirmedHours: 42, a: "hafiz", replyMins: 19, tags: [] },
];

const pathOf = (l: Pick<Listing, "area" | "kind" | "purpose" | "block" | "society">, num: number) =>
  `/property/${slugify(`${l.area} ${kindOf(l.kind)!.label} for ${l.purpose === "rent" ? "rent" : "sale"} in ${l.block} ${l.society}`)}-${num}`;

const kindFromSeed = (l: Seed): Kind =>
  /upper portion/i.test(l.title) ? "upper" : /lower portion/i.test(l.title) ? "lower" : ({ House: "house", Apartment: "flat", Plot: "plot", Commercial: "shop", Farmhouse: "farmhouse" } as const)[l.type];

const picked: Listing[] = seed.map(({ a, ...l }, i) => {
  const num = 90101 + i;
  const kind = kindFromSeed({ a, ...l });
  const verified = !NOT_VERIFIED.includes(l.id);
  const [agency, agencyLogo] = verified ? A[a] : [LOCAL[l.city.toLowerCase()][1], ""];
  return { ...l, ...terms({ ...l, kind, num }), kind, verified, num, path: pathOf({ ...l, kind }, num), agency, agencyLogo };
});

/* ── Sample stock for every other society, so each search and filter has something to show ── */

const BUY: Kind[] = ["house", "house", "plot", "house", "flat", "house", "plot", "shop", "house", "plot", "flat", "commercial-plot", "file", "office", "lower", "upper"];
const LET: Kind[] = ["house", "flat", "upper", "lower", "flat", "house", "shop", "room", "office", "upper"];
/** Places with a different mix: towers, markets and open land. */
const MIX: [RegExp, Kind[], Kind[]][] = [
  [/^(E-11|F-10|F-11|G-11|D-12|Clifton|Gulberg|Gulistan-e-Jauhar|Gulshan-e-Iqbal|PECHS|Federal B Area|Scheme 33|Askari 1[014])$/, ["flat", "flat", "house", "flat", "penthouse", "flat", "house", "shop", "flat", "office", "house", "plot", "flat"], ["flat", "flat", "upper", "flat", "penthouse", "house", "room", "flat", "shop", "office", "lower"]],
  [/^(Blue Area|Saddar)$/, ["shop", "office", "flat", "office", "building", "shop", "flat", "office", "commercial-plot"], ["office", "shop", "office", "flat", "shop", "building", "office"]],
  [/^(Gulberg Greens|Bani Gala)$/, ["farmhouse", "house", "flat", "plot", "farmhouse", "house", "land", "house", "plot", "shop"], ["house", "farmhouse", "upper", "flat", "house", "office"]],
  [/^(Bhurban|Mall Road|Kuldana|Jhika Gali|Patriata|Lower Topa|Ghora Gali)$/, ["flat", "house", "plot", "flat", "house", "shop", "flat", "land"], ["flat", "house", "room", "flat", "shop"]],
  [/^(Down Town Gwadar|Koh-e-Batil)$/, ["plot", "commercial-plot", "plot", "file", "house", "shop", "land", "plot"], ["house", "shop", "office"]],
  [/Road$/, ["house", "plot", "warehouse", "land", "house", "shop", "commercial-plot", "building", "house", "land", "flat"], ["shop", "warehouse", "house", "upper", "office", "lower", "building"]],
];

const HOUSES = [...Array.from({ length: 12 }, (_, i) => `px/house-${i + 1}.webp`), "listing-1.jpg", "listing-2.jpg", "listing-3.jpg", "listing-4.jpg", "insp-arrival.jpg", "projects/dha-valley.webp", "projects/orchard-villas.webp"];
const FLATS = ["px/flat-1.webp", "px/room-1.webp", "px/flat-2.webp", "projects/skyline.webp", "px/room-3.webp", "px/flat-3.webp", "interior-1.jpg", "px/flat-4.webp", "project-2.jpg", "px/room-5.webp", "px/flat-5.webp", "projects/faisal-hills.webp", "interior-2.jpg"];
const LANDS = ["projects/capital-greens.webp", "px/plot-1.webp", "px/plot-2.webp", "insp-street.jpg", "px/plot-3.webp"];
const PHOTOS: Record<Kind, string[]> = {
  house: HOUSES,
  upper: HOUSES,
  lower: HOUSES,
  flat: FLATS,
  penthouse: ["gallery-terrace.jpg", "interior-2.jpg", "project-tower.jpg"],
  room: ["projects/room-bedroom.webp", "projects/room-guest-bedroom.webp", "px/room-bedroom.webp"],
  farmhouse: ["px/house-13.webp", "projects/orchard-villas.webp", "listing-3.jpg"],
  plot: LANDS,
  "commercial-plot": ["insp-street.jpg", "px/plot-2.webp", "projects/capital-greens.webp"],
  file: ["projects/park-view.webp", "project-1.jpg", "project-3.jpg"],
  land: ["px/plot-1.webp", "px/plot-3.webp"],
  shop: ["px/shop-1.webp", "px/shop-2.webp"],
  office: ["office-1.jpg", "office-2.jpg", "office-3.jpg"],
  building: ["project-tower.jpg", "project-2.jpg", "projects/faisal-hills.webp"],
  warehouse: ["insp-street.jpg", "px/plot-3.webp"],
};
const OLD_TYPE: Record<Kind, Listing["type"]> = { house: "House", upper: "House", lower: "House", room: "House", flat: "Apartment", penthouse: "Apartment", farmhouse: "Farmhouse", plot: "Plot", "commercial-plot": "Plot", file: "Plot", land: "Plot", shop: "Commercial", office: "Commercial", building: "Commercial", warehouse: "Commercial" };

/** Typical prices per marla where Zamulk has no rates of its own yet. */
const ELSEWHERE: Record<string, [number, number, number]> = { multan: [1_600_000, 550_000, 4500], peshawar: [2_200_000, 800_000, 5500], gujranwala: [1_700_000, 600_000, 4500], sialkot: [1_500_000, 550_000, 4200], quetta: [1_600_000, 600_000, 4300], murree: [2_300_000, 700_000, 6000], jhelum: [1_100_000, 400_000, 3300], okara: [1_000_000, 350_000, 3000], gwadar: [900_000, 200_000, 3500] };

/** Same numbers on every render, on the server and in the browser. */
export function dice(seedNo: number) {
  let s = (seedNo * 2654435761) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const comma = (n: number) => n.toLocaleString("en-US");

function sample(a: Area, at: number, purpose: Purpose, kind: Kind, i: number): Listing {
  const num = 10_000 + at * 40 + (purpose === "rent" ? 20 : 0) + i;
  const r = dice(num);
  const one = <T,>(list: readonly T[]) => list[Math.floor(r() * list.length)];
  const rent = purpose === "rent";
  const deal = (d: "homes" | "plots" | "rent") => rateFor(a.city, a.name, d)?.v ?? ELSEWHERE[a.city][d === "homes" ? 0 : d === "plots" ? 1 : 2];
  const vary = 0.86 + r() * 0.3;

  let marla = 0;
  let area = "";
  let beds = 0;
  let baths = 0;
  let price = 0;
  const yards = a.city === "karachi";
  const land = (m: number) => ((marla = m), (area = yards ? `${({ 5: 120, 7: 175, 8: 200, 10: 250, 12: 300, 20: 500, 40: 1000 } as Record<number, number>)[m] ?? m * 25} Sq Yd` : m >= 20 ? `${m / 20} Kanal` : `${m} Marla`));
  const floor = (sqft: number) => ((marla = Math.max(1, Math.round(sqft / 225))), (area = `${comma(sqft)} sq ft`));
  const perFoot = deal("homes") / 225;

  if (kind === "house" || kind === "upper" || kind === "lower") {
    land(one([5, 5, 7, 8, 10, 10, 10, 12, 20, 20, 40]));
    const full = marla <= 5 ? 3 : marla <= 8 ? 4 : marla <= 12 ? 5 : 6;
    beds = kind === "house" ? full - (r() < 0.3 ? 1 : 0) : Math.max(2, full - 2);
    baths = beds + (r() < 0.6 ? 1 : 0);
    price = (rent ? deal("rent") : deal("homes")) * (kind === "house" ? 1 : 0.55) * marla * vary;
  } else if (kind === "flat" || kind === "penthouse") {
    const [sqft, b] = kind === "penthouse" ? one([[3200, 4], [4100, 5]] as const) : one([[550, 1], [850, 2], [1150, 2], [1450, 3], [1850, 3], [2400, 4]] as const);
    floor(sqft);
    beds = b;
    baths = b;
    price = (rent ? (deal("rent") / 225) * 1.55 : perFoot * (kind === "penthouse" ? 0.95 : 0.78)) * sqft * vary;
  } else if (kind === "farmhouse") {
    land(one([40, 80, 100]));
    beds = 5 + Math.floor(r() * 2);
    baths = beds + 1;
    price = rent ? deal("rent") * 38 * vary : (deal("homes") * 9 + deal("plots") * marla * 0.7) * vary;
  } else if (kind === "room") {
    floor(one([180, 220, 280]));
    beds = 1;
    baths = 1;
    price = deal("rent") * 2.6 * vary;
  } else if (kind === "plot" || kind === "file") {
    land(one([5, 7, 8, 10, 10, 20, 40]));
    price = deal("plots") * marla * vary * (kind === "file" ? 0.45 : 1);
  } else if (kind === "commercial-plot") {
    land(one([5, 8, 10, 20]));
    price = deal("plots") * marla * vary * 2.8;
  } else if (kind === "land") {
    land(one([80, 160, 320]));
    price = deal("plots") * marla * vary * 0.14;
  } else if (kind === "warehouse") {
    land(one([20, 40, 80]));
    price = deal("plots") * marla * vary * (rent ? 0.0045 : 0.9);
  } else if (kind === "building") {
    land(one([5, 8, 10]));
    baths = 6;
    price = deal("homes") * marla * vary * (rent ? 0.009 : 2.1);
  } else {
    const sqft = kind === "shop" ? one([250, 380, 450, 600, 900]) : one([450, 800, 1200, 2200, 3000]);
    floor(sqft);
    baths = sqft > 1000 ? 2 : 1;
    price = perFoot * sqft * vary * (kind === "shop" ? 2.6 : 1.25) * (rent ? 0.0055 : 1);
  }

  const tags: string[] = [];
  const may = (t: string, chance: number) => r() < chance && tags.length < 3 && tags.push(t);
  const open = OLD_TYPE[kind] === "Plot";
  const flat = kind === "flat" || kind === "penthouse";
  if (!flat && kind !== "room" && kind !== "office") may("Corner", 0.26);
  if (kind === "house" || kind === "plot") may("Park facing", 0.24);
  if (kind === "shop" || kind === "building" || kind === "commercial-plot" || kind === "office") may("Main road", 0.4);
  if (kind === "house" && marla >= 10) may("Basement", 0.24);
  if (kind === "house" || kind === "farmhouse") may("Solar panels", 0.24);
  if (flat || kind === "office" || kind === "building") may("Lift", 0.45);
  if (flat || kind === "shop") may("Parking", 0.35);
  if (flat || kind === "room" || (rent && kind === "house")) may("Furnished", 0.35);
  if (open) may("Possession", kind === "file" ? 0 : 0.55);
  if (!rent) may("Installments", kind === "file" ? 0.7 : 0.18);

  const what = kind === "flat" ? (beds === 1 ? "Studio flat" : `${beds} bed flat`) : kind === "penthouse" ? `${beds} bed penthouse` : `${area} ${kindOf(kind)!.label.toLowerCase()}`;
  const has = (t: string) => tags.includes(t);
  const title = has("Corner")
    ? `${what} on a corner`
    : has("Park facing")
      ? `${what} facing the park`
      : has("Main road")
        ? `${what} on the main road`
        : has("Furnished")
          ? `${what}, furnished`
          : has("Basement")
            ? `${what} with a basement`
            : has("Solar panels")
              ? `${what} with solar panels`
              : has("Lift")
                ? `${what} with a lift`
                : has("Installments")
                  ? `${what} on instalments`
                  : `${what}${one(open ? [", ready to build", " on a wide street", " near the main gate"] : kind === "house" ? [" on a quiet street", " near the market", ", newly built", ", well kept"] : ["", " near the market"])}`;
  const verified = r() < 0.7;
  const [checked, unchecked] = LOCAL[a.city];
  const [agency, agencyLogo] = verified ? A[one(checked)] : [unchecked, ""];
  const when = r();
  const l = {
    id: `z${num}`,
    num,
    purpose,
    title: title.replace(/^./, (c) => c.toUpperCase()),
    type: OLD_TYPE[kind],
    kind,
    verified,
    price: round(price),
    society: a.name,
    city: a.cityName,
    block: one(a.blocks),
    beds,
    baths,
    area,
    marla,
    img: `/img/${PHOTOS[kind][(at * 5 + i * 3 + (rent ? 7 : 0)) % PHOTOS[kind].length]}`,
    photos: 5 + Math.floor(r() * 16),
    ...(kind === "house" && r() < 0.2 ? { tour: true } : {}),
    confirmedHours: Math.round(when < 0.08 ? 4 + r() * 20 : when < 0.3 ? 24 + r() * 48 : when < 0.62 ? 72 + r() * 96 : 168 + r() * 540),
    agency,
    agencyLogo,
    replyMins: 8 + Math.floor(r() * 28),
    tags,
  };
  return { ...l, ...terms(l), path: pathOf(l, num) };
}

const samples = AREAS.flatMap((a, at) => {
  const [, buy, let_] = MIX.find(([re]) => re.test(a.name)) ?? [null, BUY, LET];
  // Some societies are busier than others: quieter ones skip part of the list.
  const quiet = 0.04 + ((at * 37) % 11) * 0.042;
  const kept = (i: number) => i < 3 || ((at * 53 + i * 29) % 100) / 100 >= quiet;
  const slate = (p: Purpose, kinds: Kind[]) => kinds.map((k, i) => sample(a, at, p, k, i)).filter((_, i) => kept(i));
  return [...slate("buy", buy), ...slate("rent", let_)];
});

/** Hand-written homes first, then the samples. */
export const listings: Listing[] = [...picked, ...samples];
export const pickedListings = picked;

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

export function freshness(hours: number, did = "Confirmed") {
  if (hours < 24) return hours <= 1 ? `${did} 1 hour ago` : `${did} ${hours} hours ago`;
  const d = Math.round(hours / 24);
  return d === 1 ? `${did} yesterday` : `${did} ${d} days ago`;
}
/** "Confirmed 3 days ago" is a promise only a checked listing can make; the others just say when they were added. */
export const whenOf = (l: Pick<Listing, "verified" | "confirmedHours">) => freshness(l.confirmedHours, l.verified ? "Confirmed" : "Added");
