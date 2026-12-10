import { Hero } from "@/components/Hero";
import { FreshListings } from "@/components/FreshListings";
import { Localities, PropertyTypes } from "@/components/TypesAndLocalities";
import { BrokerDesk } from "@/components/BrokerDesk";
import { Overseas } from "@/components/Overseas";
import { MarketInsights, Projects } from "@/components/ProjectsInsights";
import { Agencies, CtaBand, SmartTools, Testimonials, WantedBar } from "@/components/BottomSections";
import { UnderOneRoof } from "@/components/UnderOneRoof";
import { MotionRoot } from "@/components/Motion";

export default function Home() {
  return (
    <main>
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
