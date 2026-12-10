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
  { id: "ali", name: "Ali Raza", photo: "/img/broker-4.jpg", agency: "Enclave Properties", rating: 4.9, reviews: 248, deals: 14, replyMins: 8, langs: ["Urdu", "English"], areas: ["bt8", "gulberg"], needs: ["buy", "sell"], budget: [1, 4], highlight: "Closed 14 deals in Ph 8 this year" },
  { id: "sara", name: "Sara Khan", photo: "/img/broker-2.jpg", agency: "Sapphire Estate", rating: 4.8, reviews: 190, deals: 11, replyMins: 10, langs: ["Urdu", "English", "Punjabi"], areas: ["bt8", "dha"], needs: ["buy", "rent", "overseas"], budget: [0.8, 3], highlight: "Specialist in 10–20 Marla homes" },
  { id: "imran", name: "Imran Malik", photo: "/img/broker-3.jpg", agency: "Grand Associates", rating: 4.9, reviews: 311, deals: 22, replyMins: 12, langs: ["Urdu", "English"], areas: ["bt8", "parkview", "dha"], needs: ["buy", "sell", "overseas"], budget: [2, 10], highlight: "12+ years in Bahria Town" },
  { id: "hamza", name: "Hamza Saeed", photo: "/img/broker-1.jpg", agency: "Enclave Properties", rating: 4.8, reviews: 176, deals: 9, replyMins: 7, langs: ["Urdu", "English", "Pashto"], areas: ["gulberg", "parkview"], needs: ["rent", "buy"], budget: [0.5, 2.5], highlight: "Fastest replies in Gulberg" },
  { id: "ayesha", name: "Ayesha Tariq", photo: "/img/broker-5.jpg", agency: "Zenith Links", rating: 4.7, reviews: 142, deals: 8, replyMins: 9, langs: ["Urdu", "English"], areas: ["dha", "gulberg"], needs: ["rent", "overseas"], budget: [0.3, 2], highlight: "Handles 40+ overseas clients" },
  { id: "hassan", name: "Hassan Ahmed", photo: "/img/broker-6.jpg", agency: "Capital Realtors", rating: 4.9, reviews: 176, deals: 16, replyMins: 11, langs: ["Urdu", "Punjabi"], areas: ["parkview", "bt8"], needs: ["sell", "buy"], budget: [1.5, 6], highlight: "Top seller, Park View City" },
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

/** Simple, explainable match score (0–99): need, area, budget fit, reply speed, rating. */
export function matchScore(b: Broker, need: Need, area: string, budgetCr: number) {
  const [lo, hi] = b.budget;
  const mid = (lo + hi) / 2;
  const half = (hi - lo) / 2;
  const budgetFit =
    budgetCr >= lo && budgetCr <= hi ? 10 - (Math.abs(budgetCr - mid) / half) * 4 : Math.max(0, 5 - Math.min(Math.abs(budgetCr - lo), Math.abs(budgetCr - hi)) * 4);
  const s =
    44 +
    (b.needs.includes(need) ? 16 : 0) +
    (b.areas.includes(area) ? 16 : 0) +
    budgetFit +
    Math.max(0, 6 - b.replyMins / 2.5) +
    (b.rating - 4.5) * 10;
  return Math.max(40, Math.min(99, Math.round(s)));
}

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
  { name: "Zenith Links", logo: "/img/agencies/zenith-links.png", office: "/img/interior-1.jpg", rating: 4.8, reviews: 190, areas: ["DHA Lahore", "Gulberg"], replyMins: 14, listings: 86, confirmed: 95, team: 6 },
  { name: "Bahria Associates", logo: "/img/agencies/bahria-associates.png", office: "/img/interior-2.jpg", rating: 4.7, reviews: 176, areas: ["Bahria Town", "Phase 7–8"], replyMins: 16, listings: 120, confirmed: 94, team: 9 },
  { name: "Capital Realtors", logo: "/img/agencies/capital-realtors.png", office: "/img/gallery-dining.jpg", rating: 4.9, reviews: 301, areas: ["Blue Area", "E-11", "B-17"], replyMins: 10, listings: 140, confirmed: 96, team: 11 },
];
