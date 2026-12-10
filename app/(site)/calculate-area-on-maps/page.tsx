import type { Metadata } from "next";
import { HelpBand, PageHero, Wrap } from "@/components/site/kit";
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
      <PageHero compact crumbs={[["Area calculator", "/calculate-area"], ["On the map"]]} eyebrow="Free tool" title="Measure a plot" accent="right on the map." sub="Tap each corner of a plot on the society map. We’ll close the shape and calculate its area for you." />
      <Wrap narrow className="mt-[30px]">
        <div className="card p-[16px] sm:p-[22px]">
          <div className="mx-auto max-w-[460px]">
            <MapDraw mode="measure" img="/img/map-bt8.jpg" alt="Bahria Town Phase 8 society map" metersWide={1400} />
          </div>
          <p className="mx-auto mt-[12px] max-w-[460px] text-[12px] text-muted">Areas are estimates from the map’s scale. Always confirm plot dimensions with the society’s official records before buying.</p>
        </div>
      </Wrap>
      <HelpBand />
      <MotionRoot />
    </main>
  );
}
