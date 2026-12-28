import type { Metadata } from "next";
import { HelpBand, PageHero, RelatedTools, Wrap } from "@/components/site/kit";
import { MeasureMap } from "@/components/map/MeasureMap";
import { MotionRoot } from "@/components/Motion";

export const metadata: Metadata = {
  title: "Calculate plot area on a map",
  description: "Find your society on the street map, tap the corners of any plot and see its area in square feet, marla and kanal.",
  alternates: { canonical: "/calculate-area-on-maps" },
};

export default function Page() {
  return (
    <main className="pb-[30px]">
      <PageHero compact photo="/img/locality-bahria.jpg" crumbs={[["Tools", "/site-map"], ["Area calculator", "/calculate-area"], ["On the map"]]} eyebrow="Free tool" title="Measure a plot" accent="on the map" sub="Find your society, zoom in to the plot and tap each corner. We work out its area in square feet, marla and kanal." />
      <Wrap className="relative z-10 mt-[22px]">
        <MeasureMap />
        <p className="mt-[10px] text-[12.5px] text-muted">This is an estimate. Always confirm the plot’s size with the society’s official records before buying.</p>
      </Wrap>
      <RelatedTools current="/calculate-area-on-maps" />
      <HelpBand title="Need a plot measured on site?" sub="We can arrange a surveyor to confirm the dimensions against society records." />
      <MotionRoot />
    </main>
  );
}
