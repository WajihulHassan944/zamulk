export type Need = "buy" | "rent" | "sell" | "overseas";

export type Broker = {
  id: string;
  name: string;
  /** empty until an agent who has not been checked yet adds one */
  photo: string;
  /** Zamulk has seen their CNIC, licence and office */
  verified: boolean;
  city: string;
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
  { id: "ali", name: "Ali Raza", photo: "/img/broker-4.jpg", verified: true, city: "rawalpindi", agency: "Enclave Properties", rating: 4.9, reviews: 248, deals: 14, replyMins: 8, langs: ["Urdu", "English"], areas: ["bt8", "gulberg"], needs: ["buy", "sell"], budget: [1, 4], highlight: "Sold 14 homes in Phase 8 this year" },
  { id: "sara", name: "Sara Khan", photo: "/img/broker-2.jpg", verified: true, city: "rawalpindi", agency: "Sapphire Estate", rating: 4.8, reviews: 190, deals: 11, replyMins: 10, langs: ["Urdu", "English", "Punjabi"], areas: ["bt8", "dha"], needs: ["buy", "rent", "overseas"], budget: [0.8, 3], highlight: "Knows 10 and 20 Marla homes well" },
  { id: "imran", name: "Imran Malik", photo: "/img/broker-3.jpg", verified: true, city: "rawalpindi", agency: "Grand Associates", rating: 4.9, reviews: 311, deals: 22, replyMins: 12, langs: ["Urdu", "English"], areas: ["bt8", "parkview", "dha"], needs: ["buy", "sell", "overseas"], budget: [2, 10], highlight: "12 years in Bahria Town" },
  { id: "hamza", name: "Hamza Saeed", photo: "/img/broker-1.jpg", verified: true, city: "islamabad", agency: "Enclave Properties", rating: 4.8, reviews: 176, deals: 9, replyMins: 7, langs: ["Urdu", "English", "Pashto"], areas: ["gulberg", "parkview"], needs: ["rent", "buy"], budget: [0.5, 2.5], highlight: "Fastest replies in Gulberg" },
  { id: "ayesha", name: "Ayesha Tariq", photo: "/img/broker-5.jpg", verified: true, city: "islamabad", agency: "Zenith Links", rating: 4.7, reviews: 142, deals: 8, replyMins: 9, langs: ["Urdu", "English"], areas: ["dha", "gulberg"], needs: ["rent", "overseas"], budget: [0.3, 2], highlight: "Helps over 40 buyers abroad" },
  { id: "hassan", name: "Hassan Ahmed", photo: "/img/broker-6.jpg", verified: true, city: "islamabad", agency: "Capital Realtors", rating: 4.9, reviews: 176, deals: 16, replyMins: 11, langs: ["Urdu", "Punjabi"], areas: ["parkview", "bt8"], needs: ["sell", "buy"], budget: [1.5, 6], highlight: "Top seller in Park View" },
  { id: "usman", name: "Usman Ghani", photo: "/img/avatar-1.jpg", verified: true, city: "lahore", agency: "Grand Associates", rating: 4.8, reviews: 164, deals: 13, replyMins: 9, langs: ["Urdu", "English", "Punjabi"], areas: ["lhr-dha", "lhr-gulberg"], needs: ["buy", "sell", "overseas"], budget: [2, 12], highlight: "Sold 13 homes in DHA this year" },
  { id: "nida", name: "Nida Farooq", photo: "/img/avatar-2.jpg", verified: true, city: "lahore", agency: "Zenith Links", rating: 4.7, reviews: 121, deals: 10, replyMins: 8, langs: ["Urdu", "English"], areas: ["lhr-bahria", "lhr-johar"], needs: ["buy", "rent"], budget: [0.8, 4], highlight: "Family homes in Bahria Town" },
  { id: "farhan", name: "Farhan Qureshi", photo: "/img/review-agent.jpg", verified: true, city: "karachi", agency: "Sapphire Estate", rating: 4.8, reviews: 203, deals: 17, replyMins: 10, langs: ["Urdu", "English", "Sindhi"], areas: ["khi-dha", "khi-clifton"], needs: ["buy", "sell", "overseas"], budget: [3, 15], highlight: "Knows every phase of DHA" },
  { id: "danish", name: "Danish Rauf", photo: "/img/review-overseas.jpg", verified: true, city: "karachi", agency: "Enclave Properties", rating: 4.7, reviews: 97, deals: 7, replyMins: 13, langs: ["Urdu", "English"], areas: ["khi-gulshan", "khi-clifton"], needs: ["rent", "buy"], budget: [0.6, 5], highlight: "Flats in Clifton and Gulshan" },
  { id: "rukhsana", name: "Rukhsana Baig", photo: "/img/review-agency.jpg", verified: true, city: "faisalabad", agency: "Al-Hafiz Properties", rating: 4.6, reviews: 88, deals: 8, replyMins: 14, langs: ["Urdu", "Punjabi"], areas: ["fsd-citi"], needs: ["buy", "sell"], budget: [0.3, 3], highlight: "Citi Housing since it opened" },

  { id: "kashif", name: "Kashif Mehmood", photo: "", verified: false, city: "rawalpindi", agency: "Metro Property Point", rating: 0, reviews: 0, deals: 0, replyMins: 25, langs: ["Urdu", "Punjabi"], areas: ["bt8", "bt7"], needs: ["buy", "rent"], budget: [0.5, 3], highlight: "New on Zamulk" },
  { id: "waqas", name: "Waqas Butt", photo: "", verified: false, city: "islamabad", agency: "City Star Estate", rating: 0, reviews: 0, deals: 0, replyMins: 30, langs: ["Urdu"], areas: ["b17", "e11"], needs: ["buy", "sell"], budget: [0.5, 4], highlight: "New on Zamulk" },
  { id: "saad", name: "Saad Iqbal", photo: "", verified: false, city: "lahore", agency: "City Star Estate", rating: 0, reviews: 0, deals: 0, replyMins: 22, langs: ["Urdu", "English"], areas: ["lhr-johar", "lhr-bahria"], needs: ["rent", "buy"], budget: [0.4, 3], highlight: "New on Zamulk" },
  { id: "mahnoor", name: "Mahnoor Ali", photo: "", verified: false, city: "karachi", agency: "New Homes Marketing", rating: 0, reviews: 0, deals: 0, replyMins: 28, langs: ["Urdu", "Sindhi"], areas: ["khi-gulshan"], needs: ["rent", "sell"], budget: [0.4, 4], highlight: "New on Zamulk" },
  { id: "adnan", name: "Adnan Shah", photo: "", verified: false, city: "faisalabad", agency: "Metro Property Point", rating: 0, reviews: 0, deals: 0, replyMins: 35, langs: ["Urdu", "Punjabi"], areas: ["fsd-citi"], needs: ["buy"], budget: [0.2, 2], highlight: "New on Zamulk" },
];

