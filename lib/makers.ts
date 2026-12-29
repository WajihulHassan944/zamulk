/**
 * Who made each society. A maker's societies are grouped so that "Bahria Town" opens its phases and "DHA" opens its own,
 * in search, on the map and on the developer pages. Only makers we are sure of are listed; other societies say nothing.
 */
import { AREAS, type Area } from "./areas";

export type Maker = {
  slug: string;
  name: string;
  /** the full name on papers */
  full: string;
  kind: "Private developer" | "Housing authority" | "Government authority" | "Co-operative society";
  about: string;
  /** the societies it made, matched by name, in the cities named (all when left out) */
  made: { name: RegExp; cities?: string[] };
  /** What the group is called inside a city: "Bahria Town", "Sectors". Only makers whose societies share a name have one. */
  group?: string;
};

export const MAKERS: Maker[] = [
  { slug: "bahria-town", name: "Bahria Town", full: "Bahria Town (Pvt) Ltd", kind: "Private developer", about: "Gated towns in Rawalpindi, Islamabad, Lahore and Karachi, each built in numbered phases or precincts with its own parks, schools and markets.", made: { name: /^Bahria / }, group: "Bahria Town" },
  { slug: "dha", name: "DHA", full: "Defence Housing Authority", kind: "Housing authority", about: "Every city has its own Defence Housing Authority. It plans the phases, keeps the land record and approves each transfer in its own office.", made: { name: /^DHA / }, group: "DHA" },
  { slug: "cda", name: "CDA", full: "Capital Development Authority", kind: "Government authority", about: "Plans Islamabad and develops its sectors. Plots in CDA sectors are transferred at the CDA’s One Window office.", made: { name: /^([B-I]-\d+|Blue Area)$/, cities: ["islamabad"] }, group: "Islamabad sectors" },
  { slug: "askari", name: "Askari", full: "Askari Housing", kind: "Housing authority", about: "Army housing schemes with houses and flats inside walled, guarded blocks.", made: { name: /^Askari / }, group: "Askari" },
  { slug: "citi-housing", name: "Citi Housing", full: "Citi Housing (Pvt) Ltd", kind: "Private developer", about: "One society under the same name in each of several Punjab cities, with plots from 5 marla to 1 kanal.", made: { name: /^Citi Housing/ } },
  { slug: "ibechs", name: "IBECHS", full: "Intelligence Bureau Employees Co-operative Housing Society", kind: "Co-operative society", about: "The society behind Gulberg Islamabad: farmhouses in Gulberg Greens and smaller plots in Gulberg Residencia.", made: { name: /^Gulberg (Greens|Residencia)$/, cities: ["islamabad"] }, group: "Gulberg Islamabad" },
  { slug: "mpchs", name: "MPCHS", full: "Multi Professional Co-operative Housing Society", kind: "Co-operative society", about: "Made Multi Gardens in sector B-17, on the Islamabad to Peshawar motorway.", made: { name: /^Multi Gardens/ } },
  { slug: "zedem", name: "Zedem International", full: "Zedem International (Pvt) Ltd", kind: "Private developer", about: "Made Faisal Town near Tarnol, and Faisal Hills on the GT Road at Taxila.", made: { name: /^Faisal (Town|Hills)$/, cities: ["islamabad"] } },
  { slug: "vision-group", name: "Vision Group", full: "Vision Group", kind: "Private developer", about: "Made Park View City in both Islamabad and Lahore.", made: { name: /^Park View City$/ } },
  { slug: "wapda", name: "WAPDA", full: "WAPDA Employees Co-operative Housing Society", kind: "Co-operative society", about: "Wapda Town societies in several Punjab cities, among the older planned schemes in each.", made: { name: /^Wapda (Town|City)$/ } },
  { slug: "lda", name: "LDA", full: "Lahore Development Authority", kind: "Government authority", about: "Planned many of Lahore’s large schemes and approves private ones in the city.", made: { name: /^(Johar Town|Allama Iqbal Town|LDA Avenue|Jubilee Town|Gulberg|Garden Town)$/, cities: ["lahore"] } },
  { slug: "kda", name: "KDA", full: "Karachi Development Authority", kind: "Government authority", about: "Laid out Karachi’s numbered schemes, from Clifton to Gulistan-e-Jauhar.", made: { name: /^(Clifton|Gulshan-e-Iqbal|Gulistan-e-Jauhar|North Nazimabad|Nazimabad|Federal B Area|Scheme 33)$/, cities: ["karachi"] } },
  { slug: "pda", name: "PDA", full: "Peshawar Development Authority", kind: "Government authority", about: "Developed Hayatabad in phases, and Regi Model Town beside it.", made: { name: /^(Hayatabad|Regi Model Town)$/, cities: ["peshawar"] } },
  { slug: "fda", name: "FDA", full: "Faisalabad Development Authority", kind: "Government authority", about: "Made FDA City and approves private societies in Faisalabad.", made: { name: /^FDA City$/ } },
];

const makes = (m: Maker, a: Pick<Area, "name" | "city">) => m.made.name.test(a.name) && (!m.made.cities || m.made.cities.includes(a.city));
export const makerOf = (a: Pick<Area, "name" | "city">) => MAKERS.find((m) => makes(m, a));
export const getMaker = (slug: string) => MAKERS.find((m) => m.slug === slug);
export const madeBy = (m: Maker) => AREAS.filter((a) => makes(m, a));

/** Several societies of one maker in one city, picked together: Bahria Town in Rawalpindi, DHA in Lahore. */
export type Family = { slug: string; name: string; city: string; cityName: string; maker: Maker; areas: Area[] };
const byNumber = (a: Area, b: Area) => a.name.localeCompare(b.name, undefined, { numeric: true });
export const FAMILIES: Family[] = MAKERS.filter((m) => m.group).flatMap((m) => {
  const cities = [...new Set(madeBy(m).map((a) => a.city))];
  return cities.flatMap((city) => {
    const areas = madeBy(m).filter((a) => a.city === city).sort(byNumber);
    return areas.length > 1 ? [{ slug: m.slug, name: m.group!, city, cityName: areas[0].cityName, maker: m, areas }] : [];
  });
});
export const familyOf = (city: string, slug: string) => FAMILIES.find((f) => f.city === city && f.slug === slug);
const IN_FAMILY = new Map(FAMILIES.flatMap((f) => f.areas.map((a) => [`${a.city}/${a.slug}`, f] as const)));
export const familyWith = (a: Pick<Area, "city" | "slug">) => IN_FAMILY.get(`${a.city}/${a.slug}`);

/** "Phase 8" for "Bahria Town Phase 8" when the group is already named. */
export const shortName = (a: Pick<Area, "name">, f?: Family) => (f ? a.name.replace(/^(Bahria Town|DHA|Askari) (?=Phase|\d|City)/, (m) => (m.startsWith("Askari") ? "Askari " : "")) : a.name);
