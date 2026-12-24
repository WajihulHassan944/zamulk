/**
 * Cities, property types and housing societies: the backbone of the city landing pages
 * (/lahore, /lahore/house-for-sale), the societies directory and the society pages.
 * URL patterns match the original zamulk.com so existing search rankings carry over.
 */

export type City = {
  slug: string;
  name: string;
  province: string;
  img: string;
  listings: number;
  societies: number;
  avgMarla: number; // median asking price per marla for houses, PKR (the five largest cities come from lib/rates.json)
  trend: number; // % change, 12 months
  blurb: string;
};

export const CITIES: City[] = [
  { slug: "islamabad", name: "Islamabad", province: "Capital Territory", img: "/img/px/city-islamabad.webp", listings: 4820, societies: 64, avgMarla: 4_900_000, trend: 9.4, blurb: "Planned sectors, DHA and Bahria enclaves, and the country’s steadiest prices." },
  { slug: "rawalpindi", name: "Rawalpindi", province: "Punjab", img: "/img/px/city-rawalpindi.webp", listings: 5310, societies: 58, avgMarla: 2_000_000, trend: 11.2, blurb: "Bahria Town phases, Gulraiz and the Ring Road corridor pulling new demand." },
  { slug: "lahore", name: "Lahore", province: "Punjab", img: "/img/px/city-lahore.webp", listings: 9640, societies: 112, avgMarla: 3_750_000, trend: 8.1, blurb: "DHA, Bahria and Gulberg anchor Pakistan’s deepest property market." },
  { slug: "karachi", name: "Karachi", province: "Sindh", img: "/img/px/city-karachi.webp", listings: 8120, societies: 77, avgMarla: 5_250_000, trend: 6.7, blurb: "Seaside DHA, Clifton apartments and the fast-growing Super Highway belt." },
  { slug: "faisalabad", name: "Faisalabad", province: "Punjab", img: "/img/px/city-faisalabad.webp", listings: 2140, societies: 41, avgMarla: 2_940_000, trend: 7.9, blurb: "Industrial money, Citi Housing and Canal Road schemes on the rise." },
  { slug: "multan", name: "Multan", province: "Punjab", img: "/img/px/city-multan.webp", listings: 1480, societies: 33, avgMarla: 610_000, trend: 8.6, blurb: "DHA Multan and Royal Orchard leading South Punjab’s growth." },
  { slug: "peshawar", name: "Peshawar", province: "Khyber Pakhtunkhwa", img: "/img/px/city-peshawar.webp", listings: 1210, societies: 26, avgMarla: 680_000, trend: 5.8, blurb: "Hayatabad and Regi Model Town, with DHA Peshawar maturing fast." },
  { slug: "gujranwala", name: "Gujranwala", province: "Punjab", img: "/img/listing-3.jpg", listings: 890, societies: 22, avgMarla: 540_000, trend: 6.2, blurb: "Citi Housing and DC Colony serving a busy trading city." },
  { slug: "sialkot", name: "Sialkot", province: "Punjab", img: "/img/listing-4.jpg", listings: 760, societies: 19, avgMarla: 590_000, trend: 7.1, blurb: "Export-led incomes and Cantt-side schemes keep demand steady." },
  { slug: "gwadar", name: "Gwadar", province: "Balochistan", img: "/img/insp-aerial.jpg", listings: 640, societies: 28, avgMarla: 120_000, trend: 3.4, blurb: "Long-horizon plots around the port and coastal highway." },
  { slug: "murree", name: "Murree", province: "Punjab", img: "/img/insp-street.jpg", listings: 310, societies: 9, avgMarla: 980_000, trend: 4.9, blurb: "Hill apartments and cottages for holiday and rental income." },
  { slug: "quetta", name: "Quetta", province: "Balochistan", img: "/img/listing-2.jpg", listings: 420, societies: 12, avgMarla: 460_000, trend: 4.1, blurb: "Jinnah Town and Samungli Road leading a quieter market." },
  { slug: "jhelum", name: "Jhelum", province: "Punjab", img: "/img/project-tower.jpg", listings: 280, societies: 8, avgMarla: 430_000, trend: 5.2, blurb: "Cantonment-led growth along the GT Road." },
  { slug: "okara", name: "Okara", province: "Punjab", img: "/img/insp-arrival.jpg", listings: 190, societies: 6, avgMarla: 330_000, trend: 4.4, blurb: "Affordable plots and family homes near the city centre." },
];

export const getCity = (slug: string) => CITIES.find((c) => c.slug === slug);

export type TypeGroup = "Residential" | "Commercial" | "Agricultural";
export type PropType = { slug: string; label: string; plural: string; group: TypeGroup; rent: boolean };

