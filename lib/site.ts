/** Canonical public origin, used for metadata, sitemap and structured data. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3005");

export const SITE_NAME = "Zamulk";
export const SITE_TAGLINE = "Find a home that’s actually available";
export const SITE_DESCRIPTION =
  "Verified homes, plots and rentals across Pakistan, re-confirmed every week. Deal with verified brokers, post what you want, explore new projects and book property inspections from abroad.";
