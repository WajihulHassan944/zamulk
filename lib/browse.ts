/** City, then its societies, then their phases: worked out once on the server for the society, city and developer pages. */
import { AREAS, slugify, type Area } from "./areas";
import { kindOf } from "./kinds";
import { listings } from "./listings";
import { FAMILIES, familyWith, makerOf, shortName, type Maker } from "./makers";
import { cityShots, ownShot, type Shot } from "./photos";
import { SOCIETIES, societyPath } from "./places";
import { phasesOf, searchHref } from "./search";

export type Leaf = { name: string; href: string; n: number };
/** A home in as few characters as it takes to filter by: group, for rent, price, marla, on instalments, verified. */
export type Tiny = [group: "homes" | "plots" | "commercial", rent: 0 | 1, price: number, marla: number, instalments: 0 | 1, verified: 0 | 1];
export type Row = Leaf & {
  slug: string;
  maker?: { slug: string; name: string };
  /** "8 phases" */
  word?: string;
  parts?: Leaf[];
  shot: Shot;
  /** where it is on the little map of its city: indexes into dotsOf(city) */
  spots: number[];
  homes: Tiny[];
  /** has a page of its own, with approval, plot sizes and a map */
  guide: boolean;
};

const inArea = new Map<string, typeof listings>();
for (const l of listings) inArea.set(`${l.city}/${l.society}`, [...(inArea.get(`${l.city}/${l.society}`) ?? []), l]);
const listed = (a: Area) => inArea.get(`${a.cityName}/${a.name}`) ?? [];
const homes = (a: Area) => listed(a).length;
const tiny = (l: (typeof listings)[number]): Tiny => [kindOf(l.kind)!.group, l.purpose === "rent" ? 1 : 0, l.price, l.marla, l.plan ? 1 : 0, l.verified ? 1 : 0];

const areasOf = (city: string) => AREAS.filter((a) => a.city === city);
/** Every society of a city as a point on a square, north up, 0 to 100 with room round the edge. */
export function dotsOf(city: string): [number, number][] {
  const all = areasOf(city);
  const [n, s, e, w] = [Math.max(...all.map((a) => a.lat)), Math.min(...all.map((a) => a.lat)), Math.max(...all.map((a) => a.lng)), Math.min(...all.map((a) => a.lng))];
  const flat = Math.cos((((n + s) / 2) * Math.PI) / 180); // a degree east is shorter than a degree north
  const span = Math.max(n - s, (e - w) * flat) || 1;
  return all.map((a) => [Math.round(50 + (((a.lng - (e + w) / 2) * flat) / span) * 72), Math.round(50 - ((a.lat - (n + s) / 2) / span) * 72)]);
}

/** The society's own page where it has one, otherwise its homes for sale. */
export function areaPath(a: Area) {
  const s = SOCIETIES.find((x) => x.city === a.city && slugify(x.name) === a.slug);
  return s ? societyPath(s) : searchHref("buy", { city: a.city, area: a.slug });
}
const leaf = (a: Area, name = a.name): Leaf => ({ name, href: areaPath(a), n: homes(a) });
const brief = (m?: Maker) => m && { slug: m.slug, name: m.name };

export function societyRows(city: string): Row[] {
  const all = areasOf(city);
  const row = (name: string, slug: string, href: string, areas: Area[], maker?: Maker) => ({ name, slug, href, n: areas.reduce((t, a) => t + homes(a), 0), maker: brief(maker), spots: areas.map((a) => all.indexOf(a)), homes: areas.flatMap(listed).map(tiny), guide: areas.length === 1 && !href.includes("?"), areas });
  const groups = FAMILIES.filter((f) => f.city === city).map((f) => ({ ...row(f.name, f.slug, searchHref("buy", { city, area: f.slug }), f.areas, f.maker), word: phasesOf(f), parts: f.areas.map((a) => leaf(a, shortName(a, f))) }));
  const single = all.filter((a) => !familyWith(a)).map((a) => row(a.name, a.slug, areaPath(a), [a], makerOf(a)));
  const rows = [...groups, ...single].sort((a, b) => b.n - a.n);
  // Its own photo first, then one of the city, then a home that is on sale there; no picture twice while there is another
  const own = new Set(rows.flatMap((r) => ownShot(city, r.name)?.src ?? []));
  const spare = cityShots(city).filter((s) => !own.has(s.src));
  const used = new Set<string>();
  return rows.map(({ areas, ...r }) => {
    const mine = ownShot(city, r.name);
    const imgs = areas.flatMap(listed).map((l) => l.img);
    const shot: Shot = mine ? { src: mine.src } : (spare.shift() ?? { src: imgs.find((i) => !used.has(i)) ?? imgs[0] });
    used.add(shot.src);
    return { ...r, shot };
  });
}

/** The other phases beside one society. */
export function siblings(a: Area) {
  const f = familyWith(a);
  return f ? { name: f.name, word: phasesOf(f), parts: f.areas.map((x) => ({ ...leaf(x, shortName(x, f)), on: x.slug === a.slug })) } : null;
}