export const PROPERTY_TYPES: PropType[] = [
  { slug: "house", label: "House", plural: "Houses", group: "Residential", rent: true },
  { slug: "flat", label: "Flat", plural: "Flats", group: "Residential", rent: true },
  { slug: "plot", label: "Plot", plural: "Plots", group: "Residential", rent: true },
  { slug: "room", label: "Room", plural: "Rooms", group: "Residential", rent: true },
  { slug: "seasonal", label: "Seasonal stay", plural: "Seasonal stays", group: "Residential", rent: true },
  { slug: "office", label: "Office", plural: "Offices", group: "Commercial", rent: true },
  { slug: "shop", label: "Shop", plural: "Shops", group: "Commercial", rent: true },
  { slug: "building", label: "Building", plural: "Buildings", group: "Commercial", rent: true },
  { slug: "warehouse", label: "Warehouse", plural: "Warehouses", group: "Commercial", rent: true },
  { slug: "land", label: "Land", plural: "Agricultural land", group: "Agricultural", rent: true },
  { slug: "farmhouse", label: "Farmhouse", plural: "Farmhouses", group: "Agricultural", rent: true },
];

export const PURPOSES = ["sale", "rent"] as const;
export type Purpose = (typeof PURPOSES)[number];

/** "house-for-sale" → { type, purpose } */
export function parseListingSlug(slug: string): { type: PropType; purpose: Purpose } | undefined {
  const m = slug.match(/^([a-z]+)-for-(sale|rent)$/);
  if (!m) return;
  const type = PROPERTY_TYPES.find((t) => t.slug === m[1]);
  return type ? { type, purpose: m[2] as Purpose } : undefined;
}

/** Deterministic, believable counts so every landing page feels populated. */
export function countFor(city: City, type: PropType, purpose: Purpose) {
  const weight: Record<string, number> = { house: 0.31, flat: 0.14, plot: 0.24, room: 0.03, seasonal: 0.01, office: 0.05, shop: 0.07, building: 0.02, warehouse: 0.02, land: 0.08, farmhouse: 0.03 };
  const rentShare: Record<string, number> = { house: 0.42, flat: 0.55, plot: 0.04, room: 0.9, seasonal: 0.95, office: 0.6, shop: 0.5, building: 0.3, warehouse: 0.55, land: 0.12, farmhouse: 0.35 };
  const base = city.listings * (weight[type.slug] ?? 0.02);
  return Math.max(3, Math.round(base * (purpose === "rent" ? rentShare[type.slug] : 1 - rentShare[type.slug])));
}

export type Society = {
  slug: string;
  name: string;
  city: string; // city slug
  developer: string;
  status: "NOC approved" | "Under process" | "Cantonment";
  phases: string[];
  sizes: string[];
  priceFrom: number;
  possession: string;
  img: string;
  map: string;
  highlights: string[];
};

