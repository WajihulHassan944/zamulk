import { Hero } from "@/components/Hero";
import { MotionRoot } from "@/components/Motion";
import { UnderOneRoof } from "@/components/UnderOneRoof";
import { AuctionBand } from "@/components/home/AuctionBand";
import { Browse } from "@/components/home/Browse";
import { BudgetExplorer } from "@/components/home/BudgetExplorer";
import { HomeListings } from "@/components/home/HomeListings";
import { HomePair } from "@/components/home/HomePair";
import { HomeTools, SeoLinks } from "@/components/home/HomeTools";
import { MarketMap } from "@/components/home/MarketMap";
import { FeaturedAgents } from "@/components/home/People";
import { RouteCards } from "@/components/home/RouteCards";
import type { Metadata } from "next";
import { BASE_OPEN_GRAPH, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Zamulk: Property for Sale & Rent in Pakistan | Houses, Plots & Flats in Lahore, Islamabad, Karachi" },
  description:
    "Verified houses, plots and flats for sale and rent in Lahore, Islamabad, Rawalpindi, Karachi and across Pakistan. Re-confirmed listings, verified agents, new projects, area prices and overseas property inspections.",
  keywords: ["property for sale in Pakistan", "houses for sale in Lahore", "plots for sale in Islamabad", "house for rent in Rawalpindi", "flats for sale in Karachi", "Bahria Town", "DHA", "real estate Pakistan"],
  alternates: { canonical: "/" },
  openGraph: { ...BASE_OPEN_GRAPH, url: "/" },
};

/** Organization + WebSite structured data for search engines (sitelinks search box, brand logo). */
const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#org`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/brand/zamulk-logo.png`,
      description: SITE_DESCRIPTION,
      areaServed: "PK",
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
      inLanguage: ["en-PK", "ur-PK"],
      publisher: { "@id": `${SITE_URL}/#org` },
    },
  ],
};

export default function Home() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c") }} />
      <Hero />
      <HomeListings />
      <RouteCards />
      <Browse />
      <AuctionBand />
      <MarketMap />
      <BudgetExplorer />
      <FeaturedAgents />
      <HomePair />
      <UnderOneRoof />
      <HomeTools />
      <SeoLinks />
      <MotionRoot />
    </main>
  );
}
