/**
 * Turns the listings saved by pull-rates.mjs into lib/rates.json: median asking price per marla
 * for each city and for each area with enough listings.
 *
 *   node scripts/build-rates.mjs <cache-dir>
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dir = process.argv[2];
if (!dir) throw new Error("Usage: node scripts/build-rates.mjs <cache-dir>");

const DEAL = { "house-for-sale": "homes", "plot-for-sale": "plots", "house-for-rent": "rent" };
/** Per-marla prices outside these are typing mistakes, booking amounts or another kind of property. */
const SANE = { homes: [600_000, 15_000_000], plots: [150_000, 9_000_000], rent: [1_500, 45_000] };
const MIN_AREA = 8;

const marla = (area) => {
  const m = /([\d.,]+)\s*(kanal|marla|sq\.?\s*yards?|sq\.?\s*f(?:ee)?t)/i.exec(area ?? "");
  if (!m) return 0;
  const v = parseFloat(m[1].replace(/,/g, ""));
  const u = m[2].toLowerCase();
  return u === "kanal" ? v * 20 : u === "marla" ? v : u.includes("y") ? v / 25 : v / 225;
};
const median = (a) => {
  const s = [...a].sort((x, y) => x - y);
  const h = s.length >> 1;
  return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2;
};
const round = (v, deal) => (deal === "rent" ? Math.round(v / 100) * 100 : Math.round(v / 10_000) * 10_000);

const rows = new Map();
for (const f of readdirSync(dir).filter((f) => f.endsWith(".json"))) {
  const [city, list] = f.split("_");
  for (const r of JSON.parse(readFileSync(join(dir, f), "utf8"))) rows.set(r.id, { city, deal: DEAL[list], ...r });
}

const out = {};
let used = 0;
for (const r of rows.values()) {
  const m = marla(r.area);
  if (!r.deal || !m || m > 100) continue;
  const per = r.price / m;
  const [lo, hi] = SANE[r.deal];
  if (per < lo || per > hi) continue;
  used++;
  const c = (out[r.city] ??= { all: { homes: [], plots: [], rent: [] }, areas: {} });
  c.all[r.deal].push(per);
  const at = / in (.+)$/i.exec(r.title)?.[1]?.split(/ - |,/)[0].trim().replace(/\s+/g, " ");
  if (!at || at.toLowerCase() === r.city) continue;
  const key = at.toLowerCase();
  ((c.areas[key] ??= { name: at, homes: [], plots: [], rent: [] })[r.deal]).push(per);
}

const pack = (o, min) =>
  Object.fromEntries(["homes", "plots", "rent"].filter((d) => o[d].length >= min).map((d) => [d, { v: round(median(o[d]), d), n: o[d].length }]));
const cities = Object.fromEntries(
  Object.entries(out).map(([city, c]) => [
    city,
    {
      ...pack(c.all, 20),
      areas: Object.values(c.areas)
        .map((a) => ({ name: a.name, ...pack(a, MIN_AREA) }))
        .filter((a) => a.homes || a.plots || a.rent)
        .sort((a, b) => a.name.localeCompare(b.name)),
    },
  ]),
);
writeFileSync("lib/rates.json", JSON.stringify({ listings: used, cities }, null, 1) + "\n");
console.log(`${rows.size} listings read, ${used} used`);
for (const [k, c] of Object.entries(cities)) console.log(k, JSON.stringify(c));
