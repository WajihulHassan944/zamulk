import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HelpBand, Icon, PageHero, SectionHead, Wrap } from "@/components/site/kit";
import { Pano360 } from "@/components/site/Pano360";
import { MotionRoot } from "@/components/Motion";
import { delay } from "@/components/motion-utils";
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

export default function Page() {
  return (
    <main className="pb-[30px]">
      <PageHero compact crumbs={[["Vision360"]]} eyebrow="Vision360 by Zamulk" title="See it properly" accent="before you visit." sub="Virtual tours, 3D and mapping that let buyers in Dubai, London or Lahore walk a property as if they were there." />
      <Wrap className="mt-[30px]">
        <Pano360 rooms={ROOMS} />
      </Wrap>
      <Wrap className="mt-[50px]">
        <SectionHead eyebrow="Services" title="What we capture and build" />
        <div className="mt-[16px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-3">
          {VISION360.map((v, i) => (
            <Link key={v.slug} href={`/vision360/${v.slug}`} className="card hover-lift group flex flex-col overflow-hidden" data-reveal style={delay((i % 6) * 50)}>
              <span className="relative block aspect-[16/9] overflow-hidden">
                <Image src={v.img} alt="" fill sizes="(min-width:1280px) 420px, (min-width:640px) 45vw, 92vw" className="object-cover transition duration-700 group-hover:scale-[1.04]" />
                <span className="absolute bottom-[10px] left-[10px] grid size-[40px] place-items-center rounded-[12px] bg-white/92 text-brand-600 backdrop-blur">
                  <Icon name={v.icon} className="size-[20px]" />
                </span>
              </span>
              <span className="flex flex-1 flex-col p-[15px]">
                <span className="flex items-center justify-between text-[16px] font-bold text-ink group-hover:text-brand-600">
                  {v.title} <ArrowRight className="size-[15px] transition group-hover:translate-x-[3px]" />
                </span>
                <span className="mt-[3px] text-[13.5px] text-muted">{v.tagline}</span>
              </span>
            </Link>
          ))}
        </div>
      </Wrap>
      <HelpBand title="Book a Vision360 shoot" sub="Most homes are captured in a single visit, with the tour live within 48 hours." />
      <MotionRoot />
    </main>
  );
}
