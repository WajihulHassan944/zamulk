import { Hero } from "@/components/Hero";
import { FreshListings } from "@/components/FreshListings";
import { Localities, PropertyTypes } from "@/components/TypesAndLocalities";
import { BrokerDesk } from "@/components/BrokerDesk";
import { Overseas } from "@/components/Overseas";
import { MarketInsights, Projects } from "@/components/ProjectsInsights";
import { Agencies, CtaBand, SmartTools, Testimonials, WantedBar } from "@/components/BottomSections";
import { UnderOneRoof } from "@/components/UnderOneRoof";
import { MotionRoot } from "@/components/Motion";
import type { Metadata } from "next";
import { BASE_OPEN_GRAPH, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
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
      <UnderOneRoof />
      <FreshListings />
      <PropertyTypes />
      <Localities />
      <BrokerDesk />
      <Overseas />
      <Projects />
      <MarketInsights />
      <Agencies />
      <Testimonials />
      <WantedBar />
      <SmartTools />
      <CtaBand />
      <MotionRoot />
    </main>
  );
}
