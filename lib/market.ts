/** Home & construction marketplace, property services, partner network, business listings, auctions and Vision360. */

export type Category = { slug: string; label: string; icon: string; blurb: string };

export const PRODUCT_CATS: Category[] = [
  { slug: "construction", label: "Construction", icon: "Hammer", blurb: "Cement, steel, bricks, tiles and finishing materials." },
  { slug: "furniture", label: "Furniture", icon: "Sofa", blurb: "Living, bedroom, dining and office furniture." },
  { slug: "decore", label: "Décor", icon: "Lamp", blurb: "Lighting, rugs, art and statement pieces." },
  { slug: "bath", label: "Sanitary & bath", icon: "Bath", blurb: "Vanities, fittings, tiles and fixtures." },
  { slug: "accessories", label: "Accessories", icon: "KeyRound", blurb: "Locks, hardware, smart home and finishing touches." },
  { slug: "appliances", label: "Electronics & appliances", icon: "Refrigerator", blurb: "Kitchen, laundry, cooling and home electronics." },
  { slug: "furnishing", label: "Furnishing", icon: "BedDouble", blurb: "Curtains, blinds, bedding and soft furnishing." },
  { slug: "solar", label: "Solar", icon: "Sun", blurb: "Panels, inverters, batteries and net-metering kits." },
];

export type Product = { id: string; cat: string; name: string; vendor: string; city: string; price: number; unit?: string; img: string; rating: number; badge?: string };

export const PRODUCTS: Product[] = [
  { id: "pr1", cat: "construction", name: "Grade 60 deformed steel bars", vendor: "Amreli Steels dealer", city: "Rawalpindi", price: 268_000, unit: "per ton", img: "/img/insp-before.jpg", rating: 4.8, badge: "Verified supplier" },
  { id: "pr2", cat: "construction", name: "Porcelain floor tiles 60×120", vendor: "Master Tiles Gallery", city: "Lahore", price: 2_950, unit: "per sq m", img: "/img/gallery-kitchen.jpg", rating: 4.7 },
  { id: "pr3", cat: "furniture", name: "Walnut 6-seater dining set", vendor: "Interwood Studio", city: "Islamabad", price: 465_000, img: "/img/gallery-dining.jpg", rating: 4.9, badge: "Bestseller" },
  { id: "pr4", cat: "furniture", name: "King bed with upholstered headboard", vendor: "Habitt", city: "Karachi", price: 189_000, img: "/img/gallery-bedroom.jpg", rating: 4.6 },
  { id: "pr5", cat: "decore", name: "Brass pendant lights (set of 3)", vendor: "Lumière Décor", city: "Lahore", price: 58_500, img: "/img/interior-1.jpg", rating: 4.8 },
  { id: "pr6", cat: "decore", name: "Hand-knotted wool rug 8×10", vendor: "Kashan Rugs", city: "Peshawar", price: 142_000, img: "/img/interior-2.jpg", rating: 4.9, badge: "Handmade" },
  { id: "pr7", cat: "bath", name: "Floating vanity with stone top", vendor: "Faisal Sanitary", city: "Rawalpindi", price: 96_000, img: "/img/gallery-terrace.jpg", rating: 4.5 },
  { id: "pr8", cat: "accessories", name: "Smart fingerprint door lock", vendor: "SecureHome", city: "Islamabad", price: 34_900, img: "/img/office-3.jpg", rating: 4.6 },
  { id: "pr9", cat: "appliances", name: "1.5 ton DC inverter AC", vendor: "Haier Experience Store", city: "Lahore", price: 214_000, img: "/img/office-2.jpg", rating: 4.7, badge: "Free install" },
  { id: "pr10", cat: "furnishing", name: "Blackout motorised curtains", vendor: "Drapery House", city: "Karachi", price: 72_000, unit: "per window", img: "/img/interior-1.jpg", rating: 4.5 },
  { id: "pr11", cat: "solar", name: "10 kW hybrid solar system", vendor: "SunPower Pakistan", city: "Islamabad", price: 1_650_000, img: "/img/project-1.jpg", rating: 4.8, badge: "Net-metering ready" },
  { id: "pr12", cat: "solar", name: "Lithium battery 5 kWh", vendor: "Volt Energy", city: "Rawalpindi", price: 385_000, img: "/img/project-3.jpg", rating: 4.6 },
];

