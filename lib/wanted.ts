export type WantedRequest = {
  id: string;
  initials: string;
  tint: string;
  purpose: "BUY" | "RENT";
  title: string;
  budget: string;
  place: string;
  tags: string[];
  ago: string;
  responses: number;
  flag?: { text: string; tone: "urgent" | "overseas" };
  mine?: boolean;
};

export const requests: WantedRequest[] = [
  { id: "r1", initials: "AH", tint: "#a78bfa", purpose: "BUY", title: "10 Marla house in Bahria Town Ph 8", budget: "PKR 1.8 – 2.2 Crore", place: "Bahria Town Ph 8, Rwp", tags: ["Corner", "Park facing", "Gas"], ago: "2h ago", responses: 5 },
  { id: "r2", initials: "SK", tint: "#f472b6", purpose: "BUY", title: "7–10 Marla house in DHA Islamabad", budget: "PKR 2.0 – 2.8 Crore", place: "DHA Islamabad", tags: ["New construction", "Gas", "Near mosque"], ago: "3h ago", responses: 8, flag: { text: "Urgent · moving next month", tone: "urgent" } },
  { id: "r3", initials: "MA", tint: "#60a5fa", purpose: "RENT", title: "2–3 bed apartment in Gulberg", budget: "PKR 70,000 – 1.2 Lakh / month", place: "Gulberg, Islamabad", tags: ["Furnished", "Lift", "Parking"], ago: "4h ago", responses: 6 },
  { id: "r4", initials: "FA", tint: "#818cf8", purpose: "BUY", title: "1 Kanal house in Bahria Town", budget: "PKR 5.0 – 6.5 Crore", place: "Bahria Town, Rwp", tags: ["Double unit", "Corner", "Park facing"], ago: "5h ago", responses: 11, flag: { text: "Overseas buyer · Dubai", tone: "overseas" } },
  { id: "r5", initials: "ZS", tint: "#fbbf24", purpose: "BUY", title: "5 Marla house in Park View City", budget: "PKR 1.00 – 1.35 Crore", place: "Park View City, Isb", tags: ["Ready to move", "Gas", "School nearby"], ago: "6h ago", responses: 4 },
  { id: "r6", initials: "NT", tint: "#34d399", purpose: "RENT", title: "House for rent in Bahria Town Ph 8", budget: "PKR 1.5 – 2.0 Lakh / month", place: "Bahria Town Ph 8, Rwp", tags: ["10 Marla+", "Family only", "Parking"], ago: "8h ago", responses: 7 },
  { id: "r7", initials: "RA", tint: "#f87171", purpose: "BUY", title: "Commercial plot in Gulberg", budget: "PKR 6.0 – 8.0 Crore", place: "Gulberg, Islamabad", tags: ["Main road", "High footfall", "Corner"], ago: "9h ago", responses: 4 },
  { id: "r8", initials: "HB", tint: "#fb923c", purpose: "BUY", title: "8–10 Marla house in DHA Phase 2", budget: "PKR 2.2 – 3.0 Crore", place: "DHA Phase 2, Isb", tags: ["Modern design", "Gas", "Near market"], ago: "10h ago", responses: 9 },
  { id: "r9", initials: "IM", tint: "#38bdf8", purpose: "BUY", title: "Apartment in Skyline Heights", budget: "PKR 1.5 – 2.2 Crore", place: "Gulberg Greens, Isb", tags: ["2–3 Bed", "Higher floor", "Corner unit"], ago: "12h ago", responses: 6, flag: { text: "Overseas buyer · UK", tone: "overseas" } },
];
