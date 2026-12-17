/**
 * Pakistan property market map: city and society price points for the homepage market map.
 * Prices are indicative asking prices per marla (PKR), built on the same city averages as lib/places.ts.
 * Rent is monthly rent per marla. Plots are not rented, so plot rent is null (the map shows an empty state).
 */
import { CITIES } from "./places";

export type Kind = "homes" | "plots";
export type Deal = "sale" | "rent";

export type Point = {
  slug: string;
  name: string;
  lng: number;
  lat: number;
  /** Houses: asking price per marla, PKR. */
  homes: number;
  /** Plots: asking price per marla, PKR. */
  plots: number;
  /** Houses: monthly rent per marla, PKR. */
  rent: number;
  /** % change over 12 months, houses / plots / rent. */
  chg: { homes: number; plots: number; rent: number };
  listings: number;
  /** Typical size people trade here, used for "average asking price". */
  typical: { label: string; marla: number };
  href: string;
};

export type CityPoint = Point & { societies: Point[] };

type Raw = [slug: string, name: string, lat: number, lng: number, homes: number, plotRatio: number, rent: number, chgH: number, chgP: number, chgR: number, listings: number, typical: string, marla: number];

const make = (city: string, r: Raw): Point => ({
  slug: r[0], name: r[1], lat: r[2], lng: r[3],
  homes: r[4], plots: Math.round((r[4] * r[5]) / 5000) * 5000, rent: r[6],
  chg: { homes: r[7], plots: r[8], rent: r[9] },
  listings: r[10], typical: { label: r[11], marla: r[12] },
  href: `/society/${city}/${r[0]}`,
});