export const SERVICE_CATS: Category[] = [
  { slug: "banks", label: "Banks & home finance", icon: "Landmark", blurb: "Compare home loans, Islamic financing and overseas accounts." },
  { slug: "construction", label: "Construction", icon: "HardHat", blurb: "Architects, contractors and grey-structure specialists." },
  { slug: "insurance", label: "Insurance", icon: "ShieldCheck", blurb: "Home, fire and Takaful cover for your property." },
  { slug: "maintenance", label: "Maintenance", icon: "Wrench", blurb: "Plumbing, electrical, painting, AC and pest control." },
];

export type Provider = { id: string; cat: string; name: string; city: string; tagline: string; rating: number; reviews: number; img: string; offer?: string };

export const PROVIDERS: Provider[] = [
  { id: "sv1", cat: "banks", name: "Meezan Bank Easy Home", city: "Nationwide", tagline: "Shariah-compliant home financing up to 25 years", rating: 4.7, reviews: 812, img: "/img/office-1.jpg", offer: "Rate from KIBOR + 2.5%" },
  { id: "sv2", cat: "banks", name: "HBL HomeLoan", city: "Nationwide", tagline: "Buy, build or renovate with flexible tenors", rating: 4.5, reviews: 640, img: "/img/office-2.jpg" },
  { id: "sv3", cat: "banks", name: "Roshan Digital Account", city: "For overseas Pakistanis", tagline: "Invest in property from abroad, fully online", rating: 4.6, reviews: 1290, img: "/img/office-3.jpg", offer: "Open in 48 hours" },
  { id: "sv4", cat: "construction", name: "Gray Structure Co.", city: "Rawalpindi", tagline: "Turnkey and grey-structure construction, fixed-price contracts", rating: 4.8, reviews: 214, img: "/img/insp-before.jpg", offer: "Free site survey" },
  { id: "sv5", cat: "construction", name: "Studio Arkitekt", city: "Islamabad", tagline: "Architecture and interiors for modern family homes", rating: 4.9, reviews: 128, img: "/img/gallery-terrace.jpg" },
  { id: "sv6", cat: "insurance", name: "Adamjee Home Insurance", city: "Nationwide", tagline: "Fire, theft and natural-disaster cover for homes", rating: 4.4, reviews: 356, img: "/img/listing-2.jpg" },
  { id: "sv7", cat: "insurance", name: "Salaam Takaful Home", city: "Nationwide", tagline: "Takaful-based cover for house and contents", rating: 4.5, reviews: 198, img: "/img/listing-4.jpg" },
  { id: "sv8", cat: "maintenance", name: "FixIt Home Services", city: "Rawalpindi / Islamabad", tagline: "Same-day plumbers, electricians and AC technicians", rating: 4.7, reviews: 2140, img: "/img/insp-meter.jpg", offer: "PKR 500 off first visit" },
  { id: "sv9", cat: "maintenance", name: "ShineCoat Painters", city: "Lahore", tagline: "Interior and exterior painting with clean-site guarantee", rating: 4.6, reviews: 410, img: "/img/insp-damp.jpg" },
];

export const NETWORK_CATS: Category[] = [
  { slug: "construction", label: "Construction", icon: "HardHat", blurb: "Builders and contractors in our partner network." },
  { slug: "furniture", label: "Furniture", icon: "Sofa", blurb: "Showrooms offering Zamulk member pricing." },
  { slug: "decore", label: "Décor", icon: "Lamp", blurb: "Interior studios and décor partners." },
  { slug: "accessories", label: "Accessories", icon: "KeyRound", blurb: "Hardware and smart-home partners." },
  { slug: "maintenance", label: "Maintenance", icon: "Wrench", blurb: "Trusted maintenance crews." },
  { slug: "appliances", label: "Electronics", icon: "Refrigerator", blurb: "Appliance brands and authorised dealers." },
  { slug: "furnishing", label: "Furnishing", icon: "BedDouble", blurb: "Soft-furnishing partners." },
];

