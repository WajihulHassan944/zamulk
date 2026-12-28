import type { Group } from "./kinds";

export type WantedRequest = {
  id: string;
  initials: string;
  tint: string;
  purpose: "BUY" | "RENT";
  title: string;
  /** city slug, for the board's filters */
  city: string;
  kind: Group;
  budget: string;
  place: string;
  tags: string[];
  ago: string;
  responses: number;
  flag?: { text: string; tone: "urgent" | "overseas" };
  mine?: boolean;
};

export const requests: WantedRequest[] = [
  { id: "r1", initials: "AH", tint: "#a78bfa", purpose: "BUY", title: "10 Marla house in Bahria Town Ph 8", city: "rawalpindi", kind: "homes", budget: "PKR 1.8 – 2.2 Crore", place: "Bahria Town Ph 8, Rwp", tags: ["Corner", "Park facing", "Gas"], ago: "2h ago", responses: 5 },
  { id: "r2", initials: "SK", tint: "#f472b6", purpose: "BUY", title: "7–10 Marla house in DHA Islamabad", city: "islamabad", kind: "homes", budget: "PKR 2.0 – 2.8 Crore", place: "DHA Islamabad", tags: ["New construction", "Gas", "Near mosque"], ago: "3h ago", responses: 8, flag: { text: "Urgent · moving next month", tone: "urgent" } },
  { id: "r3", initials: "MA", tint: "#60a5fa", purpose: "RENT", title: "2–3 bed apartment in Gulberg", city: "islamabad", kind: "homes", budget: "PKR 70,000 – 1.2 Lakh / month", place: "Gulberg, Islamabad", tags: ["Furnished", "Lift", "Parking"], ago: "4h ago", responses: 6 },
  { id: "r4", initials: "FA", tint: "#818cf8", purpose: "BUY", title: "1 Kanal house in Bahria Town", city: "rawalpindi", kind: "homes", budget: "PKR 5.0 – 6.5 Crore", place: "Bahria Town, Rwp", tags: ["Double unit", "Corner", "Park facing"], ago: "5h ago", responses: 11, flag: { text: "Overseas buyer · Dubai", tone: "overseas" } },
  { id: "r5", initials: "ZS", tint: "#fbbf24", purpose: "BUY", title: "5 Marla house in Park View City", city: "islamabad", kind: "homes", budget: "PKR 1.00 – 1.35 Crore", place: "Park View City, Isb", tags: ["Ready to move", "Gas", "School nearby"], ago: "6h ago", responses: 4 },
  { id: "r6", initials: "NT", tint: "#34d399", purpose: "RENT", title: "House for rent in Bahria Town Ph 8", city: "rawalpindi", kind: "homes", budget: "PKR 1.5 – 2.0 Lakh / month", place: "Bahria Town Ph 8, Rwp", tags: ["10 Marla+", "Family only", "Parking"], ago: "8h ago", responses: 7 },
  { id: "r7", initials: "RA", tint: "#f87171", purpose: "BUY", title: "Commercial plot in Gulberg", city: "islamabad", kind: "plots", budget: "PKR 6.0 – 8.0 Crore", place: "Gulberg, Islamabad", tags: ["Main road", "High footfall", "Corner"], ago: "9h ago", responses: 4 },
  { id: "r8", initials: "HB", tint: "#fb923c", purpose: "BUY", title: "8–10 Marla house in DHA Phase 2", city: "islamabad", kind: "homes", budget: "PKR 2.2 – 3.0 Crore", place: "DHA Phase 2, Isb", tags: ["Modern design", "Gas", "Near market"], ago: "10h ago", responses: 9 },
  { id: "r9", initials: "IM", tint: "#38bdf8", purpose: "BUY", title: "Apartment in Skyline Heights", city: "islamabad", kind: "homes", budget: "PKR 1.5 – 2.2 Crore", place: "Gulberg Greens, Isb", tags: ["2–3 Bed", "Higher floor", "Corner unit"], ago: "12h ago", responses: 6, flag: { text: "Overseas buyer · UK", tone: "overseas" } },
  { id: "r10", initials: "TK", tint: "#a78bfa", purpose: "BUY", title: "5 Marla house in Johar Town", city: "lahore", kind: "homes", budget: "PKR 1.4 – 1.8 Crore", place: "Johar Town, Lahore", tags: ["Ready to move", "Gas"], ago: "3h ago", responses: 7 },
  { id: "r11", initials: "SN", tint: "#60a5fa", purpose: "RENT", title: "3 bed flat in Clifton", city: "karachi", kind: "homes", budget: "PKR 1.2 – 1.6 Lakh / month", place: "Clifton, Karachi", tags: ["Lift", "Parking", "Family only"], ago: "5h ago", responses: 5 },
  { id: "r12", initials: "WA", tint: "#34d399", purpose: "BUY", title: "10 Marla plot in Bahria Town Lahore", city: "lahore", kind: "plots", budget: "PKR 80 Lakh – 1.1 Crore", place: "Bahria Town, Lahore", tags: ["Corner", "Possession"], ago: "7h ago", responses: 9 },
  { id: "r13", initials: "UF", tint: "#fbbf24", purpose: "RENT", title: "Shop on the main road in Gulberg", city: "lahore", kind: "commercial", budget: "PKR 1.5 – 2.5 Lakh / month", place: "Gulberg, Lahore", tags: ["Ground floor", "Parking"], ago: "9h ago", responses: 3 },
  { id: "r14", initials: "BH", tint: "#f472b6", purpose: "BUY", title: "240 sq yd house in DHA Phase 8", city: "karachi", kind: "homes", budget: "PKR 5.5 – 7.0 Crore", place: "DHA Phase 8, Karachi", tags: ["West open", "New construction"], ago: "11h ago", responses: 6 },
  { id: "r15", initials: "JR", tint: "#fb923c", purpose: "BUY", title: "5 Marla plot in Citi Housing", city: "faisalabad", kind: "plots", budget: "PKR 35 – 50 Lakh", place: "Citi Housing, Faisalabad", tags: ["Near park"], ago: "14h ago", responses: 4 },
];
