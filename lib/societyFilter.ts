/** Filters on the societies pages: they look at the homes listed in each society. */
import type { Row } from "./browse";
import { BUY, RENT } from "./routes";
import { SIZES } from "./sizes";

export const NONE = { text: "", rent: "", type: "", max: "", size: "", maker: "", pay: "", verified: "", phases: "", guide: "", sort: "" };
export type F = typeof NONE;

/** The homes of a society that fit, and the cheapest of them. */
export function matching(r: Row, f: F) {
  const size = SIZES.find((s) => s.value === f.size);
  const fit = r.homes.filter(([group, rent, price, marla, pay, verified]) => rent === (f.rent ? 1 : 0) && (!f.type || group === f.type) && (!f.max || price <= +f.max) && (!size || (marla >= size.from && marla <= size.to)) && (!f.pay || pay) && (!f.verified || verified));
  return { n: fit.length, from: fit.length ? Math.min(...fit.map((h) => h[2])) : 0 };
}
/** The society's own page, or its homes with the same filters on. */
export function linkOf(r: Row, f: F, city: string) {
  if (!f.rent && !f.type && !f.max && !f.size && !f.pay && !f.verified) return r.href;
  const p = new URLSearchParams({ city, area: r.slug });
  const size = SIZES.find((s) => s.value === f.size);
  for (const [k, v] of Object.entries({ type: f.type, max: f.max, amin: size?.from ?? 0, amax: size && size.to !== Infinity ? size.to : 0, pay: f.pay && "installments", status: f.verified && "verified" })) if (v) p.set(k, String(v));
  return `${f.rent ? RENT : BUY}?${p}`;
}