export type BizKind = "hotels" | "hostels" | "marriage-halls";
export const BIZ_META: Record<BizKind, { title: string; one: string; sub: string; icon: string }> = {
  hotels: { title: "Hotels", one: "Hotel", sub: "Business and family hotels near the societies you’re visiting.", icon: "Hotel" },
  hostels: { title: "Hostels", one: "Hostel", sub: "Student and working-professional hostels with verified facilities.", icon: "BedDouble" },
  "marriage-halls": { title: "Marriage halls", one: "Marriage hall", sub: "Banquet and marquee venues with capacity, menu and parking details.", icon: "PartyPopper" },
};

export type Business = { id: string; kind: BizKind; name: string; city: string; area: string; from: number; unit: string; rating: number; img: string; perks: string[] };

export const BUSINESSES: Business[] = [
  { id: "b1", kind: "hotels", name: "Grand Orchid Suites", city: "Rawalpindi", area: "Bahria Town Phase 7", from: 14_500, unit: "night", rating: 4.6, img: "/img/office-1.jpg", perks: ["Breakfast", "Parking", "Airport pick-up"] },
  { id: "b2", kind: "hotels", name: "Margalla View Hotel", city: "Islamabad", area: "F-7 Markaz", from: 21_000, unit: "night", rating: 4.7, img: "/img/project-tower.jpg", perks: ["Rooftop dining", "Wi-Fi", "Business centre"] },
  { id: "b3", kind: "hotels", name: "Canal Residency", city: "Lahore", area: "Gulberg III", from: 17_800, unit: "night", rating: 4.5, img: "/img/office-3.jpg", perks: ["Pool", "Gym", "Family rooms"] },
  { id: "b4", kind: "hostels", name: "Scholars Hostel", city: "Islamabad", area: "G-10", from: 28_000, unit: "month", rating: 4.4, img: "/img/gallery-bedroom.jpg", perks: ["Meals", "Laundry", "Study rooms"] },
  { id: "b5", kind: "hostels", name: "WorkNest Executive Hostel", city: "Rawalpindi", area: "Saddar", from: 32_000, unit: "month", rating: 4.5, img: "/img/interior-2.jpg", perks: ["Private rooms", "Backup power", "Security"] },
  { id: "b6", kind: "hostels", name: "Ladies Comfort Hostel", city: "Lahore", area: "Johar Town", from: 26_000, unit: "month", rating: 4.6, img: "/img/interior-1.jpg", perks: ["Female staff", "CCTV", "Meals"] },
  { id: "b7", kind: "marriage-halls", name: "Royal Palm Marquee", city: "Rawalpindi", area: "GT Road", from: 2_400, unit: "per head", rating: 4.7, img: "/img/gallery-dining.jpg", perks: ["800 guests", "Valet parking", "Bridal room"] },
  { id: "b8", kind: "marriage-halls", name: "Emerald Banquets", city: "Islamabad", area: "Expressway", from: 3_100, unit: "per head", rating: 4.8, img: "/img/gallery-terrace.jpg", perks: ["1,200 guests", "Lawn + hall", "Live kitchen"] },
  { id: "b9", kind: "marriage-halls", name: "Shalimar Grand Hall", city: "Lahore", area: "Canal Road", from: 2_700, unit: "per head", rating: 4.6, img: "/img/project-2.jpg", perks: ["1,000 guests", "Generator", "Décor packages"] },
];

/** Bids sit close together, so they are written out in full: PKR 1.185 Crore. */
export const bidPrice = (n: number) => (n >= 10_000_000 ? `PKR ${+(n / 10_000_000).toFixed(4)} Crore` : `PKR ${+(n / 100_000).toFixed(2)} Lakh`);

export type LotKind = "house" | "flat" | "plot" | "commercial";
export type Lot = {
  id: string; title: string; place: string; society: string; city: string; img: string; area: string; kind: LotKind; marla: number;
  /** what the bidding started at, the highest offer now, and what the owner hopes for */
  reserve: number; current: number; demand: number;
  bids: number; endsInMin: number; step: number;
  /** Zamulk has seen the papers */
  verified: boolean;
  by: { name: string; as: "Owner" | "Agency" | "Bank"; verified?: boolean };
};