export const AREAS: { id: string; label: string; city: string }[] = [
  { id: "bt8", label: "Bahria Town Phase 8", city: "rawalpindi" },
  { id: "bt7", label: "Bahria Town Phase 7", city: "rawalpindi" },
  { id: "dha", label: "DHA Islamabad", city: "islamabad" },
  { id: "gulberg", label: "Gulberg Greens", city: "islamabad" },
  { id: "parkview", label: "Park View City", city: "islamabad" },
  { id: "e11", label: "E-11", city: "islamabad" },
  { id: "b17", label: "B-17", city: "islamabad" },
  { id: "blue", label: "Blue Area", city: "islamabad" },
  { id: "lhr-dha", label: "DHA Lahore", city: "lahore" },
  { id: "lhr-bahria", label: "Bahria Town Lahore", city: "lahore" },
  { id: "lhr-gulberg", label: "Gulberg Lahore", city: "lahore" },
  { id: "lhr-johar", label: "Johar Town", city: "lahore" },
  { id: "khi-dha", label: "DHA Karachi", city: "karachi" },
  { id: "khi-clifton", label: "Clifton", city: "karachi" },
  { id: "khi-gulshan", label: "Gulshan-e-Iqbal", city: "karachi" },
  { id: "fsd-citi", label: "Citi Housing", city: "faisalabad" },
];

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
  /** empty for agencies that have not been checked yet */
  logo: string;
  verified: boolean;
  office: string;
  rating: number;
  reviews: number;
  /** ids from AREAS */
  areas: string[];
  replyMins: number;
  listings: number;
  confirmed: number;
  team: number;
};