export const SOCIETIES: Society[] = [
  { slug: "bahria-town-phase-8", name: "Bahria Town Phase 8", city: "rawalpindi", developer: "Bahria Town (Pvt) Ltd", status: "NOC approved", phases: ["Overseas A", "Overseas B", "Sector F", "Usman Block", "Ali Block", "Rafi Block"], sizes: ["5 Marla", "8 Marla", "10 Marla", "1 Kanal"], priceFrom: 6_800_000, possession: "Immediate", img: "/img/locality-bahria.jpg", map: "/img/map-bt8.jpg", highlights: ["Gated, 24/7 security", "Grand Jamia Mosque", "Direct GT Road access"] },
  { slug: "bahria-town-phase-7", name: "Bahria Town Phase 7", city: "rawalpindi", developer: "Bahria Town (Pvt) Ltd", status: "NOC approved", phases: ["Spring North", "Spring South", "Midway Commercial"], sizes: ["7 Marla", "10 Marla", "1 Kanal"], priceFrom: 15_500_000, possession: "Immediate", img: "/img/listing-1.jpg", map: "/img/map-bt8.jpg", highlights: ["Mature community", "Walk to Civic Centre", "Expressway frontage"] },
  { slug: "dha-phase-2", name: "DHA Phase 2", city: "islamabad", developer: "Defence Housing Authority", status: "Cantonment", phases: ["Sector A", "Sector B", "Sector C", "Sector D", "Sector E"], sizes: ["8 Marla", "10 Marla", "1 Kanal", "2 Kanal"], priceFrom: 21_000_000, possession: "Immediate", img: "/img/locality-islamabad.jpg", map: "/img/map-bt8.jpg", highlights: ["Defence-managed", "GT Road and Expressway access", "Commercial boulevards"] },
  { slug: "gulberg-greens", name: "Gulberg Greens", city: "islamabad", developer: "IBECHS", status: "NOC approved", phases: ["Block A", "Block B", "Block C"], sizes: ["1 Kanal", "2 Kanal", "4 Kanal farmhouse"], priceFrom: 28_000_000, possession: "Immediate", img: "/img/project-1.jpg", map: "/img/map-bt8.jpg", highlights: ["Farmhouse living", "Islamabad Expressway", "Low density"] },
  { slug: "b-17", name: "Multi Gardens B-17", city: "islamabad", developer: "MPCHS", status: "NOC approved", phases: ["Block A", "Block C", "Block E", "Block F"], sizes: ["5 Marla", "7 Marla", "10 Marla", "1 Kanal"], priceFrom: 7_200_000, possession: "Partial", img: "/img/project-3.jpg", map: "/img/map-bt8.jpg", highlights: ["CDA approved", "Near M-1 Motorway", "Affordable entry"] },
  { slug: "dha-phase-6", name: "DHA Phase 6", city: "lahore", developer: "Defence Housing Authority", status: "Cantonment", phases: ["Block A", "Block B", "Block C", "Block D", "Block H"], sizes: ["5 Marla", "10 Marla", "1 Kanal", "2 Kanal"], priceFrom: 18_000_000, possession: "Immediate", img: "/img/locality-lahore.jpg", map: "/img/map-bt8.jpg", highlights: ["Raya golf course nearby", "Main boulevard", "Strong resale"] },
  { slug: "bahria-town", name: "Bahria Town Lahore", city: "lahore", developer: "Bahria Town (Pvt) Ltd", status: "NOC approved", phases: ["Sector C", "Sector E", "Jasmine Block", "Talha Block"], sizes: ["5 Marla", "8 Marla", "10 Marla", "1 Kanal"], priceFrom: 9_500_000, possession: "Immediate", img: "/img/listing-3.jpg", map: "/img/map-bt8.jpg", highlights: ["Eiffel Tower landmark", "Theme parks and schools", "Canal Road access"] },
  { slug: "dha-city", name: "DHA City", city: "karachi", developer: "Defence Housing Authority", status: "Cantonment", phases: ["Sector 2", "Sector 3", "Sector 4", "Sector 5"], sizes: ["125 Sq Yd", "250 Sq Yd", "500 Sq Yd"], priceFrom: 5_400_000, possession: "Development", img: "/img/locality-karachi.jpg", map: "/img/map-bt8.jpg", highlights: ["Super Highway", "Master-planned city", "Long-term upside"] },
  { slug: "citi-housing", name: "Citi Housing", city: "faisalabad", developer: "Citi Developers", status: "NOC approved", phases: ["Block A", "Block B", "Executive Block"], sizes: ["5 Marla", "10 Marla", "1 Kanal"], priceFrom: 4_200_000, possession: "Immediate", img: "/img/project-2.jpg", map: "/img/map-bt8.jpg", highlights: ["Gated family community", "Canal Road", "Parks in every block"] },
  { slug: "dha-multan", name: "DHA Multan", city: "multan", developer: "Defence Housing Authority", status: "Cantonment", phases: ["Sector P", "Sector Q", "Sector S"], sizes: ["5 Marla", "10 Marla", "1 Kanal"], priceFrom: 4_800_000, possession: "Partial", img: "/img/listing-4.jpg", map: "/img/map-bt8.jpg", highlights: ["Bahawalpur Road", "Planned infrastructure", "Growing resale"] },
  { slug: "dha-peshawar", name: "DHA Peshawar", city: "peshawar", developer: "Defence Housing Authority", status: "Cantonment", phases: ["Sector 1", "Sector 2", "Sector 3"], sizes: ["5 Marla", "10 Marla", "1 Kanal"], priceFrom: 6_100_000, possession: "Partial", img: "/img/project-tower.jpg", map: "/img/map-bt8.jpg", highlights: ["Motorway interchange", "Secure and planned", "Ready blocks"] },
  { slug: "gwadar-golf-city", name: "Gwadar Golf City", city: "gwadar", developer: "Golf City Developers", status: "Under process", phases: ["Block A", "Block B"], sizes: ["1 Kanal", "2 Kanal"], priceFrom: 1_300_000, possession: "Development", img: "/img/insp-aerial.jpg", map: "/img/map-bt8.jpg", highlights: ["Coastal highway", "Golf-front plots", "Long horizon"] },
];

/** Society slugs are unique within a city (as on zamulk.com: /society/{city}/{slug}). */
export const getSociety = (slug: string, city?: string) => SOCIETIES.find((s) => s.slug === slug && (!city || s.city === city));
export const societyPath = (s: Society) => `/society/${s.city}/${s.slug}`;
export const societiesIn = (city: string) => SOCIETIES.filter((s) => s.city === city);

export function pkrShort(n: number) {
  if (n >= 10_000_000) return `${(n / 10_000_000).toFixed(n % 10_000_000 ? 2 : 0).replace(/\.?0+$/, "")} Cr`;
  if (n >= 100_000) return `${(n / 100_000).toFixed(1).replace(/\.0$/, "")} Lakh`;
  return n.toLocaleString("en-PK");
}