/** Live lots (samples until there is a server). */
export const LOTS: Lot[] = [
  { id: "A-114", title: "10 Marla corner plot", place: "Sector F", society: "Bahria Town Phase 8", city: "Rawalpindi", img: "/img/px/plot-1.webp", area: "10 Marla", kind: "plot", marla: 10, reserve: 11_000_000, current: 11_850_000, demand: 14_200_000, bids: 17, endsInMin: 42, step: 50_000, verified: true, by: { name: "Enclave Properties", as: "Agency", verified: true } },
  { id: "A-115", title: "5 Marla house, ready to move", place: "Usman Block", society: "Bahria Town Phase 8", city: "Rawalpindi", img: "/img/px/house-3.webp", area: "5 Marla", kind: "house", marla: 5, reserve: 15_500_000, current: 16_250_000, demand: 19_000_000, bids: 23, endsInMin: 95, step: 50_000, verified: true, by: { name: "Tariq Mehmood", as: "Owner", verified: true } },
  { id: "A-116", title: "Commercial shop, ground floor", place: "Sector A", society: "DHA Phase 2", city: "Islamabad", img: "/img/px/shop-1.webp", area: "420 sq ft", kind: "commercial", marla: 1.9, reserve: 24_000_000, current: 24_400_000, demand: 29_500_000, bids: 9, endsInMin: 185, step: 100_000, verified: true, by: { name: "Sapphire Estate", as: "Agency", verified: true } },
  { id: "A-117", title: "1 Kanal residential plot", place: "Block A", society: "Gulberg Greens", city: "Islamabad", img: "/img/px/plot-2.webp", area: "1 Kanal", kind: "plot", marla: 20, reserve: 29_000_000, current: 30_100_000, demand: 36_000_000, bids: 12, endsInMin: 300, step: 100_000, verified: true, by: { name: "Grand Associates", as: "Agency", verified: true } },
  { id: "A-118", title: "8 Marla double-storey house", place: "Sector J", society: "DHA Phase 6", city: "Lahore", img: "/img/px/house-7.webp", area: "8 Marla", kind: "house", marla: 8, reserve: 27_000_000, current: 27_650_000, demand: 33_800_000, bids: 14, endsInMin: 68, step: 50_000, verified: true, by: { name: "A bank, through Zamulk", as: "Bank", verified: true } },
  { id: "A-119", title: "2-bed apartment, 7th floor", place: "Tower 3", society: "DHA City", city: "Karachi", img: "/img/px/flat-4.webp", area: "1,150 sq ft", kind: "flat", marla: 5.1, reserve: 13_500_000, current: 13_900_000, demand: 16_400_000, bids: 8, endsInMin: 240, step: 50_000, verified: false, by: { name: "New Homes Marketing", as: "Agency" } },
  { id: "A-120", title: "1 Kanal house with basement", place: "Overseas B", society: "Bahria Town Phase 8", city: "Rawalpindi", img: "/img/px/house-9.webp", area: "1 Kanal", kind: "house", marla: 20, reserve: 41_000_000, current: 42_300_000, demand: 52_000_000, bids: 19, endsInMin: 130, step: 100_000, verified: true, by: { name: "Saima Akhtar", as: "Owner", verified: true } },
  { id: "A-121", title: "4 Marla commercial plot", place: "Main Boulevard", society: "B-17 Multi Gardens", city: "Islamabad", img: "/img/px/plot-3.webp", area: "4 Marla", kind: "commercial", marla: 4, reserve: 18_000_000, current: 18_450_000, demand: 22_500_000, bids: 11, endsInMin: 410, step: 50_000, verified: false, by: { name: "City Star Estate", as: "Agency" } },
  { id: "A-122", title: "5 Marla plot, balloted", place: "Block C", society: "Bahria Town", city: "Lahore", img: "/img/locality-bahria.jpg", area: "5 Marla", kind: "plot", marla: 5, reserve: 6_200_000, current: 6_550_000, demand: 7_900_000, bids: 13, endsInMin: 155, step: 25_000, verified: true, by: { name: "Zenith Links", as: "Agency", verified: true } },
  { id: "A-123", title: "3-bed flat near the park", place: "Block 13", society: "Gulshan-e-Iqbal", city: "Karachi", img: "/img/px/flat-2.webp", area: "1,600 sq ft", kind: "flat", marla: 7.1, reserve: 21_000_000, current: 21_400_000, demand: 25_500_000, bids: 6, endsInMin: 350, step: 50_000, verified: true, by: { name: "Farhan Qureshi", as: "Agency", verified: true } },
  { id: "A-124", title: "5 Marla house, one owner", place: "Block B", society: "Citi Housing", city: "Faisalabad", img: "/img/px/house-12.webp", area: "5 Marla", kind: "house", marla: 5, reserve: 9_800_000, current: 10_150_000, demand: 12_400_000, bids: 7, endsInMin: 215, step: 25_000, verified: false, by: { name: "Nadeem Akram", as: "Owner" } },
  { id: "A-125", title: "Shop on the main road", place: "Main Market", society: "Johar Town", city: "Lahore", img: "/img/px/shop-2.webp", area: "300 sq ft", kind: "commercial", marla: 1.3, reserve: 12_500_000, current: 12_900_000, demand: 15_800_000, bids: 10, endsInMin: 270, step: 50_000, verified: true, by: { name: "Usman Ghani", as: "Agency", verified: true } },
];

