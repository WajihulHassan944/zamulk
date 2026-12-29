/** Everyone on the developers pages: those who made the societies, and those building new projects. */
import { slugify, type Area } from "./areas";
import { MAKERS, madeBy, type Maker } from "./makers";
import { projects, type Project } from "./projects";

export type Builder = { slug: string; name: string; full: string; kind: string; about: string; societies: Area[]; projects: Project[]; cities: string[] };

const fromMaker = (m: Maker): Builder => {
  const societies = madeBy(m);
  return { slug: m.slug, name: m.name, full: m.full, kind: m.kind, about: m.about, societies, projects: [], cities: [...new Set(societies.map((a) => a.cityName))] };
};
const fromProjects = (name: string): Builder => {
  const mine = projects.filter((p) => p.developer === name);
  const cities = [...new Set(mine.map((p) => p.city))];
  const kinds = [...new Set(mine.flatMap((p) => p.types))].join(", ").toLowerCase();
  return { slug: slugify(name), name, full: name, kind: "Project developer", about: `Building ${kinds} in ${cities.join(" and ")}, sold on monthly instalments.`, societies: [], projects: mine, cities };
};
export const BUILDERS: Builder[] = [...MAKERS.map(fromMaker).filter((b) => b.societies.length), ...[...new Set(projects.map((p) => p.developer))].map(fromProjects)];
export const getBuilder = (slug: string) => BUILDERS.find((b) => b.slug === slug);
export const builderPath = (name: string) => `/developers/${slugify(name)}`;
