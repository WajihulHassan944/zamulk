export type ProjectStatus = "Launching" | "Under construction" | "Ready to move";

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
  downPct: number;
  years: number;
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
    img: "/img/project-1.jpg",
    from: 12_500_000,
    units: ["5, 8, 10 Marla plots", "2–3 bed apartments"],
    progress: 12,
    noc: "CDA approved",
    downPct: 20,
    years: 3,
    plans: [
      { unit: "10 Marla plot", price: 12_500_000 },
      { unit: "8 Marla plot", price: 9_800_000 },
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
    img: "/img/project-2.jpg",
    from: 18_500_000,
    units: ["2, 3 & 4 bed apartments", "Penthouses"],
    progress: 68,
    noc: "RDA approved",
    downPct: 25,
    years: 3,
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
    img: "/img/project-3.jpg",
    from: 21_000_000,
    units: ["10 Marla villas", "4–5 bed"],
    progress: 100,
    noc: "LDA approved",
    downPct: 30,
    years: 2,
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
    img: "/img/project-tower.jpg",
    from: 14_500_000,
    units: ["1–3 bed apartments", "Sky villas"],
    progress: 6,
    noc: "CDA approved",
    downPct: 20,
    years: 3,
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
    img: "/img/listing-2.jpg",
    from: 32_000_000,
    units: ["1 Kanal villas", "5–6 bed"],
    progress: 41,
    noc: "RDA approved",
    downPct: 30,
    years: 2,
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
    img: "/img/locality-bahria.jpg",
    from: 6_500_000,
    units: ["5 & 10 Marla plots", "Commercial"],
    progress: 100,
    noc: "RDA approved",
    downPct: 25,
    years: 1,
    plans: [
      { unit: "5 Marla plot", price: 6_500_000 },
      { unit: "10 Marla plot", price: 11_800_000 },
    ],
  },
];
