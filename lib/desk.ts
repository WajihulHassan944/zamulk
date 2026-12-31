/** Demo data for the Broker Desk CRM (agency: Enclave Properties, Bahria Town Phase 8). */

import type { Message } from "./messages";

export type Member = { id: string; name: string; role: "Owner" | "Manager" | "Agent"; photo: string; deals: number; replyMins: number; leads: number };
export const TEAM: Member[] = [
  { id: "ali", name: "Ali Raza", role: "Owner", photo: "/img/broker-4.jpg", deals: 6, replyMins: 8, leads: 18 },
  { id: "sara", name: "Sara Khan", role: "Manager", photo: "/img/broker-2.jpg", deals: 4, replyMins: 10, leads: 15 },
  { id: "hamza", name: "Hamza Saeed", role: "Agent", photo: "/img/broker-1.jpg", deals: 3, replyMins: 12, leads: 13 },
  { id: "ayesha", name: "Ayesha Tariq", role: "Agent", photo: "/img/broker-5.jpg", deals: 1, replyMins: 15, leads: 10 },
];
export const member = (id: string) => TEAM.find((m) => m.id === id)!;

export type RegStatus = "Available" | "Booked" | "Sold" | "Rented";
export type RegItem = {
  id: string;
  name: string;
  type: "House" | "Plot" | "Flat" | "Commercial";
  purpose: "Sale" | "Rent";
  society: string;
  phase: string;
  sector: string;
  block: string;
  plot: string;
  area: string;
  price: number;
  owner: string;
  ownerPhone: string;
  status: RegStatus;
  agent: string;
  img: string;
  confirmedDays: number;
  published: boolean;
};

export const REGISTER: RegItem[] = [
  { id: "P-1042", name: "10 Marla House", type: "House", purpose: "Sale", society: "Bahria Town", phase: "Phase 8", sector: "Overseas A", block: "Block A", plot: "214", area: "10 Marla", price: 18_500_000, owner: "Khalid Mehmood", ownerPhone: "+92 300 •••• 412", status: "Available", agent: "ali", img: "/img/listing-1.jpg", confirmedDays: 0, published: true },
  { id: "P-1043", name: "1 Kanal House", type: "House", purpose: "Sale", society: "Bahria Town", phase: "Phase 8", sector: "Sector F", block: "Block B", plot: "77", area: "1 Kanal", price: 65_000_000, owner: "Nadia Hussain", ownerPhone: "+92 333 •••• 908", status: "Available", agent: "sara", img: "/img/listing-2.jpg", confirmedDays: 2, published: true },
  { id: "P-1044", name: "5 Marla House", type: "House", purpose: "Sale", society: "Bahria Town", phase: "Phase 8", sector: "Ali Block", block: "Block C", plot: "1190", area: "5 Marla", price: 11_000_000, owner: "Tariq Aziz", ownerPhone: "+92 321 •••• 117", status: "Booked", agent: "hamza", img: "/img/listing-3.jpg", confirmedDays: 9, published: true },
  { id: "P-1045", name: "10 Marla Plot", type: "Plot", purpose: "Sale", society: "Bahria Town", phase: "Phase 8", sector: "Sector E", block: "Block A", plot: "36", area: "10 Marla", price: 12_500_000, owner: "Imran Qureshi", ownerPhone: "+92 345 •••• 330", status: "Available", agent: "ali", img: "/img/locality-bahria.jpg", confirmedDays: 11, published: true },
  { id: "P-1046", name: "1 Kanal Villa", type: "House", purpose: "Sale", society: "Bahria Town", phase: "Phase 8", sector: "Sector P", block: "Block B", plot: "18", area: "1 Kanal", price: 47_500_000, owner: "Saima Akhtar", ownerPhone: "+92 300 •••• 561", status: "Sold", agent: "sara", img: "/img/listing-4.jpg", confirmedDays: 14, published: false },
  { id: "P-1047", name: "2 Bed Apartment", type: "Flat", purpose: "Rent", society: "Bahria Town", phase: "Phase 8", sector: "Bahria Heights", block: "Tower 2", plot: "1204", area: "1,150 sq ft", price: 95_000, owner: "Faisal Javed", ownerPhone: "+92 312 •••• 884", status: "Available", agent: "ayesha", img: "/img/project-2.jpg", confirmedDays: 1, published: true },
  { id: "P-1048", name: "8 Marla House", type: "House", purpose: "Sale", society: "Bahria Town", phase: "Phase 8", sector: "Usman Block", block: "Block A", plot: "402", area: "8 Marla", price: 15_800_000, owner: "Rehana Bibi", ownerPhone: "+92 301 •••• 245", status: "Available", agent: "hamza", img: "/img/project-3.jpg", confirmedDays: 8, published: true },
  { id: "P-1049", name: "Commercial Shop", type: "Commercial", purpose: "Rent", society: "Bahria Town", phase: "Phase 8", sector: "Business District", block: "Block D", plot: "C-14", area: "4 Marla", price: 180_000, owner: "Asad Malik", ownerPhone: "+92 333 •••• 019", status: "Rented", agent: "ali", img: "/img/office-2.jpg", confirmedDays: 20, published: false },
  { id: "P-1050", name: "10 Marla House", type: "House", purpose: "Rent", society: "Bahria Town", phase: "Phase 7", sector: "Sector D", block: "Block B", plot: "90", area: "10 Marla", price: 140_000, owner: "Zubair Khan", ownerPhone: "+92 300 •••• 776", status: "Available", agent: "ayesha", img: "/img/interior-1.jpg", confirmedDays: 10, published: true },
  { id: "P-1051", name: "1 Kanal Plot", type: "Plot", purpose: "Sale", society: "DHA", phase: "Phase 2", sector: "Sector J", block: "Block A", plot: "511", area: "1 Kanal", price: 31_000_000, owner: "Hina Shah", ownerPhone: "+92 322 •••• 650", status: "Available", agent: "sara", img: "/img/locality-islamabad.jpg", confirmedDays: 3, published: true },
  { id: "P-1052", name: "5 Marla Plot", type: "Plot", purpose: "Sale", society: "Bahria Town", phase: "Phase 8", sector: "Sector N", block: "Block C", plot: "1442", area: "5 Marla", price: 5_600_000, owner: "Kamran Ali", ownerPhone: "+92 345 •••• 228", status: "Available", agent: "hamza", img: "/img/hero-villa.jpg", confirmedDays: 12, published: true },
  { id: "P-1053", name: "12 Marla House", type: "House", purpose: "Sale", society: "Bahria Town", phase: "Phase 8", sector: "Overseas A", block: "Block B", plot: "301", area: "12 Marla", price: 24_500_000, owner: "Shazia Pervaiz", ownerPhone: "+92 300 •••• 903", status: "Booked", agent: "ali", img: "/img/inspection-house.jpg", confirmedDays: 5, published: true },
];