/* slug, name, lat, lng, homes/marla, plot ratio, rent/marla/month, 1y % homes, plots, rent, listings, typical size */
const SOCIETIES: Record<string, Raw[]> = {
  lahore: [
    ["dha-phase-6", "DHA Phase 6", 31.4697, 74.4547, 4_150_000, 0.58, 16_500, 9.8, 12.4, 8.1, 1240, "1 Kanal", 20],
    ["dha-phase-5", "DHA Phase 5", 31.4628, 74.4089, 4_600_000, 0.6, 18_000, 7.2, 8.9, 7.4, 980, "1 Kanal", 20],
    ["gulberg", "Gulberg", 31.512, 74.346, 5_200_000, 0.72, 21_000, 5.9, 6.4, 9.2, 610, "1 Kanal", 20],
    ["bahria-town", "Bahria Town", 31.3676, 74.1817, 2_350_000, 0.48, 9_800, 11.6, 14.8, 10.3, 1510, "10 Marla", 10],
    ["johar-town", "Johar Town", 31.4697, 74.2728, 2_700_000, 0.55, 12_500, 8.4, 9.6, 9.9, 870, "10 Marla", 10],
    ["model-town", "Model Town", 31.483, 74.326, 4_300_000, 0.66, 15_500, 4.8, 5.1, 6.2, 340, "1 Kanal", 20],
    ["lake-city", "Lake City", 31.355, 74.233, 2_950_000, 0.52, 11_200, 12.9, 16.2, 8.8, 520, "10 Marla", 10],
    ["wapda-town", "Wapda Town", 31.4325, 74.268, 2_250_000, 0.5, 10_400, 7.6, 8.2, 8.4, 460, "10 Marla", 10],
  ],
  islamabad: [
    ["f-7", "F-7", 33.72, 73.055, 9_800_000, 0.7, 34_000, 4.2, 4.9, 7.8, 210, "1 Kanal", 20],
    ["e-11", "E-11", 33.7, 72.98, 4_700_000, 0.58, 19_500, 7.9, 8.8, 9.4, 380, "10 Marla", 10],
    ["dha-phase-2", "DHA Phase 2", 33.528, 73.152, 3_900_000, 0.52, 14_800, 9.1, 11.3, 8.6, 940, "1 Kanal", 20],
    ["bahria-enclave", "Bahria Enclave", 33.697, 73.229, 2_850_000, 0.46, 11_500, 10.4, 13.7, 9.1, 520, "10 Marla", 10],
    ["gulberg-greens", "Gulberg Greens", 33.605, 73.165, 3_300_000, 0.55, 12_200, 12.2, 15.1, 7.2, 430, "1 Kanal", 20],
    ["b-17", "B-17 Multi Gardens", 33.677, 72.813, 1_650_000, 0.5, 7_400, 13.8, 17.5, 9.7, 760, "7 Marla", 7],
    ["g-13", "G-13", 33.651, 72.964, 3_600_000, 0.6, 16_800, 8.7, 9.3, 10.1, 450, "7 Marla", 7],
  ],
  rawalpindi: [
    ["bahria-town-phase-8", "Bahria Town Phase 8", 33.492, 73.088, 1_950_000, 0.47, 8_600, 11.9, 14.6, 9.4, 1380, "10 Marla", 10],
    ["bahria-town-phase-7", "Bahria Town Phase 7", 33.531, 73.096, 2_600_000, 0.52, 11_900, 9.3, 10.8, 8.9, 640, "10 Marla", 10],
    ["gulraiz", "Gulraiz Housing", 33.588, 73.121, 1_750_000, 0.55, 8_200, 8.1, 9.4, 8.2, 290, "7 Marla", 7],
    ["satellite-town", "Satellite Town", 33.64, 73.071, 2_150_000, 0.62, 10_600, 6.4, 6.9, 7.7, 310, "10 Marla", 10],
    ["saddar", "Saddar", 33.595, 73.053, 2_400_000, 0.7, 12_100, 4.9, 5.2, 6.3, 180, "5 Marla", 5],
  ],
  karachi: [
    ["dha-phase-8", "DHA Phase 8", 24.79, 67.07, 3_900_000, 0.6, 13_900, 6.8, 8.1, 7.4, 1120, "500 Sq Yd", 20],
    ["clifton", "Clifton", 24.8138, 67.03, 4_400_000, 0.68, 17_200, 5.3, 5.8, 8.8, 760, "Apartment", 8],
    ["gulshan-e-iqbal", "Gulshan-e-Iqbal", 24.92, 67.09, 2_100_000, 0.6, 9_800, 6.1, 6.6, 8.2, 920, "240 Sq Yd", 10],
    ["north-nazimabad", "North Nazimabad", 24.94, 67.04, 2_250_000, 0.62, 10_300, 5.7, 6.0, 7.6, 540, "240 Sq Yd", 10],
    ["bahria-town-karachi", "Bahria Town Karachi", 25.017, 67.3, 1_550_000, 0.45, 6_100, 9.6, 12.2, 6.9, 1340, "250 Sq Yd", 10],
    ["dha-city", "DHA City", 25.075, 67.475, 820_000, 0.42, 3_900, 10.8, 13.4, 5.4, 380, "250 Sq Yd", 10],
  ],
  faisalabad: [
    ["citi-housing", "Citi Housing", 31.44, 73.16, 1_150_000, 0.5, 5_600, 9.2, 11.1, 7.8, 310, "5 Marla", 5],
    ["canal-road", "Canal Road", 31.41, 73.11, 1_300_000, 0.56, 6_200, 7.4, 8.3, 7.1, 240, "10 Marla", 10],
    ["madina-town", "Madina Town", 31.39, 73.09, 1_700_000, 0.64, 7_900, 5.8, 6.1, 6.9, 190, "10 Marla", 10],
  ],
  multan: [
    ["dha-multan", "DHA Multan", 30.13, 71.43, 1_250_000, 0.48, 5_300, 10.9, 13.6, 7.2, 260, "10 Marla", 10],
    ["royal-orchard", "Royal Orchard", 30.24, 71.53, 980_000, 0.5, 4_600, 9.7, 11.8, 6.8, 210, "5 Marla", 5],
    ["bosan-road", "Bosan Road", 30.22, 71.47, 1_350_000, 0.62, 6_100, 6.2, 6.8, 6.4, 170, "10 Marla", 10],
  ],
  peshawar: [
    ["hayatabad", "Hayatabad", 33.98, 71.44, 1_900_000, 0.62, 8_100, 6.1, 6.9, 7.3, 380, "10 Marla", 10],
    ["dha-peshawar", "DHA Peshawar", 33.94, 71.62, 1_250_000, 0.48, 5_200, 9.4, 12.1, 6.2, 210, "10 Marla", 10],
    ["regi-model-town", "Regi Model Town", 34.03, 71.41, 780_000, 0.5, 3_600, 8.1, 9.8, 5.9, 150, "10 Marla", 10],
  ],
};

