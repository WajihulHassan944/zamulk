import type { Metadata } from "next";
import { Camera, Eye, Globe2, Timer } from "lucide-react";
import { HelpBand, PageHero, SectionHead, Steps, TrustStrip, Wrap } from "@/components/site/kit";
import { Pano360 } from "@/components/site/Pano360";
import { V360Card, V360Packages, V360_GROUPS, V360_STEPS, quote } from "@/components/site/V360Parts";
import { WhatsAppIcon } from "@/components/icons";
import { MotionRoot } from "@/components/Motion";
import { VISION360 } from "@/lib/market";

export const metadata: Metadata = {
  title: "Vision360: virtual tours, 3D, street view and GIS",
  description: "360° virtual tours, society tours, 3D walkthroughs, street view, map making and GIS for owners, agents and developers.",
  alternates: { canonical: "/vision360" },
};

const ROOMS = [
  { name: "Terrace", img: "/img/gallery-terrace.jpg" },
  { name: "Living & dining", img: "/img/gallery-dining.jpg" },
  { name: "Kitchen", img: "/img/gallery-kitchen.jpg" },
  { name: "Master bedroom", img: "/img/gallery-bedroom.jpg" },
];

const TRUST = [
  [Timer, "48 hours", "From shoot to live tour"],
  [Camera, "One visit", "For most homes"],
  [Globe2, "Seen worldwide", "Buyers in Dubai, London, Toronto"],
  [Eye, "More enquiries", "Tour listings get more serious calls"],
] as const;

export default function Page() {
  return (
    <main className="pb-[30px]">
      <PageHero compact photo="/img/gallery-terrace.jpg" crumbs={[["Vision360"]]} eyebrow="Vision360 by Zamulk" title="See it properly" accent="before you visit" sub="Virtual tours, 3D and mapping that let buyers in Dubai, London or Lahore walk a property as if they were there.">
        <div className="flex flex-wrap gap-[10px]">
          <a href={quote("a Vision360 shoot")} target="_blank" rel="noreferrer" className="flex h-[42px] items-center gap-[8px] rounded-full bg-[#25d366] px-[16px] text-[13.5px] font-semibold text-white transition hover:brightness-105">
            <WhatsAppIcon className="size-[16px]" /> Book a shoot
          </a>
          <a href="#tour" className="flex h-[42px] items-center gap-[8px] rounded-full border border-brand-200 bg-white/80 px-[16px] text-[13.5px] font-semibold text-ink backdrop-blur transition hover:border-brand-400">
            Try a sample tour
          </a>
        </div>
      </PageHero>
      <Wrap className="relative z-10 mt-[22px]">
        <TrustStrip items={TRUST} />
      </Wrap>
      <Wrap className="mt-[40px]">
        <SectionHead id="tour" title="Try a sample tour" sub="Drag to look around, or pick a room. This is exactly what your buyers see." />
        <div className="mt-[14px]">
          <Pano360 rooms={ROOMS} />
        </div>
      </Wrap>
      {V360_GROUPS.map((g) => {
        const items = g.slugs.map((s) => VISION360.find((v) => v.slug === s)!).filter(Boolean);
        return (
          <Wrap key={g.title} className="mt-[40px]">
            <SectionHead title={g.title} />
            <div className={`mt-[14px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 ${items.length === 3 ? "xl:grid-cols-3" : items.length === 4 ? "xl:grid-cols-4" : ""}`}>
              {items.map((v, i) => (
                <V360Card key={v.slug} v={v} i={i} />
              ))}
            </div>
          </Wrap>
        );
      })}
      <Wrap className="mt-[40px]">
        <SectionHead title="How a shoot works" />
        <div className="mt-[14px]">
          <Steps steps={V360_STEPS} />
        </div>
      </Wrap>
      <Wrap className="mt-[40px]">
        <SectionHead title="Packages" sub="Every quote is tailored to the property. These are the packages most clients start from." />
        <div className="mt-[14px]">
          <V360Packages />
        </div>
      </Wrap>
      <HelpBand title="Book a Vision360 shoot" sub="Most homes are captured in a single visit, with the tour live within 48 hours." />
      <MotionRoot />
    </main>
  );
}
