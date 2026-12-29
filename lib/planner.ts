/** What someone can pay for over time: homes and plots on instalments, and new projects, held to the same questions. */
import { BEDS, EMPTY, picks, search, type Query } from "./search";
import { projectPath, projects, type KeysYear, type Project } from "./projects";

export const TYPES = ["Any", "Plot", "Flat", "House", "Shop or office"] as const;
export type Type = (typeof TYPES)[number];
export const SLUG: Record<Type, string> = { Any: "", Plot: "plot", Flat: "flat", House: "house", "Shop or office": "commercial" };
const typeOf = (unit: string): Type => (/plot/i.test(unit) ? "Plot" : /villa|house/i.test(unit) ? "House" : "Flat");

/** The questions only the planner asks. Everything else is an ordinary search filter. */
export type Extra = { show: "" | "sale" | "new"; soon: string; months: string; share: string; stage: string; by: string; sort: string };
export const NO_EXTRA: Extra = { show: "", soon: "", months: "", share: "", stage: "", by: "", sort: "" };

export const SHOW = [{ value: "", label: "Everything" }, { value: "sale", label: "On sale now" }, { value: "new", label: "New projects" }] as const;
export const SOON = [{ value: "", label: "Any time" }, { value: "0", label: "Ready now" }, { value: "2027", label: "By end of 2027" }, { value: "2028", label: "By end of 2028" }, { value: "2029", label: "By end of 2029" }];
export const MONTHS = [{ value: "", label: "Any length" }, ...[1, 2, 3, 4].map((y) => ({ value: String(y * 12), label: `Up to ${y} ${y === 1 ? "year" : "years"}` }))];
export const SHARE = [{ value: "", label: "Any" }, ...[20, 25, 30].map((n) => ({ value: String(n), label: `Up to ${n}%` }))];
export const STAGE = [{ value: "", label: "Any" }, ...["Launching", "Under construction", "Ready to move"].map((v) => ({ value: v, label: v }))];
export const SORT = [{ value: "", label: "Best fit first" }, { value: "down", label: "Least to pay now" }, { value: "monthly", label: "Least each month" }, { value: "months", label: "Paid off soonest" }, { value: "price", label: "Lowest price" }];
export const BUILDING = [...new Set(projects.filter((p) => p.approved).map((p) => p.developer))].sort();

/** Search filters a project says nothing about. With one of these on, projects are left out instead of being guessed at. */
const UNKNOWN: (keyof Query)[] = ["area", "status", "ballot", "tags", "face", "road", "has", "maker", "rmin", "rmax"];
export const leavesOutProjects = (q: Query) => UNKNOWN.some((k) => k !== "area" && q[k]);

export type Fit = { id: string; name: string; sub: string; what: string; img: string; href: string; price: number; down: number; monthly: number; months: number; okDown: boolean; okMonthly: boolean; gap: number };
type Money = { cash: number; monthly: number };
const fit = (m: Money, x: Omit<Fit, "okDown" | "okMonthly" | "gap">): Fit => ({ ...x, okDown: x.down <= m.cash, okMonthly: x.monthly <= m.monthly, gap: Math.max(1, x.down / m.cash) * Math.max(1, x.monthly / m.monthly) });
const byGap = (a: Fit, b: Fit) => a.gap - b.gap || b.price - a.price;
const order = (s: string) => (s ? (a: Fit, b: Fit) => a[s as "price"] - b[s as "price"] || byGap(a, b) : byGap);
const paidAs = (x: Extra, f: Fit) => (!x.months || f.months <= +x.months) && (!x.share || (f.down / f.price) * 100 <= +x.share + 0.5);

/** "10 Marla plot" is 10, "1 Kanal villa" 20, "120 sq yd plot" 4.8. A flat does not say. */
function marlaOf(unit: string) {
  const n = parseFloat(unit);
  return /marla/i.test(unit) ? n : /kanal/i.test(unit) ? n * 20 : /sq yd/i.test(unit) ? n / 25 : 0;
}
function roomsFit(p: Project, unit: string, beds: string) {
  const want = picks(beds);
  if (!want.length) return true;
  if (typeOf(unit) === "Plot") return false;
  const said = /(\d+) bed/.exec(unit);
  return (said ? [+said[1]] : p.beds).some((b) => want.some((w) => (w === BEDS[BEDS.length - 1] ? b >= +w : b === +w)));
}

/** The easiest unit to pay for in each approved project. */
export function inProjects(m: Money, q: Query, x: Extra, city: string, type: Type): Fit[] {
  if (x.show === "sale" || leavesOutProjects(q)) return [];
  return projects
    .filter((p) => p.approved && (!city || p.city === city) && (!x.stage || p.status === x.stage) && (!x.by || p.developer === x.by) && (!x.soon || p.keys.year <= (+x.soon as KeysYear)))
    .flatMap((p) =>
      p.plans
        .filter((u) => (type === "Any" || typeOf(u.unit) === type) && roomsFit(p, u.unit, q.beds) && (!q.min || u.price >= q.min) && (!q.max || u.price <= q.max) && (!(q.amin || q.amax) || (marlaOf(u.unit) >= Math.max(q.amin, 0.1) && (!q.amax || marlaOf(u.unit) <= q.amax))))
        .map((u) => {
          const down = (u.price * p.downPct) / 100;
          return fit(m, { id: p.id, name: p.name, sub: `By ${p.developer} · ${p.location}`, what: `${u.unit}, ${p.keys.year ? `keys ${p.keys.label}*` : "ready now"}`, img: p.img, href: projectPath(p), price: u.price, down, monthly: (u.price - down) / (p.years * 12), months: p.years * 12 });
        })
        .filter((f) => paidAs(x, f))
        .sort(byGap)
        .slice(0, 1),
    )
    .sort(order(x.sort));
}

/** Plots and homes sold on instalments. Asked for soon, a plot must have possession; no seller gives us a later date. */
export function inListings(m: Money, q: Query, x: Extra): Fit[] {
  if (x.show === "new" || x.stage || x.by) return [];
  return search("buy", { ...EMPTY, ...q, pay: "installments", down: 0, monthly: 0 })
    .filter((l) => !x.soon || l.balloted === undefined || l.tags.includes("Possession"))
    .flatMap((l) => (l.plan ? [fit(m, { id: l.id, name: l.title, sub: `${l.block}, ${l.society}, ${l.city}`, what: l.area, img: l.img, href: l.path, price: l.price, ...l.plan })] : []))
    .filter((f) => paidAs(x, f))
    .sort(order(x.sort));
}
export const closest = byGap;