/** Where each city is, and how its rents and plot prices relate to its house prices. */
const CITY_GEO: Record<string, { lat: number; lng: number; rentRatio: number; plotRatio: number }> = {
  islamabad: { lat: 33.6844, lng: 73.0479, rentRatio: 0.0072, plotRatio: 0.55 },
  rawalpindi: { lat: 33.5651, lng: 73.0169, rentRatio: 0.0068, plotRatio: 0.5 },
  lahore: { lat: 31.5204, lng: 74.3587, rentRatio: 0.0071, plotRatio: 0.55 },
  karachi: { lat: 24.8607, lng: 67.0011, rentRatio: 0.0066, plotRatio: 0.55 },
  faisalabad: { lat: 31.4504, lng: 73.135, rentRatio: 0.0064, plotRatio: 0.55 },
  multan: { lat: 30.1575, lng: 71.5249, rentRatio: 0.006, plotRatio: 0.52 },
  peshawar: { lat: 34.0151, lng: 71.5249, rentRatio: 0.0058, plotRatio: 0.55 },
  gujranwala: { lat: 32.1877, lng: 74.1945, rentRatio: 0.006, plotRatio: 0.56 },
  sialkot: { lat: 32.4945, lng: 74.5229, rentRatio: 0.0058, plotRatio: 0.56 },
  quetta: { lat: 30.1798, lng: 66.975, rentRatio: 0.0055, plotRatio: 0.58 },
  gwadar: { lat: 25.1264, lng: 62.3225, rentRatio: 0.004, plotRatio: 0.7 },
};

export const MARKET: CityPoint[] = CITIES.filter((c) => CITY_GEO[c.slug]).map((c) => {
  const g = CITY_GEO[c.slug];
  const societies = (SOCIETIES[c.slug] ?? []).map((r) => make(c.slug, r));
  return {
    slug: c.slug, name: c.name, lat: g.lat, lng: g.lng,
    homes: c.avgMarla,
    plots: Math.round((c.avgMarla * g.plotRatio) / 5000) * 5000,
    rent: Math.round((c.avgMarla * g.rentRatio) / 100) * 100,
    chg: { homes: c.trend, plots: +(c.trend * 1.22).toFixed(1), rent: +(c.trend * 0.86).toFixed(1) },
    listings: c.listings, typical: { label: "10 Marla", marla: 10 },
    href: `/${c.slug}`,
    societies,
  };
});

/** The value a pill shows for the chosen segment. Null means "no data for this segment". */
export function valueOf(p: Point, kind: Kind, deal: Deal): number | null {
  if (deal === "rent") return kind === "plots" ? null : p.rent;
  return kind === "plots" ? p.plots : p.homes;
}
export const changeOf = (p: Point, kind: Kind, deal: Deal) => (deal === "rent" ? p.chg.rent : p.chg[kind]);

/** Gross rental yield for houses, %. */
export const yieldOf = (p: Point) => +(((p.rent * 12) / p.homes) * 100).toFixed(1);

/** "41.5 L", "1.2 Cr", "16.5K" — compact PKR for pills. */
export function pkrPill(n: number) {
  if (n >= 10_000_000) return `${(n / 10_000_000).toFixed(2).replace(/\.?0+$/, "")} Cr`;
  if (n >= 100_000) return `${(n / 100_000).toFixed(1).replace(/\.0$/, "")} L`;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(n);
}

/** "PKR 41.5 Lakh", "PKR 2.4 Crore" — full words for the side panel. */
export function pkrLong(n: number) {
  if (n >= 10_000_000) return `PKR ${(n / 10_000_000).toFixed(2).replace(/\.?0+$/, "")} Crore`;
  if (n >= 100_000) return `PKR ${(n / 100_000).toFixed(1).replace(/\.0$/, "")} Lakh`;
  return `PKR ${n.toLocaleString("en-PK")}`;
}

/** Every society on the map, with its city, for the ranked lists below the map. */
export const ALL_SOCIETIES = MARKET.flatMap((c) => c.societies.map((s) => ({ ...s, city: c.name })));