export const STAGES = ["New", "Contacted", "Viewing", "Offer", "Closed"] as const;
export type Stage = (typeof STAGES)[number];
export type Lead = {
  id: string;
  name: string;
  phone: string;
  source: "WhatsApp" | "Zamulk" | "Walk-in" | "Facebook" | "Wanted";
  need: string;
  budget: string;
  stage: Stage;
  agent: string;
  hot?: boolean;
  last: string;
  property?: string;
  note?: string;
};

export const LEADS: Lead[] = [
  { id: "L-301", name: "Usman Baig", phone: "+92 300 •••• 214", source: "WhatsApp", need: "10 Marla house, Phase 8", budget: "1.7 – 2.0 Cr", stage: "New", agent: "ali", hot: true, last: "4 min ago", property: "P-1042", note: "Wants a corner plot near the mosque. Can visit this evening." },
  { id: "L-302", name: "Ayesha Noor", phone: "+92 333 •••• 902", source: "Zamulk", need: "2 bed flat on rent", budget: "90K – 1 Lakh / month", stage: "New", agent: "ayesha", last: "18 min ago", property: "P-1047" },
  { id: "L-303", name: "Bilal Ahmed", phone: "+92 321 •••• 455", source: "Wanted", need: "Plot, Sector P or N", budget: "50 – 60 Lakh", stage: "New", agent: "hamza", last: "1 h ago", property: "P-1052" },
  { id: "L-304", name: "Kamran Sheikh", phone: "+92 345 •••• 118", source: "WhatsApp", need: "1 Kanal, Sector F", budget: "6 – 6.5 Cr", stage: "Contacted", agent: "sara", hot: true, last: "2 h ago", property: "P-1043" },
  { id: "L-305", name: "Mehwish Ali", phone: "+92 312 •••• 671", source: "Facebook", need: "5 Marla house", budget: "1 – 1.2 Cr", stage: "Contacted", agent: "hamza", last: "5 h ago", property: "P-1044" },
  { id: "L-306", name: "Hira Tahir", phone: "+92 300 •••• 349", source: "Zamulk", need: "8 Marla, Usman Block", budget: "1.5 – 1.6 Cr", stage: "Viewing", agent: "hamza", last: "Today 5:30 PM", property: "P-1048" },
  { id: "L-307", name: "Fahad Raza", phone: "+92 333 •••• 287", source: "Walk-in", need: "12 Marla, Overseas A", budget: "2.3 – 2.5 Cr", stage: "Viewing", agent: "ali", last: "Tomorrow 11:00 AM", property: "P-1053" },
  { id: "L-308", name: "Sana Iqbal", phone: "+92 345 •••• 552", source: "WhatsApp", need: "10 Marla rental, Phase 7", budget: "1.3 – 1.4 Lakh / month", stage: "Offer", agent: "ayesha", hot: true, last: "Offer PKR 1.35 Lakh", property: "P-1050" },
  { id: "L-309", name: "Zain Abbas", phone: "+92 321 •••• 730", source: "Zamulk", need: "1 Kanal plot, DHA 2", budget: "3 – 3.2 Cr", stage: "Offer", agent: "sara", last: "Offer PKR 3.05 Cr", property: "P-1051" },
  { id: "L-310", name: "Rabia Khalid", phone: "+92 300 •••• 815", source: "WhatsApp", need: "1 Kanal villa", budget: "4.5 – 5 Cr", stage: "Closed", agent: "sara", last: "Closed 2 Dec", property: "P-1046" },
  { id: "L-312", name: "Haroon Sheikh", phone: "+92 321 •••• 640", source: "WhatsApp", need: "1 Kanal, Phase 7", budget: "6 – 7.5 Cr", stage: "New", agent: "sara", hot: true, last: "26 min ago", property: "P-1043" },
  { id: "L-313", name: "Sadia Malik", phone: "+92 300 •••• 128", source: "Facebook", need: "10 Marla, Overseas A", budget: "1.6 – 1.9 Cr", stage: "New", agent: "ayesha", last: "41 min ago", property: "P-1042" },
  { id: "L-314", name: "Imran Qureshi", phone: "+92 333 •••• 771", source: "Zamulk", need: "5 Marla, Phase 7", budget: "1 – 1.2 Cr", stage: "Contacted", agent: "hamza", last: "1 h ago", property: "P-1044" },
  { id: "L-315", name: "Zubair Khan", phone: "+92 345 •••• 309", source: "Wanted", need: "1 Kanal plot, DHA 2", budget: "2.8 – 3.2 Cr", stage: "Contacted", agent: "ali", last: "3 h ago", property: "P-1051" },
  { id: "L-316", name: "Nida Rehman", phone: "+92 312 •••• 486", source: "WhatsApp", need: "10 Marla plot, Sector E", budget: "1.1 – 1.3 Cr", stage: "Viewing", agent: "ayesha", last: "Tue 4:00 PM", property: "P-1045" },
  { id: "L-317", name: "Asad Mahmood", phone: "+92 300 •••• 932", source: "Walk-in", need: "10 Marla, Phase 8", budget: "1.8 – 1.9 Cr", stage: "Offer", agent: "hamza", last: "Offer PKR 1.82 Cr", property: "P-1042" },
  { id: "L-318", name: "Areeba Saeed", phone: "+92 333 •••• 215", source: "Facebook", need: "8 Marla, Usman Block", budget: "1.45 – 1.55 Cr", stage: "Closed", agent: "ayesha", last: "Closed 5 Dec", property: "P-1048" },
  { id: "L-311", name: "Omar Farooq", phone: "+92 333 •••• 064", source: "Walk-in", need: "Shop on rent", budget: "1.8 Lakh / month", stage: "Closed", agent: "ali", last: "Closed 28 Nov", property: "P-1049" },
];

