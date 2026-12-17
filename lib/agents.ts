export type Need = "buy" | "rent" | "sell" | "overseas";

export type Broker = {
  id: string;
  name: string;
  photo: string;
  agency: string;
  rating: number;
  reviews: number;
  deals: number;
  replyMins: number;
  langs: string[];
  areas: string[];
  needs: Need[];
  budget: [number, number]; // PKR crore range they usually work in
  highlight: string;
};

export const brokers: Broker[] = [
  { id: "ali", name: "Ali Raza", photo: "/img/broker-4.jpg", agency: "Enclave Properties", rating: 4.9, reviews: 248, deals: 14, replyMins: 8, langs: ["Urdu", "English"], areas: ["bt8", "gulberg"], needs: ["buy", "sell"], budget: [1, 4], highlight: "Sold 14 homes in Phase 8 this year" },
  { id: "sara", name: "Sara Khan", photo: "/img/broker-2.jpg", agency: "Sapphire Estate", rating: 4.8, reviews: 190, deals: 11, replyMins: 10, langs: ["Urdu", "English", "Punjabi"], areas: ["bt8", "dha"], needs: ["buy", "rent", "overseas"], budget: [0.8, 3], highlight: "Knows 10 and 20 Marla homes well" },
  { id: "imran", name: "Imran Malik", photo: "/img/broker-3.jpg", agency: "Grand Associates", rating: 4.9, reviews: 311, deals: 22, replyMins: 12, langs: ["Urdu", "English"], areas: ["bt8", "parkview", "dha"], needs: ["buy", "sell", "overseas"], budget: [2, 10], highlight: "12 years in Bahria Town" },
  { id: "hamza", name: "Hamza Saeed", photo: "/img/broker-1.jpg", agency: "Enclave Properties", rating: 4.8, reviews: 176, deals: 9, replyMins: 7, langs: ["Urdu", "English", "Pashto"], areas: ["gulberg", "parkview"], needs: ["rent", "buy"], budget: [0.5, 2.5], highlight: "Fastest replies in Gulberg" },
  { id: "ayesha", name: "Ayesha Tariq", photo: "/img/broker-5.jpg", agency: "Zenith Links", rating: 4.7, reviews: 142, deals: 8, replyMins: 9, langs: ["Urdu", "English"], areas: ["dha", "gulberg"], needs: ["rent", "overseas"], budget: [0.3, 2], highlight: "Helps over 40 buyers abroad" },
  { id: "hassan", name: "Hassan Ahmed", photo: "/img/broker-6.jpg", agency: "Capital Realtors", rating: 4.9, reviews: 176, deals: 16, replyMins: 11, langs: ["Urdu", "Punjabi"], areas: ["parkview", "bt8"], needs: ["sell", "buy"], budget: [1.5, 6], highlight: "Top seller in Park View" },
];

export const AREAS = [
  { id: "bt8", label: "Bahria Town Ph 8" },
  { id: "dha", label: "DHA Islamabad" },
  { id: "gulberg", label: "Gulberg" },
  { id: "parkview", label: "Park View" },
] as const;

export const NEEDS: { id: Need; label: string }[] = [
  { id: "buy", label: "Buy a home" },
  { id: "rent", label: "Rent" },
  { id: "sell", label: "Sell my property" },
  { id: "overseas", label: "Overseas help" },
];

export const areaLabel = (id: string) => AREAS.find((a) => a.id === id)?.label ?? id;
export const LANGS = [...new Set(brokers.flatMap((b) => b.langs))];
export const firstName = (b: Broker) => b.name.split(" ")[0];

export type Wish = { need: Need; area: string; /** PKR crore */ budget: number; lang: string };

const WORKS_ON: Record<Need, string> = { buy: "buyers", rent: "tenants", sell: "sellers", overseas: "overseas buyers" };

/**
 * How well an agent suits what the visitor asked for, with a plain reason to show under the portrait.
 * Rentals have no budget in the sentence, so budget only counts for the other three.
 */
