import type { Metadata } from "next";
import { HelpBand, PageHero, RelatedTools, Wrap } from "@/components/site/kit";
import { MapDraw } from "@/components/site/MapDraw";
import { MotionRoot } from "@/components/Motion";

export const metadata: Metadata = {
  title: "Calculate plot area on a map",
  description: "Outline any plot on a society map and instantly see its area in square feet, Marla, Kanal and acres.",
  alternates: { canonical: "/calculate-area-on-maps" },
};

export default function Page() {
  return (
    <main className="pb-[30px]">
      <PageHero compact photo="/img/locality-bahria.jpg" crumbs={[["Tools", "/site-map"], ["Area calculator", "/calculate-area"], ["On the map"]]} eyebrow="Free tool" title="Measure a plot" accent="on the map" sub="Tap each corner of a plot on the society map. We’ll close the shape and work out its area in sq ft, Marla and Kanal." />
      <Wrap className="relative z-10 mt-[22px]">
        <MapDraw mode="measure" tools img="/img/map-bt8.jpg" alt="Bahria Town Phase 8 society map" metersWide={1400} aspect={16 / 10} imgAspect={2 / 3} />
        <p className="mt-[10px] text-[12.5px] text-muted">Areas are estimates from the map’s scale. Always confirm plot dimensions with the society’s official records before buying.</p>
      </Wrap>
      <RelatedTools current="/calculate-area-on-maps" />
      <HelpBand title="Need a plot measured on site?" sub="We can arrange a surveyor to confirm the dimensions against society records." />
      <MotionRoot />
    </main>
  );
}
