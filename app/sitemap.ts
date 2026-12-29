import type { MetadataRoute } from "next";
import { BUILDERS } from "@/lib/builders";
import { ARTICLES, THREADS, articlePath } from "@/lib/content";
import { pickedListings } from "@/lib/listings";
import { NETWORK_CATS, PRODUCT_CATS, SERVICE_CATS, VISION360 } from "@/lib/market";
import { NAV_GROUPS } from "@/lib/nav";
import { CITIES, PROPERTY_TYPES, SOCIETIES, societyPath } from "@/lib/places";
import { profileSlugs } from "@/lib/agents";
import { projectPath, projects } from "@/lib/projects";
import { CATEGORY_TYPES } from "@/lib/routes";
import { SITE_URL } from "@/lib/site";

type Freq = "daily" | "weekly" | "monthly";

const TOP: Record<string, [number, Freq]> = {
  "/": [1, "daily"],
  "/properties/buy": [0.9, "daily"],
  "/properties/rent": [0.9, "daily"],
  "/projects": [0.8, "weekly"],
  "/wanted": [0.7, "daily"],
  "/agents": [0.7, "weekly"],
  "/all-cities": [0.8, "weekly"],
  "/societies": [0.8, "weekly"],
};

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string, priority: number, changeFrequency: Freq) => ({ url: `${SITE_URL}${path}`, changeFrequency, priority });
  const nav = Array.from(new Set(["/", ...NAV_GROUPS.flatMap((g) => g.links.map(([, h]) => h))])).filter((h) => !h.includes("#"));
  return [
    ...nav.map((h) => url(h, ...(TOP[h] ?? [0.6, "monthly" as Freq]))),
    ...(["buy", "rent"] as const).flatMap((p) => Object.entries(CATEGORY_TYPES).flatMap(([cat, types]) => [url(`/properties/${p}/${cat}`, 0.7, "daily"), ...types.map((t) => url(`/properties/${p}/${cat}/${t}`, 0.7, "daily"))])),
    ...CITIES.map((c) => url(`/${c.slug}`, 0.8, "daily")),
    ...CITIES.flatMap((c) => PROPERTY_TYPES.flatMap((t) => (t.rent ? ["sale", "rent"] : ["sale"]).map((p) => url(`/${c.slug}/${t.slug}-for-${p}`, 0.7, "daily")))),
    ...projects.map((p) => url(projectPath(p), 0.7, "weekly")),
    ...profileSlugs.map((s) => url(`/agents/${s}`, 0.6, "weekly")),
    ...CITIES.map((c) => url(`/societies/${c.slug}`, 0.6, "weekly")),
    ...SOCIETIES.map((s) => url(societyPath(s), 0.7, "weekly")),
    ...BUILDERS.map((b) => url(`/developers/${b.slug}`, 0.6, "weekly")),
    ...ARTICLES.map((a) => url(articlePath(a), 0.6, "monthly")),
    ...THREADS.map((t) => url(`/forum/${t.slug}`, 0.5, "weekly")),
    ...PRODUCT_CATS.map((c) => url(`/products/${c.slug}`, 0.5, "weekly")),
    ...SERVICE_CATS.map((c) => url(`/services/${c.slug}`, 0.5, "weekly")),
    ...NETWORK_CATS.map((c) => url(`/networks/${c.slug}`, 0.4, "monthly")),
    ...VISION360.map((v) => url(`/vision360/${v.slug}`, 0.5, "monthly")),
    ...pickedListings.map((l) => url(`${l.path}`, 0.6, "weekly")),
  ];
}
