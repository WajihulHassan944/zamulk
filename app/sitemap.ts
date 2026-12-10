import type { MetadataRoute } from "next";
import { listings } from "@/lib/listings";
import { SITE_URL } from "@/lib/site";

const PAGES: [path: string, priority: number, freq: "daily" | "weekly" | "monthly"][] = [
  ["/", 1, "daily"],
  ["/buy", 0.9, "daily"],
  ["/rent", 0.9, "daily"],
  ["/projects", 0.8, "weekly"],
  ["/wanted", 0.7, "daily"],
  ["/agents", 0.7, "weekly"],
  ["/overseas", 0.7, "monthly"],
  ["/broker-desk", 0.6, "monthly"],
  ["/add-property", 0.5, "monthly"],
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...PAGES.map(([path, priority, changeFrequency]) => ({ url: `${SITE_URL}${path}`, changeFrequency, priority })),
    ...listings.map((l) => ({ url: `${SITE_URL}/property/${l.id}`, changeFrequency: "weekly" as const, priority: 0.6 })),
  ];
}