export type DealStatus = "Paid" | "Pending" | "Due";
export type Deal = {
  id: string;
  title: string;
  place: string;
  img: string;
  client: string;
  value: number;
  /** Sale: % of price. Rent: % of one month's rent. */
  rate: number;
  kind: "Sale" | "Rent";
  agent: string;
  /** Agent's share of the commission, in %. The agency keeps the rest after any co-broker. */
  split: number;
  cobroker: number;
  status: DealStatus;
  date: string;
  /** Month the commission is booked in; empty while the deal is still in progress. */
  month?: "2026-12" | "2026-11";
  /** 0 Token · 1 Agreement · 2 Documents & NOC · 3 Transfer · 4 Commission paid */
  step: number;
  property?: string;
};
export const DEAL_STEPS = ["Token received", "Agreement signed", "Documents & NOC", "Transfer", "Commission paid"] as const;
export const DEALS: Deal[] = [
  { id: "D-96", title: "1 Kanal Villa", place: "Phase 8, Sector P", img: "/img/hero-villa.jpg", client: "Rabia Khalid", value: 47_500_000, rate: 1, kind: "Sale", agent: "sara", split: 60, cobroker: 0, status: "Paid", date: "8 Dec", month: "2026-12", step: 4, property: "P-1046" },
  { id: "D-95", title: "10 Marla House", place: "Phase 8, Overseas A", img: "/img/listing-1.jpg", client: "Asad Mahmood", value: 18_500_000, rate: 1, kind: "Sale", agent: "hamza", split: 60, cobroker: 0, status: "Paid", date: "7 Dec", month: "2026-12", step: 4, property: "P-1042" },
  { id: "D-94", title: "5 Marla House", place: "Phase 8, Ali Block", img: "/img/listing-3.jpg", client: "Mehwish Ali", value: 11_000_000, rate: 1, kind: "Sale", agent: "hamza", split: 60, cobroker: 0, status: "Due", date: "6 Dec", month: "2026-12", step: 3, property: "P-1044" },
  { id: "D-93", title: "8 Marla House", place: "Phase 8, Usman Block", img: "/img/listing-2.jpg", client: "Areeba Saeed", value: 15_000_000, rate: 1, kind: "Sale", agent: "ayesha", split: 60, cobroker: 0, status: "Paid", date: "5 Dec", month: "2026-12", step: 4, property: "P-1048" },
  { id: "D-92", title: "10 Marla House (rent)", place: "Phase 7, Sector D", img: "/img/listing-4.jpg", client: "Sana Iqbal", value: 135_000, rate: 100, kind: "Rent", agent: "ayesha", split: 50, cobroker: 0, status: "Pending", date: "4 Dec", month: "2026-12", step: 3, property: "P-1050" },
  { id: "D-91", title: "Shop (rent)", place: "Phase 7, Civic Centre", img: "/img/office-2.jpg", client: "Kashif Iqbal", value: 170_000, rate: 50, kind: "Rent", agent: "ali", split: 50, cobroker: 20, status: "Pending", date: "2 Dec", month: "2026-12", step: 3 },
  { id: "D-90", title: "Shop (rent)", place: "Phase 7, Civic Centre", img: "/img/office-2.jpg", client: "Omar Farooq", value: 180_000, rate: 100, kind: "Rent", agent: "ali", split: 50, cobroker: 0, status: "Paid", date: "28 Nov", month: "2026-11", step: 4, property: "P-1049" },
  { id: "D-89", title: "1 Kanal Plot", place: "DHA Phase 2, Sector J", img: "/img/hero-villa.jpg", client: "Zubair Ahmed", value: 32_000_000, rate: 1, kind: "Sale", agent: "sara", split: 60, cobroker: 0, status: "Paid", date: "21 Nov", month: "2026-11", step: 4 },
  { id: "D-88", title: "10 Marla House", place: "Phase 8, Sector F", img: "/img/listing-1.jpg", client: "Nida Qureshi", value: 19_000_000, rate: 1, kind: "Sale", agent: "ali", split: 60, cobroker: 0, status: "Paid", date: "14 Nov", month: "2026-11", step: 4 },
  { id: "D-87", title: "2 Bed Apartment (rent)", place: "Bahria Heights", img: "/img/listing-3.jpg", client: "Usman Siddiqi", value: 150_000, rate: 100, kind: "Rent", agent: "ayesha", split: 50, cobroker: 0, status: "Paid", date: "6 Nov", month: "2026-11", step: 4 },
  { id: "D-98", title: "12 Marla House", place: "Phase 8, Overseas A", img: "/img/listing-4.jpg", client: "Fahad Raza", value: 24_500_000, rate: 1, kind: "Sale", agent: "ali", split: 60, cobroker: 0, status: "Pending", date: "Transfer 14 Dec", step: 1, property: "P-1053" },
  { id: "D-97", title: "1 Kanal Plot", place: "DHA Phase 2, Sector A", img: "/img/listing-2.jpg", client: "Zain Abbas", value: 30_500_000, rate: 1, kind: "Sale", agent: "sara", split: 60, cobroker: 10, status: "Pending", date: "Token 9 Dec", step: 0, property: "P-1051" },
];
/** Total commission on a deal. */
export const commissionOf = (d: Pick<Deal, "value" | "rate">) => (d.value * d.rate) / 100;
/** Agent, co-broker and agency amounts for a deal. */
export function splitOf(d: Pick<Deal, "value" | "rate" | "split" | "cobroker">) {
  const total = commissionOf(d);
  const cobroker = (total * d.cobroker) / 100;
  const agent = ((total - cobroker) * d.split) / 100;
  return { total, cobroker, agent, agency: total - cobroker - agent };
}

