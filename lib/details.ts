/** The finer points of a home or plot, for the advanced filters and the property page. Sample stock, so worked out from its number: always the same for the same listing. */
import { dice, type Listing } from "./listings";

export const FACINGS = ["North", "East", "South", "West"] as const;
export const ROADS = [30, 40, 50, 60] as const;
export const AGES = [
  { value: "new", label: "Brand new", most: 0 },
  { value: "5", label: "Up to 5 years", most: 5 },
  { value: "10", label: "Up to 10 years", most: 10 },
] as const;
export const FLOORS = [
  { value: "ground", label: "Ground", from: 0, to: 0 },
  { value: "low", label: "1st to 3rd", from: 1, to: 3 },
  { value: "high", label: "4th and above", from: 4, to: 99 },
] as const;
export const ROOMS = ["Drawing room", "Dining room", "TV lounge", "Servant room", "Store room", "Study", "Prayer room", "Lawn", "Car porch"] as const;
export const SUPPLY = ["Gas", "Electricity", "Water supply", "Own water bore", "Backup power", "Sewerage", "Fibre internet"] as const;
export const SAFETY = ["Gated community", "Security guards", "CCTV"] as const;
export const NEARBY = ["Mosque nearby", "School nearby", "Park nearby", "Market nearby", "Hospital nearby", "Public transport"] as const;

export type Details = { facing?: (typeof FACINGS)[number]; /** feet */ road?: number; /** years, 0 = new */ age?: number; /** which floor a flat, shop or office is on */ floor?: number; /** storeys of a house */ storeys?: number; /** the street it is on, as people say it: "12" */ street?: number; /** the plot or house number, once there is one */ no?: number; has: string[] };

const held = new Map<number, Details>();
export function detailsOf(l: Listing): Details {
  const was = held.get(l.num);
  if (was) return was;
  const r = dice(l.num + 900_000);
  const some = (list: readonly string[], chance: number) => list.filter(() => r() < chance);
  const one = <T,>(list: readonly T[]) => list[Math.floor(r() * list.length)];
  const plot = l.type === "Plot";
  const home = l.type === "House" || l.type === "Apartment" || l.type === "Farmhouse";
  const out: Details = { has: [] };
  if (l.kind !== "file") {
    out.facing = one(FACINGS);
    out.road = l.tags.includes("Main road") ? 60 : one(l.marla >= 20 ? [40, 50, 50, 60] : [25, 30, 30, 40, 50]);
  }
  if (!plot) out.age = /brand new|newly built/i.test(l.title) ? 0 : one([0, 0, 1, 2, 3, 4, 6, 8, 12, 15]);
  if (l.kind === "house") out.storeys = l.marla <= 4 || r() < 0.2 ? 1 : 2;
  if (l.kind === "flat" || l.kind === "office") out.floor = /7th floor/.test(l.title) ? 7 : Math.floor(r() * 9);
  if (l.kind === "penthouse") out.floor = 9 + Math.floor(r() * 5);
  if (l.kind === "shop") out.floor = /ground/i.test(l.title) || r() < 0.7 ? 0 : 1;
  if (l.kind === "upper") out.floor = 1;
  if (l.kind === "lower") out.floor = 0;
  if (home && l.kind !== "room") {
    const flat = l.type === "Apartment";
    out.has.push(...some(flat ? ROOMS.filter((x) => x !== "Lawn" && x !== "Car porch") : ROOMS, l.marla >= 10 ? 0.62 : 0.42));
  }
  if (!plot) out.has.push("Electricity", "Water supply", ...some(["Gas", "Own water bore", "Backup power", "Sewerage", "Fibre internet"], 0.55));
  else if (l.tags.includes("Possession")) out.has.push("Electricity", ...some(["Gas", "Water supply", "Sewerage"], 0.6));
  if (l.kind !== "land" && l.kind !== "file") out.has.push(...some(SAFETY, 0.45));
  out.has.push(...some(NEARBY, 0.45));
  // Its own dice, so adding the address did not change anything above
  const place = dice(l.num + 700_000);
  if (l.kind !== "file" && l.kind !== "land" && l.balloted !== false) {
    out.street = 1 + Math.floor(place() * 40);
    out.no = 1 + Math.floor(place() * 480);
  }
  held.set(l.num, out);
  return out;
}

const nth = (n: number) => `${n}${n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th"}`;
/** For the property page: label and value. */
export function detailRows(l: Listing): [string, string][] {
  const d = detailsOf(l);
  return [
    d.street && ["Street", `Street ${d.street}`],
    l.type === "Plot" && d.no && ["Plot number", String(d.no)],
    l.balloted !== undefined && ["Balloting", l.balloted ? "Done, plot number given" : "Not done yet"],
    l.balloted !== undefined && ["Possession", l.tags.includes("Possession") ? "Given, ready to build" : "Not given yet"],
    d.facing && ["Facing", d.facing],
    d.road && ["Road in front", `${d.road} ft`],
    d.age !== undefined && ["Built", d.age === 0 ? "Brand new" : `${d.age} ${d.age === 1 ? "year" : "years"} ago`],
    d.storeys && ["Storeys", String(d.storeys)],
    d.floor !== undefined && ["Floor", d.floor === 0 ? "Ground" : nth(d.floor)],
  ].filter(Boolean) as [string, string][];
}
