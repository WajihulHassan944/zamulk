import Image from "next/image";
import { Smartphone } from "lucide-react";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { FreshListings } from "@/components/FreshListings";
import { Localities, PropertyTypes } from "@/components/TypesAndLocalities";
import { BrokerDesk } from "@/components/BrokerDesk";
import { Overseas } from "@/components/Overseas";
import { MarketInsights, Projects } from "@/components/ProjectsInsights";
import { Agencies, CtaBand, Footer, SmartTools, Testimonials, WantedBar } from "@/components/BottomSections";
import { MotionRoot } from "@/components/Motion";
import { UnderOneRoof } from "@/components/UnderOneRoof";

function MobileNotice() {
  return (
    <div className="mobile-notice min-h-dvh flex-col items-center justify-center bg-[radial-gradient(120%_80%_at_50%_0%,#e6f0fc_0%,#f5f8fc_60%)] px-8 text-center">
      <Image src="/brand/zamulk-logo.png" alt="Zamulk" width={151} height={138} className="h-[88px] w-auto" priority />
      <div className="mt-10 grid size-16 place-items-center rounded-2xl bg-brand-50">
        <Smartphone className="size-8 text-brand-600" strokeWidth={1.8} />
      </div>
      <h1 className="font-display mt-6 text-[30px] leading-tight font-extrabold text-ink">
        Phone version
        <br />
        coming soon
      </h1>
      <p className="mt-3 max-w-[300px] text-[16px] text-muted">
        We’re crafting a premium mobile experience. Please open Zamulk on a desktop or laptop for now.
      </p>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <MobileNotice />
      <div className="desktop-site">
        <MotionRoot />
        <Header />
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
        </main>
        <Footer />
      </div>
    </>
  );
}
