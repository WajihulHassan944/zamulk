export type ProjectStatus = "Launching" | "Under construction" | "Ready to move";

/** 0 means ready now. */
export type KeysYear = 0 | 2027 | 2028 | 2029;

export const PROJECT_TYPES = ["Plots", "Apartments", "Villas", "Shops"] as const;
export type ProjectType = (typeof PROJECT_TYPES)[number];

export type Project = {
  id: string;
  name: string;
  developer: string;
  devMark: string; // short monogram for the developer badge
  city: string;
  location: string;
  status: ProjectStatus;
  featured?: boolean;
  img: string;
  from: number; // PKR
  units: string[];
  progress: number; // %
  noc: string;
  /** false while the authority has not issued the NOC yet */
  approved: boolean;
  types: ProjectType[];
  /** bedrooms on offer; empty for plots and shops */
  beds: number[];
  downPct: number;
  years: number;
  /** When the developer expects to hand over keys. Illustrative until developers confirm their dates. */
  keys: { year: KeysYear; label: string };
  plans: { unit: string; price: number }[];
};

export const projects: Project[] = [
  {
    id: "parkview-city-2",
    name: "Park View Enclave Phase 2",
    developer: "Park View Developers",
    devMark: "PV",
    city: "Islamabad",
    location: "Zone-G, Islamabad",
    status: "Launching",
    featured: true,
    img: "/img/projects/park-view.webp",
    from: 12_500_000,
    units: ["10 Marla plots", "2 bed apartments"],
    progress: 12,
    noc: "CDA approved",
    approved: true,
    types: ["Plots", "Apartments"],
    beds: [2],
    downPct: 20,
    years: 3,
    keys: { year: 2029, label: "Dec 2029" },
    plans: [
      { unit: "10 Marla plot", price: 12_500_000 },
      { unit: "2 bed apartment", price: 14_200_000 },
    ],
  },
  {
    id: "faisal-hills-residences",
    name: "Faisal Hills Residences",
    developer: "Zarar Developers",
    devMark: "ZD",
    city: "Islamabad",
    location: "Faisal Hills, Islamabad",
    status: "Under construction",
    img: "/img/projects/faisal-hills.webp",
    from: 18_500_000,
    units: ["2, 3 & 4 bed apartments", "Penthouses"],
    progress: 68,
    noc: "RDA approved",
    approved: true,
    types: ["Apartments"],
    beds: [2, 3, 4],
    downPct: 25,
    years: 3,
    keys: { year: 2027, label: "Dec 2027" },
    plans: [
      { unit: "2 bed apartment", price: 18_500_000 },
      { unit: "3 bed apartment", price: 26_000_000 },
      { unit: "Penthouse", price: 58_000_000 },
    ],
  },
  {
    id: "dha-valley-homes",
    name: "DHA Valley Homes",
    developer: "Orchard Group",
    devMark: "OG",
    city: "Lahore",
    location: "DHA Phase 5, Lahore",
    status: "Ready to move",
    img: "/img/projects/dha-valley.webp",
    from: 21_000_000,
    units: ["10 Marla villas", "4–5 bed"],
    progress: 100,
    noc: "LDA approved",
    approved: true,
    types: ["Villas"],
    beds: [4, 5],
    downPct: 30,
    years: 2,
    keys: { year: 0, label: "Ready now" },
    plans: [
      { unit: "10 Marla villa", price: 21_000_000 },
      { unit: "1 Kanal villa", price: 39_000_000 },
    ],
  },
  {
    id: "zamulk-heights",
    name: "Skyline Heights",
    developer: "Skyline Estates",
    devMark: "SE",
    city: "Islamabad",
    location: "Gulberg Greens, Islamabad",
    status: "Launching",
    img: "/img/projects/skyline.webp",
    from: 14_500_000,
    units: ["1–3 bed apartments", "Sky villas"],
    progress: 6,
    noc: "CDA approved",
    approved: true,
    types: ["Apartments"],
    beds: [1, 2, 3],
    downPct: 20,
    years: 3,
    keys: { year: 2029, label: "Dec 2029" },
    plans: [
      { unit: "2 bed apartment", price: 14_500_000 },
      { unit: "3 bed apartment", price: 21_500_000 },
    ],
  },
  {
    id: "bahria-orchard-villas",
    name: "Orchard Villas, Phase 8",
    developer: "Orchard Group",
    devMark: "OG",
    city: "Rawalpindi",
    location: "Bahria Town Phase 8, Rawalpindi",
    status: "Under construction",
    img: "/img/projects/orchard-villas.webp",
    from: 32_000_000,
    units: ["1 Kanal villas", "5–6 bed"],
    progress: 41,
    noc: "RDA approved",
    approved: true,
    types: ["Villas"],
    beds: [5, 6],
    downPct: 30,
    years: 2,
    keys: { year: 2028, label: "Dec 2028" },
    plans: [{ unit: "1 Kanal villa", price: 32_000_000 }],
  },
  {
    id: "capital-greens",
    name: "Capital Greens",
    developer: "Capital Smart Builders",
    devMark: "CS",
    city: "Rawalpindi",
    location: "Chakri Road, Rawalpindi",
    status: "Ready to move",
    img: "/img/projects/capital-greens.webp",
    from: 6_500_000,
    units: ["5 & 10 Marla plots", "Commercial"],
    progress: 100,
    noc: "RDA approved",
    approved: true,
    types: ["Plots", "Shops"],
    beds: [],
    downPct: 25,
    years: 1,
    keys: { year: 0, label: "Ready now" },
    plans: [
      { unit: "5 Marla plot", price: 6_500_000 },
      { unit: "10 Marla plot", price: 11_800_000 },
    ],
  },
  {
    id: "zaiton-gardens-apartments",
    name: "Zaiton Gardens Apartments",
    developer: "Ravi Builders",
    devMark: "RB",
    city: "Lahore",
    location: "Johar Town, Lahore",
    status: "Under construction",
    img: "/img/project-2.jpg",
    from: 9_800_000,
    units: ["1, 2 & 3 bed apartments", "Shops"],
    progress: 52,
    noc: "LDA approved",
    approved: true,
    types: ["Apartments", "Shops"],
    beds: [1, 2, 3],
    downPct: 20,
    years: 3,
    keys: { year: 2028, label: "Jun 2028" },
    plans: [
      { unit: "1 bed apartment", price: 9_800_000 },
      { unit: "2 bed apartment", price: 14_900_000 },
      { unit: "3 bed apartment", price: 21_000_000 },
    ],
  },
  {
    id: "sahil-tower",
    name: "Sahil Tower",
    developer: "Sahil Developers",
    devMark: "SD",
    city: "Karachi",
    location: "Clifton, Karachi",
    status: "Under construction",
    img: "/img/project-tower.jpg",
    from: 24_000_000,
    units: ["2, 3 & 4 bed apartments"],
    progress: 35,
    noc: "SBCA approved",
    approved: true,
    types: ["Apartments"],
    beds: [2, 3, 4],
    downPct: 25,
    years: 3,
    keys: { year: 2028, label: "Dec 2028" },
    plans: [
      { unit: "2 bed apartment", price: 24_000_000 },
      { unit: "3 bed apartment", price: 36_500_000 },
      { unit: "4 bed apartment", price: 52_000_000 },
    ],
  },
  {
    id: "chenab-greens",
    name: "Chenab Greens",
    developer: "Ravi Builders",
    devMark: "RB",
    city: "Faisalabad",
    location: "Sargodha Road, Faisalabad",
    status: "Ready to move",
    img: "/img/project-1.jpg",
    from: 3_200_000,
    units: ["3, 5 & 10 Marla plots"],
    progress: 100,
    noc: "FDA approved",
    approved: true,
    types: ["Plots"],
    beds: [],
    downPct: 30,
    years: 1,
    keys: { year: 0, label: "Ready now" },
    plans: [
      { unit: "3 Marla plot", price: 3_200_000 },
      { unit: "5 Marla plot", price: 5_100_000 },
      { unit: "10 Marla plot", price: 9_600_000 },
    ],
  },
  {
    id: "kiran-meadows",
    name: "Kiran Meadows",
    developer: "Sahil Developers",
    devMark: "SD",
    city: "Karachi",
    location: "Scheme 33, Karachi",
    status: "Launching",
    img: "/img/project-3.jpg",
    from: 5_400_000,
    units: ["120 & 240 sq yd plots", "Villas"],
    progress: 3,
    noc: "SBCA approval pending",
    approved: false,
    types: ["Plots", "Villas"],
    beds: [3, 4],
    downPct: 20,
    years: 4,
    keys: { year: 2029, label: "Dec 2029" },
    plans: [
      { unit: "120 sq yd plot", price: 5_400_000 },
      { unit: "240 sq yd plot", price: 10_200_000 },
      { unit: "120 sq yd villa", price: 17_800_000 },
    ],
  },
];

