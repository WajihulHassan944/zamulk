/**
 * Collects asking prices from the public zamulk.com listing pages, for scripts/build-rates.mjs.
 *   node scripts/pull-rates.mjs <cache-dir> [steps-per-list] [seconds]
 * The number at the end of a zamulk.com list URL is how many listings to skip, not a page number,
 * so we step through each list ten at a time.
 * Gentle on the live server: four requests at a time, and it stops after the given time.
 * Every page is cached, so running it again carries on where it stopped.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [dir, steps = "16", seconds = "60"] = process.argv.slice(2);
if (!dir) throw new Error("Give a cache folder, e.g. node scripts/pull-rates.mjs .rates-cache");
mkdirSync(dir, { recursive: true });

const CITIES = ["islamabad", "rawalpindi", "lahore", "karachi", "faisalabad"];
const LISTS = ["house-for-sale", "plot-for-sale", "house-for-rent"];
const stopAt = Date.now() + +seconds * 1000;

const jobs = [];
for (let p = 1; p <= +steps * 10; p += 10) for (const c of CITIES) for (const l of LISTS) jobs.push({ c, l, p });

const text = (s) => s.replace(/&amp;/g, "&").replace(/&#0?39;/g, "'").replace(/\s+/g, " ").trim();
function rows(html) {
  return [...html.matchAll(/<ul class="list">\s*<li>([\s\S]*?)<\/li>/g)].map(([, li]) => {
    const pick = (re) => text(li.match(re)?.[1] ?? "");
    return {
      id: +pick(/-(\d+)" class="detail"/),
      title: pick(/<h3>([\s\S]*?)<\/h3>/),
      price: +pick(/class="price">([\s\S]*?)</).replace(/^Rs\.?/, "").replace(/\D/g, ""),
      area: pick(/class="area">([\s\S]*?)</),
    };
  });
}

let fetched = 0, cached = 0, failed = 0, empty = 0;
async function worker() {
  while (jobs.length && Date.now() < stopAt) {
    const { c, l, p } = jobs.shift();
    const file = join(dir, `${c}_${l}_${p}.json`);
    if (existsSync(file)) { cached++; continue; }
    try {
      const res = await fetch(`https://zamulk.com/${c}/${l}${p > 1 ? `/${p}` : ""}`, { headers: { "user-agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(20_000) });
      if (!res.ok) { failed++; continue; }
      const found = rows(await res.text());
      if (!found.length) empty++;
      writeFileSync(file, JSON.stringify(found));
      fetched++;
    } catch { failed++; }
  }
}
await Promise.all([worker(), worker(), worker(), worker()]);
console.log({ fetched, cached, failed, empty, left: jobs.length });
if (fetched) console.log("sample", JSON.parse(readFileSync(join(dir, `${CITIES[0]}_${LISTS[0]}_1.json`), "utf8"))[0]);
