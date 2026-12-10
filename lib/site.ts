/** Canonical public origin, used for metadata, sitemap and structured data. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3005");

export const SITE_NAME = "Zamulk";
export const SITE_TAGLINE = "Find a home that’s actually available";
export const SITE_DESCRIPTION =
  "Verified homes, plots and rentals across Pakistan, re-confirmed every week. Deal with verified brokers, post what you want, explore new projects and book property inspections from abroad.";

/** Shared Open Graph block (WhatsApp, Facebook, LinkedIn). Pages that set `openGraph` must spread this, or they lose the image. */
export const OG_IMAGE = {
  url: "/og/zamulk-share.jpg",
  width: 1200,
  height: 630,
  alt: "Zamulk: find a home that’s actually available. Verified listings, real brokers, fast replies.",
  type: "image/jpeg",
};
export const BASE_OPEN_GRAPH = {
  type: "website" as const,
  siteName: SITE_NAME,
  locale: "en_PK",
  title: `${SITE_NAME} | ${SITE_TAGLINE}`,
  description: "Verified listings, real brokers, fast replies. Buy, rent, explore new projects or book an inspection from abroad.",
  images: [OG_IMAGE],
};
