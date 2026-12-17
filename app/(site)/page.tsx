import { Hero } from "@/components/Hero";
import { TypesAndCities } from "@/components/TypesAndLocalities";
import { BrokerDesk } from "@/components/BrokerDesk";
import { Overseas } from "@/components/Overseas";
import { CtaBand } from "@/components/BottomSections";
import { UnderOneRoof } from "@/components/UnderOneRoof";
import { MotionRoot } from "@/components/Motion";
import { SEC, ServiceTiles } from "@/components/home/Discover";
import { RouteCards } from "@/components/home/RouteCards";
import { MarketMap } from "@/components/home/MarketMap";
import { BudgetExplorer } from "@/components/home/BudgetExplorer";
import { ChapterRail } from "@/components/home/ChapterRail";
import { HomeListings } from "@/components/home/HomeListings";
import { FeaturedAgents, VideoTestimonials } from "@/components/home/People";
import { HomeTools, SeoLinks } from "@/components/home/HomeTools";
import type { Metadata } from "next";
import { BASE_OPEN_GRAPH, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Zamulk: Property for Sale & Rent in Pakistan | Houses, Plots & Flats in Lahore, Islamabad, Karachi" },
  description:
    "Verified houses, plots and flats for sale and rent in Lahore, Islamabad, Rawalpindi, Karachi and across Pakistan. Re-confirmed listings, verified agents, new projects, price trends and overseas property inspections.",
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

      {/* 1 · Services: what Zamulk does for you */}
      <div id="ch-services" className="scroll-mt-[96px]">
        <ServiceTiles />
        <UnderOneRoof />
        <RouteCards />
      </div>

      {/* 2 · Market: price map and area comparison, then what your budget buys */}
      <div id="ch-market" className="scroll-mt-[96px]">
        <MarketMap />
        <BudgetExplorer />
      </div>

      {/* 3 · Discover: types and cities before any listing */}
      <div id="ch-discover" className="scroll-mt-[96px]">
        <TypesAndCities />
      </div>

      {/* 4 · Listings: one soft band holds every listing block and the agents */}
      <div id="ch-listings" className="mt-[44px] scroll-mt-[96px] bg-[linear-gradient(180deg,#f4f8fe_0%,#f7faff_100%)] pb-[44px] lg:mt-[64px] lg:pb-[64px]">
        <HomeListings />
        <FeaturedAgents />
      </div>

      {/* 5 · For you: overseas, agencies, tools */}
      <div id="ch-tools" className="scroll-mt-[96px]">
        <div className={`${SEC} sec-gap`}>
          <div className="overflow-hidden rounded-[28px] ring-1 ring-brand-600/10">
            <Overseas />
          </div>
        </div>
        <div className={`${SEC} sec-gap`}>
          <BrokerDesk />
        </div>
        <HomeTools />
      </div>

      {/* 6 · Community and locations */}
      <div id="ch-community" className="scroll-mt-[96px]">
        <VideoTestimonials />
        <SeoLinks />
        <CtaBand />
      </div>

      <ChapterRail
        chapters={[
          { id: "ch-services", label: "Services" },
          { id: "ch-market", label: "Market & budget" },
          { id: "ch-discover", label: "Types & cities" },
          { id: "ch-listings", label: "Listings & agents" },
          { id: "ch-tools", label: "Overseas & tools" },
          { id: "ch-community", label: "Reviews & locations" },
        ]}
      />
      <MotionRoot />
    </main>
  );
}
