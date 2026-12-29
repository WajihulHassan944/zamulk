/**
 * Every city and town of Pakistan you can search (lib/towns.json) and the country's outline for the map (public/map/pakistan.json).
 * Run by hand, once: node scripts/pull-cities.mjs. The site itself never calls these sources.
 * Cities: GeoNames (CC BY 4.0). Outline: Natural Earth, the version drawn as Pakistan's own maps show it (public domain).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { inflateRawSync } from "node:zlib";

const PROVINCE = { "02": "B", "03": "K", "04": "P", "05": "S", "06": "A", "07": "G", "08": "I" };
const SEATS = ["PPLC", "PPLA", "PPLA2", "PPLA3"];
const SMALLEST = 10_000;

/** GeoNames name → the name people use */
const NAMES = { Shekhupura: "Sheikhupura", Saddiqabad: "Sadiqabad", "Jhang Sadr": "Jhang", "Khairpur Mir's": "Khairpur", "New Mirpur City": "Mirpur", "Attock City": "Attock", "Chuhar Kana": "Farooqabad", Rabwah: "Chenab Nagar", Lakki: "Lakki Marwat", "Jatoi Shimali": "Jatoi", "New Badah": "Badah", "Setharja Old": "Setharja", Karor: "Karor Lal Esan", Alahabad: "Allahabad", "Malakwal City": "Malakwal", "Hazro City": "Hazro", "Nowshera Kalan": "Nowshera", "Wah Cantonment": "Wah Cantt", "Musa Khel Bazar": "Musakhel", "Naushahro Firoz": "Naushahro Feroze", "Taunsa": "Taunsa Sharif", Fatehjang: "Fateh Jang", Aliabad: "Aliabad (Hunza)", Karimabad: "Karimabad (Hunza)" };
/** Wrong entries, second copies and parts of a bigger city */
const SKIP = new Set(["Arifwala", "Jhang City", "Model Town", "Kahna Nau", "Samungli", "Kurkali Sindh Pakistan", "Musa Banda/Musa khan kallay", "Nazir Town", "Athhmuqam", "Allah Abad", "Eidghah", "Jattial", "Mughalabad", "Nowshera Cantonment", "Risalpur Cantonment", "Malir Cantonment", "Ali Pur", "Sharifabad", "Mustafabad", "Goth Radhan"]);
/** Second places with the same name: kept under a longer name, or left out with null */
const TWINS = { "Sahiwal@32": "Sahiwal (Sargodha)", "Bahawalnagar@30.6": null, "Bahawalnagar@30.5": null, "Talagang@33.1": null, "Kamra@33.8 73.5": null, "Fatehpur@33": null, "Alipur@33.6": null, "Alipur@33.7": null, "Bagh@31": null };
/** Known for hills, history or a dam more than for headcount: [province, lat, lng] */
const ALSO = { "Arif Wala": ["P", 30.2906, 73.0656], "Wah Cantt": ["P", 33.7715, 72.7511], Taxila: ["P", 33.7458, 72.7875], "Hasan Abdal": ["P", 33.8195, 72.689], Balakot: ["K", 34.5477, 73.3532], Naran: ["K", 34.9093, 73.6507], Kaghan: ["K", 34.7772, 73.5257], Kalam: ["K", 35.4902, 72.5796], "Nathia Gali": ["K", 34.0729, 73.3812], Mangla: ["A", 33.1396, 73.6421] };
/** Largest first, as in the 2023 census; GeoNames' own headcounts are often wrong. The rest follow in GeoNames order. */
const FIRST = ["Karachi", "Lahore", "Faisalabad", "Rawalpindi", "Gujranwala", "Multan", "Hyderabad", "Peshawar", "Quetta", "Islamabad", "Sargodha", "Sialkot", "Bahawalpur", "Jhang", "Sheikhupura", "Gujrat", "Sukkur", "Larkana", "Sahiwal", "Okara", "Rahim Yar Khan", "Kasur", "Dera Ghazi Khan", "Wah Cantt", "Mardan", "Nawabshah", "Mingora", "Burewala", "Chiniot", "Mirpur Khas", "Kamoke", "Hafizabad", "Sadiqabad", "Abbottabad", "Muzaffarabad", "Mirpur", "Gwadar", "Gilgit", "Skardu", "Dera Ismail Khan", "Turbat", "Khuzdar", "Jhelum", "Khanewal", "Bannu", "Kohat", "Jacobabad", "Shikarpur", "Dadu", "Hub", "Muridke", "Khanpur", "Gojra", "Bahawalnagar", "Muzaffargarh", "Mandi Bahauddin", "Attock", "Chakwal", "Mansehra", "Swabi", "Nowshera", "Charsadda", "Murree", "Chitral", "Zhob", "Chaman", "Thatta", "Badin", "Vihari", "Toba Tek Singh", "Mianwali", "Bhakkar", "Layyah", "Narowal", "Taxila", "Haripur", "Rawalakot", "Kotli", "Pakpattan", "Lodhran", "Rajanpur", "Khushab", "Wazirabad", "Daska", "Kharian", "Gujar Khan", "Parachinar", "Timargara", "Sibi", "Loralai", "Nushki", "Panjgur", "Pasni", "Ormara", "Umarkot", "Mithi", "Sanghar", "Ghotki", "Tank", "Hangu", "Karak"];

