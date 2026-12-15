import { Hero } from "@/components/Hero";
import { PropertyTypes } from "@/components/TypesAndLocalities";
import { BrokerDesk } from "@/components/BrokerDesk";
import { Overseas } from "@/components/Overseas";
import { CtaBand, WantedBar } from "@/components/BottomSections";
import { Concierge } from "@/components/home/Concierge";
import { MotionRoot } from "@/components/Motion";
import { MajorCities, ServiceTiles } from "@/components/home/Discover";
import { RouteCards } from "@/components/home/RouteCards";
import { NearbyListings, RentByCity, VerifiedListings } from "@/components/home/HomeListings";
import { FeaturedAgents, VideoTestimonials } from "@/components/home/People";
import { AreaInsights, InvestmentAdvisor } from "@/components/home/Invest";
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
      <ServiceTiles />
      <Concierge />
      <RouteCards />
      <PropertyTypes />
      <MajorCities />
      <VerifiedListings />
      <RentByCity />
      <FeaturedAgents />
      <NearbyListings />
      <InvestmentAdvisor />
      <AreaInsights />
      <div className="h-[44px] lg:h-[60px]" />
      <Overseas />
      <BrokerDesk />
      <HomeTools />
      <VideoTestimonials />
      <div className="h-[16px]" />
      <WantedBar />
      <SeoLinks />
      <CtaBand />
      <MotionRoot />
    </main>
  );
}