export type V360 = { slug: string; title: string; icon: string; tagline: string; points: string[]; img: string };

export const VISION360: V360[] = [
  { slug: "360-virtual-tour", title: "360° virtual tours", icon: "Rotate3d", tagline: "Walk every room from anywhere in the world.", points: ["Shot on site in a single visit", "Room-to-room hotspots", "Shareable link for WhatsApp"], img: "/img/gallery-terrace.jpg" },
  { slug: "360-tour", title: "360° society tours", icon: "Orbit", tagline: "Explore a whole society like you’re there.", points: ["Gates, parks and commercial areas", "Drone and ground views", "Embedded on society pages"], img: "/img/locality-bahria.jpg" },
  { slug: "360-videos", title: "360° videos", icon: "Video", tagline: "Immersive videos buyers can look around in.", points: ["4K 360° capture", "Works on phones and headsets", "Ideal for launches"], img: "/img/project-1.jpg" },
  { slug: "vactual-tour", title: "Live virtual viewings", icon: "Radio", tagline: "A guided video viewing, live with an agent.", points: ["Book a time slot", "Ask questions in real time", "Recording sent afterwards"], img: "/img/gallery-dining.jpg" },
  { slug: "2d-3d-videos", title: "2D & 3D walkthrough videos", icon: "Clapperboard", tagline: "Bring plans to life before the first brick.", points: ["From architect drawings", "Furnished 3D renders", "Perfect for off-plan sales"], img: "/img/project-tower.jpg" },
  { slug: "3d-modeling", title: "3D modelling", icon: "Box", tagline: "Accurate 3D models of homes and projects.", points: ["Exterior and interior", "Material and light studies", "Exports for print and web"], img: "/img/project-3.jpg" },
  { slug: "street-view", title: "Street view", icon: "Footprints", tagline: "Street-level imagery of societies and blocks.", points: ["Every street in a phase", "Updated on schedule", "Pinned to plot numbers"], img: "/img/insp-street.jpg" },
  { slug: "map-making", title: "Society map making", icon: "Map", tagline: "Clean, accurate maps for societies and developers.", points: ["Phase, block and plot level", "Print and interactive versions", "Kept current with ballots"], img: "/img/map-bt8.jpg" },
  { slug: "gis", title: "GIS & surveying", icon: "Layers", tagline: "Geo-referenced data for planning and sales.", points: ["Boundary digitisation", "Drone photogrammetry", "Land-use analysis"], img: "/img/insp-aerial.jpg" },
  { slug: "digital-marketing", title: "Digital marketing", icon: "Megaphone", tagline: "Campaigns that fill viewings, not just inboxes.", points: ["Meta and Google campaigns", "WhatsApp lead flows", "Reporting by project"], img: "/img/office-1.jpg" },
  { slug: "telecom", title: "Telecom & connectivity", icon: "RadioTower", tagline: "Fibre and network planning for new societies.", points: ["Network design", "Tower and fibre siting", "Vendor coordination"], img: "/img/office-2.jpg" },
];

export const getV360 = (slug: string) => VISION360.find((v) => v.slug === slug);
