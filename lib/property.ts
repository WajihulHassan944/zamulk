/** Everything someone can say about a property they list. It asks for the same things the search filters offer, so a listing is found by all of them. */
import { AGES, FACINGS, FLOORS, NEARBY, ROADS, ROOMS, SAFETY, SUPPLY } from "./details";
import { groupOf, kindOf } from "./kinds";
import { pkr } from "./rates";
import { FEATURES } from "./search";
import type { PropertyDetails } from "./propertyShape";

export { NEW_PROPERTY, type PropertyDetails } from "./propertyShape";

/** What each kind of property is asked about, in the order it is asked. */
export function asks(kind: string) {
  const group = groupOf(kind);
  const home = group === "homes";
  const plots = group === "plots";
  const whole = ["house", "farmhouse", "building"].includes(kind);
  return {
    rooms: home,
    storeys: whole,
    floor: ["flat", "penthouse", "room", "shop", "office"].includes(kind),
    age: !plots,
    plot: plots && kind !== "land",
    address: kind !== "file" && kind !== "land",
    facing: kind !== "file",
    tags: FEATURES.filter((f) => f !== "Possession" && (!plots || ["Corner", "Park facing", "Main road"].includes(f)) && (kind !== "file" || f === "Corner")),
    has: ([
      ["Rooms and outside", home && kind !== "room" ? ROOMS.filter((r) => whole || !["Lawn", "Car porch"].includes(r)) : []],
      ["Connections", kind === "file" ? [] : SUPPLY],
      ["Safety", kind === "file" || kind === "land" ? [] : SAFETY],
      ["Close by", kind === "file" ? [] : NEARBY],
    ] as [string, readonly string[]][]).filter(([, all]) => all.length),
  };
}
export const FLOOR_CHOICES = FLOORS.map((f) => ({ value: f.value as string, label: f.label }));
export const AGE_CHOICES = [...AGES.map((a) => ({ value: a.value as string, label: a.label })), { value: "old", label: "Older" }];
export const ROAD_CHOICES = ROADS.map((r) => ({ value: String(r), label: r === 60 ? "60 ft or wider" : `${r} ft` }));
export const FACING_CHOICES = FACINGS.map((f) => ({ value: f as string, label: f }));
const named = (all: { value: string; label: string }[], v: string) => all.find((x) => x.value === v)?.label ?? "";

/** Label and value for each thing that was filled in: the last step of the form, the owner's page and the admin's check all show this. */
export function propertyRows(d: PropertyDetails): [string, string][] {
  return (
    [
      ["Type", kindOf(d.kind)?.label ?? ""],
      ["Size", d.size ? `${d.size} ${d.unit}` : ""],
      ["City", d.cityName],
      ["Society or area", d.areaName],
      ["Block or sector", d.block],
      ["Street", d.street],
      ["House or plot number", d.no],
      ["Bedrooms", d.beds ? String(d.beds) : ""],
      ["Bathrooms", d.baths ? String(d.baths) : ""],
      ["Storeys", d.storeys ? String(d.storeys) : ""],
      ["Floor", named(FLOOR_CHOICES, d.floor)],
      ["Facing", d.facing],
      ["Road in front", named(ROAD_CHOICES, d.road)],
      ["Built", named(AGE_CHOICES, d.age)],
      ["Balloting", d.ballot && (d.ballot === "yes" ? "Balloted" : "Not balloted")],
      ["Possession", d.poss && (d.poss === "yes" ? "Given" : "Not yet")],
      ["Payment", d.pay && (d.pay === "cash" ? "Full payment" : "Instalments")],
      ["On booking", d.down ? pkr(d.down) : ""],
      ["Each month", d.monthly ? pkr(d.monthly) : ""],
      ["Features", d.tags.join(", ")],
      ["Has", d.has.join(", ")],
      ["Video tour", d.tour],
      ["Zamulk check", d.check ? "Asked for" : "Not asked for"],
      ["In the owner’s words", d.note],
    ] as [string, string][]
  ).filter(([, v]) => v);
}