export const getProject = (id: string) => projects.find((p) => p.id === id);
export const projectPath = (p: Pick<Project, "id">) => `/projects/${p.id}`;
/** The page of whoever is building it: every project they have. */
export const developerPath = (name: string) => `/developers/${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;

/** First year of instalments on every plan shown on the site. */
export const PLAN_START = 2027;

/** Down payment on booking, then equal monthly instalments for the length of the plan. */
export function planOf(p: Project, price = p.from) {
  const down = (price * p.downPct) / 100;
  const months = p.years * 12;
  return { price, down, months, monthly: (price - down) / months };
}

/** PKR 2.78 Lakh, PKR 1.25 Crore */
export function pkr(n: number) {
  const trim = (v: number) => v.toFixed(2).replace(/\.?0+$/, "");
  if (n >= 9_995_000) return `PKR ${trim(n / 10_000_000)} Crore`;
  if (n >= 100_000) return `PKR ${trim(n / 100_000)} Lakh`;
  return `PKR ${Math.round(n).toLocaleString("en-PK")}`;
}

/** What our advisor says about each project, shown on its page and in the planner. */
export const PROJECT_NOTES: Record<string, string> = {
  "parkview-city-2": "Early in the launch, so prices are at their lowest. Possession is a few years away; buy here for growth, not rent.",
  "faisal-hills-residences": "Construction is moving on schedule and the motorway access helps resale. A solid middle-of-the-road pick.",
  "dha-valley-homes": "Already built, so you can rent it out as soon as you have the keys. You pay more upfront for that certainty.",
  "zamulk-heights": "Small launch with a short, clean plan. Good for a first investment if you want monthly payments you won’t feel.",
  "bahria-orchard-villas": "Bigger ticket, but villas here have held value through every slowdown. Plan for the 30% down payment.",
  "capital-greens": "A low entry point close to the ring road. Short plan, so monthly payments are higher than they look.",
  "zaiton-gardens-apartments": "Close to the university and the expo centre, so one bed flats here rent quickly. Ask for a unit on a higher floor.",
  "sahil-tower": "A costlier address, but flats near the sea are easy to resell. Compare the maintenance charges before you book.",
  "chenab-greens": "The lowest price on this page and ready to build on. The plan is one year, so keep the full amount within reach.",
  "kiran-meadows": "The approval is still pending. Wait for the NOC before you book, whatever discount is offered.",
};
