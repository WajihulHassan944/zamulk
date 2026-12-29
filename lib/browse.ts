/** City, then its societies, then their phases: worked out once on the server for the society, city and developer pages. */
import { AREAS, slugify, type Area } from "./areas";
import { listings } from "./listings";
import { FAMILIES, familyWith, makerOf, shortName, type Maker } from "./makers";
import { SOCIETIES, societyPath } from "./places";
import { phasesOf, searchHref } from "./search";

export type Leaf = { name: string; href: string; n: number };
export type Row = Leaf & { maker?: { slug: string; name: string }; /** "8 phases" */ word?: string; parts?: Leaf[] };

const counts = new Map<string, number>();
for (const l of listings) counts.set(`${l.city}/${l.society}`, (counts.get(`${l.city}/${l.society}`) ?? 0) + 1);
const homes = (a: Area) => counts.get(`${a.cityName}/${a.name}`) ?? 0;

/** The society's own page where it has one, otherwise its homes for sale. */
export function areaPath(a: Area) {
  const s = SOCIETIES.find((x) => x.city === a.city && slugify(x.name) === a.slug);
  return s ? societyPath(s) : searchHref("buy", { city: a.city, area: a.slug });
}
const leaf = (a: Area, name = a.name): Leaf => ({ name, href: areaPath(a), n: homes(a) });
const brief = (m?: Maker) => m && { slug: m.slug, name: m.name };

export function societyRows(city: string): Row[] {
  const groups = FAMILIES.filter((f) => f.city === city).map((f): Row => {
    const parts = f.areas.map((a) => leaf(a, shortName(a, f)));
    return { name: f.name, href: searchHref("buy", { city, area: f.slug }), n: parts.reduce((t, p) => t + p.n, 0), maker: brief(f.maker), word: phasesOf(f), parts };
  });
  const single = AREAS.filter((a) => a.city === city && !familyWith(a)).map((a): Row => ({ ...leaf(a), maker: brief(makerOf(a)) }));
  return [...groups, ...single].sort((a, b) => b.n - a.n);
}

/** The other phases beside one society. */
export function siblings(a: Area) {
  const f = familyWith(a);
  return f ? { name: f.name, word: phasesOf(f), parts: f.areas.map((x) => ({ ...leaf(x, shortName(x, f)), on: x.slug === a.slug })) } : null;
}