export const AGENDA = [
  { time: "11:00 AM", kind: "Viewing", title: "12 Marla, Overseas A", who: "Fahad Raza", agent: "ali" },
  { time: "2:30 PM", kind: "Follow-up", title: "Call about the 1 Kanal offer", who: "Kamran Sheikh", agent: "sara" },
  { time: "4:00 PM", kind: "Viewing", title: "2 bed flat, Bahria Heights", who: "Ayesha Noor", agent: "ayesha" },
  { time: "5:30 PM", kind: "Viewing", title: "8 Marla, Usman Block", who: "Hira Tahir", agent: "hamza" },
  { time: "6:15 PM", kind: "Follow-up", title: "Send payment plan on WhatsApp", who: "Usman Baig", agent: "ali" },
];

export const WA_FEED = [
  { name: "Usman Baig", msg: "Is the 10 Marla in Overseas A still available? Can I visit at 6?", ago: "4m", property: "P-1042" },
  { name: "Ayesha Noor", msg: "Please share more photos of the kitchen.", ago: "18m", property: "P-1047" },
  { name: "Bilal Ahmed", msg: "Any 5 Marla plot in Sector N under 60 lac?", ago: "1h", property: "P-1052" },
  { name: "Kamran Sheikh", msg: "Final price for the Sector F house?", ago: "2h", property: "P-1043" },
];