export const agencies: Agency[] = [
  { name: "Enclave Properties", logo: "/img/agencies/premium-estate.png", verified: true, office: "/img/office-1.jpg", rating: 4.9, reviews: 312, areas: ["bt8", "dha", "gulberg", "khi-clifton", "khi-gulshan"], replyMins: 8, listings: 120, confirmed: 98, team: 12 },
  { name: "Sapphire Estate", logo: "/img/agencies/apex-properties.png", verified: true, office: "/img/office-2.jpg", rating: 4.8, reviews: 276, areas: ["dha", "bt8", "parkview", "khi-dha", "khi-clifton"], replyMins: 11, listings: 98, confirmed: 97, team: 8 },
  { name: "Grand Associates", logo: "/img/agencies/capital-realtors.png", verified: true, office: "/img/office-3.jpg", rating: 4.9, reviews: 421, areas: ["bt8", "gulberg", "dha", "lhr-dha", "lhr-gulberg"], replyMins: 9, listings: 204, confirmed: 99, team: 18 },
  { name: "Zenith Links", logo: "/img/agencies/zenith-links.png", verified: true, office: "/img/office-2.jpg", rating: 4.8, reviews: 190, areas: ["lhr-bahria", "lhr-johar", "gulberg"], replyMins: 14, listings: 86, confirmed: 95, team: 6 },
  { name: "Al-Hafiz Properties", logo: "/img/agencies/bahria-associates.png", verified: true, office: "/img/office-3.jpg", rating: 4.7, reviews: 176, areas: ["fsd-citi", "bt8", "bt7"], replyMins: 16, listings: 120, confirmed: 94, team: 9 },
  { name: "Capital Realtors", logo: "/img/agencies/capital-homes.svg", verified: true, office: "/img/office-1.jpg", rating: 4.9, reviews: 301, areas: ["blue", "e11", "b17", "parkview"], replyMins: 10, listings: 140, confirmed: 96, team: 11 },
  { name: "Metro Property Point", logo: "", verified: false, office: "", rating: 0, reviews: 0, areas: ["bt8", "bt7", "fsd-citi"], replyMins: 30, listings: 14, confirmed: 0, team: 2 },
  { name: "City Star Estate", logo: "", verified: false, office: "", rating: 0, reviews: 0, areas: ["b17", "e11", "lhr-johar"], replyMins: 26, listings: 11, confirmed: 0, team: 2 },
  { name: "New Homes Marketing", logo: "", verified: false, office: "", rating: 0, reviews: 0, areas: ["khi-gulshan"], replyMins: 28, listings: 9, confirmed: 0, team: 1 },
];

const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Agents and agencies share one address shape: /agents/sara-khan, /agents/sapphire-estate */
export const agentPath = (b: Broker) => `/agents/${slug(b.name)}`;
export const agencyPath = (a: Agency) => `/agents/${slug(a.name)}`;
export const getAgent = (key: string) => brokers.find((b) => slug(b.name) === key);
export const getAgency = (key: string) => agencies.find((a) => slug(a.name) === key);
export const agencyOf = (b: Broker) => agencies.find((a) => a.name === b.agency)!;
export const teamOf = (a: Agency) => brokers.filter((b) => b.agency === a.name);
export const agencyCovers = (a: Agency, area: string) => a.areas.includes(area) || teamOf(a).some((b) => b.areas.includes(area));
/** An agency's areas, with the chosen one (or the chosen city's) first so a filtered card always shows why it is there. */
export const areasFor = (a: Agency, area = "", city = "") => {
  const score = (id: string) => (id === area ? 2 : AREAS.find((x) => x.id === id)?.city === city ? 1 : 0);
  return [...a.areas].sort((x, y) => score(y) - score(x)).map(areaLabel);
};
/** The person to talk to about a listing: someone from its agency, in its city when there is one. */
export const agentFor = (l: { agency: string; city: string }) => {
  const team = brokers.filter((b) => b.agency === l.agency);
  return team.find((b) => b.city === l.city.toLowerCase()) ?? team[0] ?? brokers[0];
};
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
  "lhr-dha": ["DHA Phase 6", "DHA Phase 5", "DHA Phase 8"],
  "lhr-gulberg": ["Gulberg III", "Gulberg II"],
  "lhr-bahria": ["Jasmine Block", "Overseas B", "Talha Block"],
  "lhr-johar": ["Johar Town, Block H", "Johar Town, Block F2"],
  "khi-dha": ["DHA Phase 8", "DHA Phase 6", "DHA Phase 5"],
  "khi-clifton": ["Clifton Block 5", "Clifton Block 2"],
  "khi-gulshan": ["Gulshan Block 13-D", "Gulshan Block 5"],
  "fsd-citi": ["Executive Block", "Citi Housing, Block A"],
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