export function suits(b: Broker, w: Wish) {
  const [lo, hi] = b.budget;
  const misses: string[] = [];
  if (!b.needs.includes(w.need)) misses.push(`Works mostly with ${WORKS_ON[b.needs[0]]}`);
  if (!b.areas.includes(w.area)) misses.push(`Works mainly in ${areaLabel(b.areas[0])}`);
  if (!b.langs.includes(w.lang)) misses.push(`Speaks ${b.langs.join(" and ")}`);
  if (w.need !== "rent" && (w.budget < lo || w.budget > hi)) misses.push(w.budget < lo ? `Usually homes from ${croreText(lo)}` : `Usually homes up to ${croreText(hi)}`);
  // Most highlights are about the agent's main area, so elsewhere say something that is still true
  const fits = w.area === b.areas[0] ? b.highlight : `Closed ${b.deals} deals this year`;
  return { misses, reason: misses[0] ?? fits, score: -misses.length * 100 + b.deals + (20 - b.replyMins) + b.rating };
}

export const croreText = (cr: number) => (cr < 1 ? `${Math.round(cr * 100)} Lakh` : `${cr} Crore`);

export type Agency = {
  name: string;
  logo: string;
  office: string;
  rating: number;
  reviews: number;
  areas: string[];
  replyMins: number;
  listings: number;
  confirmed: number;
  team: number;
};

export const agencies: Agency[] = [
  { name: "Enclave Properties", logo: "/img/agencies/premium-estate.png", office: "/img/office-1.jpg", rating: 4.9, reviews: 312, areas: ["Bahria Town", "DHA", "Gulberg"], replyMins: 8, listings: 120, confirmed: 98, team: 12 },
  { name: "Sapphire Estate", logo: "/img/agencies/apex-properties.png", office: "/img/office-2.jpg", rating: 4.8, reviews: 276, areas: ["DHA Islamabad", "Bahria Town", "Park View"], replyMins: 11, listings: 98, confirmed: 97, team: 8 },
  { name: "Grand Associates", logo: "/img/agencies/capital-realtors.png", office: "/img/office-3.jpg", rating: 4.9, reviews: 421, areas: ["Gulberg", "Bahria Town", "F-6 / F-7"], replyMins: 9, listings: 204, confirmed: 99, team: 18 },
  { name: "Zenith Links", logo: "/img/agencies/zenith-links.png", office: "/img/office-2.jpg", rating: 4.8, reviews: 190, areas: ["DHA Lahore", "Gulberg"], replyMins: 14, listings: 86, confirmed: 95, team: 6 },
  { name: "Bahria Associates", logo: "/img/agencies/bahria-associates.png", office: "/img/office-3.jpg", rating: 4.7, reviews: 176, areas: ["Bahria Town", "Phase 7–8"], replyMins: 16, listings: 120, confirmed: 94, team: 9 },
  { name: "Capital Realtors", logo: "/img/agencies/capital-homes.svg", office: "/img/office-1.jpg", rating: 4.9, reviews: 301, areas: ["Blue Area", "E-11", "B-17"], replyMins: 10, listings: 140, confirmed: 96, team: 11 },
];

const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Agents and agencies share one address shape: /agents/sara-khan, /agents/sapphire-estate */
export const agentPath = (b: Broker) => `/agents/${slug(b.name)}`;
export const agencyPath = (a: Agency) => `/agents/${slug(a.name)}`;
export const getAgent = (key: string) => brokers.find((b) => slug(b.name) === key);
export const getAgency = (key: string) => agencies.find((a) => slug(a.name) === key);
export const agencyOf = (b: Broker) => agencies.find((a) => a.name === b.agency)!;
export const teamOf = (a: Agency) => brokers.filter((b) => b.agency === a.name);
const COVERS: Record<string, RegExp> = { bt8: /Bahria/, dha: /DHA/, gulberg: /Gulberg/, parkview: /Park View/ };
export const agencyCovers = (a: Agency, area: string) => a.areas.some((x) => COVERS[area].test(x)) || teamOf(a).some((b) => b.areas.includes(area));
/** An agency's areas, with the chosen one first so a filtered card always shows why it is there. */
export const areasFor = (a: Agency, area?: string) => (area && COVERS[area] ? [areaLabel(area), ...a.areas.filter((x) => !COVERS[area].test(x))] : a.areas);
export const profileSlugs = [...brokers, ...agencies].map((x) => slug(x.name));