/** Daily commission (PKR thousands) for the month-to-date area chart. */
export const COMMISSION_DAILY = [12, 18, 9, 24, 30, 22, 41, 38, 26, 52, 47, 35, 61, 58, 44, 70, 66, 52, 84, 79, 63, 92, 88, 74, 101, 96, 112, 120, 108, 126];

export const fmtPKR = (n: number) => "PKR " + Math.round(n).toLocaleString("en-IN");
export const fmtShort = (n: number) => (n >= 10_000_000 ? `${(n / 10_000_000).toFixed(2).replace(/\.?0+$/, "")} Cr` : n >= 100_000 ? `${(n / 100_000).toFixed(2).replace(/\.?0+$/, "")} Lakh` : `${Math.round(n / 1000)}K`);
export const regById = (id?: string) => REGISTER.find((r) => r.id === id);

/** How the example leads started, minutes before now. */
export const leadTalk = (l: Lead, now: number): Message[] => {
  const n = /^(\d+) (min|h) ago/.exec(l.last);
  const at = now - (n ? Number(n[1]) * (n[2] === "h" ? 60 : 1) : 26 * 60) * 60_000;
  const need = l.need.replace(/^./, (c) => (/\d/.test(c) ? c : c.toLowerCase()));
  return [
    { at: l.stage === "New" ? at : at - 55 * 60_000, from: "buyer", text: `Assalam o Alaikum. I am looking for: ${need}. My budget is ${l.budget}.`, via: l.source === "WhatsApp" ? "WhatsApp" : undefined },
    ...(l.stage === "New" ? [] : [{ at: at - 50 * 60_000, from: "seller" as const, text: `Wa alaikum assalam, ${l.name.split(" ")[0]}. I have a few in that range. When would you like to see them?` }, { at, from: "buyer" as const, text: "This week suits me. Please share the photos first." }]),
  ];
};