const get = async (url) => {
  const res = await fetch(url, { headers: { "User-Agent": "town-list-script/1.0" } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return Buffer.from(await res.arrayBuffer());
};
/** One file out of a zip, by its central directory. */
function unzip(zip, name) {
  let at = zip.readUInt32LE(zip.lastIndexOf(Buffer.from("PK\x05\x06", "latin1")) + 16);
  while (zip.readUInt32LE(at) === 0x02014b50) {
    const [n, x, c] = [zip.readUInt16LE(at + 28), zip.readUInt16LE(at + 30), zip.readUInt16LE(at + 32)];
    if (zip.toString("utf8", at + 46, at + 46 + n) === name) {
      const head = zip.readUInt32LE(at + 42);
      const from = head + 30 + zip.readUInt16LE(head + 26) + zip.readUInt16LE(head + 28);
      return inflateRawSync(zip.subarray(from, from + zip.readUInt32LE(at + 20))).toString("utf8");
    }
    at += 46 + n + x + c;
  }
  throw new Error(`${name} is not in the zip`);
}
const km = (a, b) => Math.hypot((a.lat - b.lat) * 111.2, (a.lng - b.lng) * 111.2 * Math.cos((a.lat * Math.PI) / 180));

async function towns() {
  const rows = unzip(await get("https://download.geonames.org/export/dump/PK.zip"), "PK.txt").split("\n").map((l) => l.split("\t"));
  const found = rows
    .filter((r) => r[6] === "P" && PROVINCE[r[10]] && !["PPLX", "PPLQ", "PPLW", "PPLL", "PPLH"].includes(r[7]))
    .map((r) => ({ name: r[2] || r[1], lat: +r[4], lng: +r[5], p: PROVINCE[r[10]], n: +r[14], seat: SEATS.includes(r[7]) }))
    .filter((t) => (t.n >= SMALLEST || t.seat) && !SKIP.has(t.name) && !ALSO[NAMES[t.name] ?? t.name] && !/^Chak (?!Jhumra|Pindi)|^Chak$|^Goth /.test(t.name))
    .sort((a, b) => b.n - a.n);
  const out = [];
  for (const t of found) {
    const twin = Object.entries(TWINS).find(([k]) => {
      const [name, at] = k.split("@");
      return name === t.name && Math.abs(t.lat - parseFloat(at)) < 0.06 + (at.includes(".") ? 0 : 0.9) && (!at.includes(" ") || Math.abs(t.lng - +at.split(" ")[1]) < 0.2);
    });
    if (twin && twin[1] === null) continue;
    const name = (twin && twin[1]) || NAMES[t.name] || t.name;
    if (out.some((o) => km(o, t) < (o.name === name ? 60 : 1.5))) continue;
    out.push({ ...t, name });
  }
  for (const [name, [p, lat, lng]] of Object.entries(ALSO)) out.push({ name, p, lat, lng, n: 9000 });
  const rank = (t) => (FIRST.indexOf(t.name) + 1 || 1000);
  out.sort((a, b) => rank(a) - rank(b) || b.n - a.n);
  const missing = FIRST.filter((n) => !out.some((t) => t.name === n));
  const names = out.map((t) => t.name);
  console.log(`${out.length} towns`, { missing, twice: names.filter((n, i) => names.indexOf(n) !== i) });
  writeFileSync("lib/towns.json", `[\n${out.map((t) => JSON.stringify([t.name, t.p, +t.lat.toFixed(4), +t.lng.toFixed(4)])).join(",\n")}\n]\n`);
}

/** Douglas-Peucker */
function thin(p, eps) {
  if (p.length < 4) return p;
  const [a, b] = [p[0], p[p.length - 1]];
  let far = 0, at = 0;
  for (let i = 1; i < p.length - 1; i++) {
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const len = Math.hypot(dx, dy);
    const d = len ? Math.abs(dy * p[i][0] - dx * p[i][1] + b[0] * a[1] - b[1] * a[0]) / len : Math.hypot(p[i][0] - a[0], p[i][1] - a[1]);
    if (d > far) [far, at] = [d, i];
  }
  return far > eps ? [...thin(p.slice(0, at + 1), eps).slice(0, -1), ...thin(p.slice(at), eps)] : [a, b];
}
async function outline() {
  const all = JSON.parse((await get("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries_pak.geojson")).toString("utf8"));
  const { geometry } = all.features.find((f) => f.properties.ADMIN === "Pakistan");
  const rings = geometry.coordinates.map((c) => c[0]).filter((r) => r.length > 20).map((r) => {
    const mid = Math.floor(r.length / 2);
    return [...thin(r.slice(0, mid + 1), 0.006).slice(0, -1), ...thin(r.slice(mid), 0.006)].map(([x, y]) => [+x.toFixed(4), +y.toFixed(4)]);
  });
  mkdirSync("public/map", { recursive: true });
  writeFileSync("public/map/pakistan.json", JSON.stringify(rings));
  console.log("outline", rings.map((r) => r.length));
}
const only = process.argv[2];
await Promise.all([only !== "outline" && towns(), only !== "towns" && outline()]);
