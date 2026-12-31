/**
 * Every society you can search, with its place on the map. Positions come from OpenStreetMap (scripts/pull-areas.mjs);
 * the outlines sit in outlines.json, which only the map loads.
 */
import raw from "./areas.json";
import { townName } from "./towns";

export const slugify = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export type Area = { slug: string; name: string; city: string; cityName: string; lat: number; lng: number; blocks: string[]; /** the admin took it off the search */ hidden?: boolean };

const BLOCKS: Record<string, string[]> = {
  "rawalpindi/Bahria Town Phase 8": ["Overseas A", "Sector E", "Sector F", "Rafi Block", "Usman Block", "Ali Block", "Umer Block", "Safari Valley"],
  "rawalpindi/Bahria Town Phase 7": ["Spring North", "Spring South", "Sector A", "Sector B"],
  "islamabad/Bahria Enclave": ["Sector A", "Sector B1", "Sector C1", "Sector C2", "Sector H", "Sector N"],
  "lahore/Gulberg": ["Gulberg II", "Gulberg III", "Gulberg V"],
  "lahore/Johar Town": ["Block F2", "Block H", "Block J2", "Block R1"],
  "lahore/Bahria Town Lahore": ["Jasmine Block", "Talha Block", "Overseas B", "Sector C"],
  "lahore/Allama Iqbal Town": ["Jahanzeb Block", "Karim Block", "Neelam Block", "Raza Block"],
  "karachi/DHA Phase 8": ["Zone A", "Zone B", "Zone C", "Zone D"],
  "karachi/DHA City": ["Sector 3", "Sector 6", "Sector 9", "Sector 14"],
  "karachi/Clifton": ["Block 2", "Block 4", "Block 5", "Block 8", "Block 9"],
  "karachi/Gulshan-e-Iqbal": ["Block 5", "Block 7", "Block 10-A", "Block 13-D"],
  "karachi/Gulistan-e-Jauhar": ["Block 7", "Block 12", "Block 15", "Block 19"],
  "karachi/Bahria Town Karachi": ["Precinct 1", "Precinct 10-A", "Precinct 19", "Precinct 27"],
  "karachi/PECHS": ["Block 2", "Block 3", "Block 6"],
  "karachi/Federal B Area": ["Block 5", "Block 10", "Block 14", "Block 21"],
  "peshawar/Hayatabad": ["Phase 1", "Phase 3", "Phase 6", "Phase 7"],
};

function blocksOf(city: string, name: string) {
  const own = BLOCKS[`${city}/${name}`];
  if (own) return own;
  if (/^[B-I]-\d+$/.test(name)) return [1, 2, 3, 4].map((n) => `${name}/${n}`);
  if (city === "murree" || / Cantt$|^Down Town|^Koh-e/.test(name) || /Road$|^Saddar$|^Blue Area$|^Bani Gala$/.test(name)) return ["Main road side", "Inner street"];
  if (/^DHA/.test(name)) return city === "karachi" ? ["Khayaban-e-Shahbaz", "Khayaban-e-Bukhari", "Khayaban-e-Ittehad"] : (city === "lahore" ? ["Block A", "Block B", "Block D", "Block K"] : ["Sector A", "Sector B", "Sector C", "Sector E"]);
  return ["Block A", "Block B", "Block C", "Block D"];
}

export const AREAS: Area[] = Object.entries(raw as unknown as Record<string, [string, number, number][]>).flatMap(([city, list]) => {
  const cityName = townName(city)!;
  return list.map(([name, lat, lng]) => ({ slug: slugify(name), name, city, cityName, lat, lng, blocks: blocksOf(city, name) }));
});

export const areaOf = (city: string, slug: string) => AREAS.find((a) => a.city === city && a.slug === slug);