export type Sold = { title: string; place: string; price: number; month: string; days: number; img: string };

const SOLD_HOMES: [string, string][] = [
  ["10 Marla house", "/img/listing-1.jpg"],
  ["1 Kanal villa", "/img/listing-2.jpg"],
  ["5 Marla house", "/img/inspection-house.jpg"],
  ["10 Marla corner house", "/img/listing-3.jpg"],
  ["2 bed apartment", "/img/project-2.jpg"],
  ["8 Marla house", "/img/route-sell.jpg"],
  ["1 Kanal house", "/img/listing-4.jpg"],
  ["10 Marla new house", "/img/hero-villa.jpg"],
];
const STREETS: Record<string, string[]> = {
  bt8: ["Overseas A", "Sector F", "Usman Block", "Rafi Block", "Ali Block"],
  dha: ["DHA Phase 2", "DHA Phase 5", "DHA Valley"],
  gulberg: ["Block A, Gulberg", "Block D, Gulberg", "Gulberg Greens"],
  parkview: ["Executive Block", "Overseas Block", "Park View, Block H"],
};
const MONTHS = ["Jan", "Mar", "Apr", "May", "Jul", "Aug", "Oct", "Nov"];

/** The most recent homes each agent sold this year, oldest first. Sample records until Broker Desk supplies real ones. */
export function soldBy(b: Broker): Sold[] {
  const n = brokers.findIndex((x) => x.id === b.id);
  const [lo, hi] = b.budget;
  return MONTHS.map((month, i) => {
    const [title, img] = SOLD_HOMES[(i + n * 3) % SOLD_HOMES.length];
    const area = b.areas[i % b.areas.length];
    const size = /Kanal/.test(title) ? 0.85 : /10 Marla/.test(title) ? 0.5 : /8 Marla/.test(title) ? 0.38 : 0.16;
    return {
      title,
      img,
      month,
      place: STREETS[area][(i + n) % STREETS[area].length],
      price: Math.round((lo + (hi - lo) * size * (0.86 + ((i * 7 + n) % 5) * 0.05)) * 100) * 100_000,
      days: 12 + ((i * 17 + n * 11) % 38),
    };
  });
}

export type Review = { who: string; did: string; text: string };

export const REVIEWS: Record<string, Review[]> = {
  ali: [
    { who: "Bilal Hussain", did: "Bought in Overseas A", text: "Ali told us which two houses had damp before we even visited. Saved us a lot of weekends." },
    { who: "Nadia Iqbal", did: "Sold in Sector F", text: "He called after every visit, even when the answer was no. We sold in five weeks." },
  ],
  sara: [
    { who: "Usman Farooq", did: "Bought from Dubai", text: "I bought without flying in. Sara sent videos of every room and sat with us for the transfer." },
    { who: "Hina Aslam", did: "Rented in DHA Phase 2", text: "She showed us four homes and never pushed. The rent was exactly what the listing said." },
  ],
  imran: [
    { who: "Tariq Mehmood", did: "Bought in Rafi Block", text: "He knows every street in Phase 8. He talked us out of the wrong plot and into the right one." },
    { who: "Saima Javed", did: "Sold in Park View", text: "Clear about his fee from the first call, and it did not change at the end." },
  ],
  hamza: [
    { who: "Asad Khan", did: "Rented in Gulberg Greens", text: "Replied at ten at night and we had the keys by Friday." },
    { who: "Maryam Shah", did: "Bought in Block D, Gulberg", text: "He explained every charge in Pashto to my father. That meant a lot to us." },
  ],
  ayesha: [
    { who: "Omar Siddiqui", did: "Bought from London", text: "Everything was on one WhatsApp thread: papers, photos, dates. No chasing." },
    { who: "Rabia Noor", did: "Rented in DHA Phase 5", text: "She checked the gas and water herself before we signed." },
  ],
  hassan: [
    { who: "Kamran Yousaf", did: "Sold in Executive Block", text: "Good photos, a fair price and three serious buyers in the first week." },
    { who: "Zainab Riaz", did: "Bought in Overseas Block", text: "He waited while we thought about it for a month. No pressure at all." },
  ],
};
