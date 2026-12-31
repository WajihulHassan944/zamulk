/** The shape of what an owner fills in, on its own so the account store does not pull in every listing. The questions are in lib/property.ts. */
export type PropertyDetails = {
  kind: string;
  /** slugs, and the names as people read them */
  city: string; cityName: string; area: string; areaName: string;
  block: string; street: string; no: string;
  size: number; unit: string;
  beds: number; baths: number; storeys: number; floor: string;
  facing: string; road: string; age: string;
  /** corner, solar panels and so on */
  tags: string[];
  /** rooms, connections, safety and what is close by */
  has: string[];
  ballot: string; poss: string;
  pay: string; down: number; monthly: number;
  tour: string;
  /** wants Zamulk to check it, so it can carry the Verified badge */
  check: boolean;
  note: string;
};
export const NEW_PROPERTY: PropertyDetails = {
  kind: "house", city: "", cityName: "", area: "", areaName: "", block: "", street: "", no: "", size: 0, unit: "Marla",
  beds: 0, baths: 0, storeys: 0, floor: "", facing: "", road: "", age: "", tags: [], has: [], ballot: "", poss: "", pay: "", down: 0, monthly: 0, tour: "", check: true, note: "",
};
