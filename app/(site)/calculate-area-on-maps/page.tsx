import type { Metadata } from "next";
import { HelpBand, PageHead, RelatedTools, Wrap } from "@/components/site/kit";
import { MeasureMap } from "@/components/map/MeasureMap";
import { MotionRoot } from "@/components/Motion";

export const metadata: Metadata = {
  title: "Calculate plot area on a map",
  description: "Search any street or society in Pakistan, tap the corners of any plot and see its area in square feet, marla and kanal.",
  alternates: { canonical: "/calculate-area-on-maps" },
};

export default function Page() {
  return (
    <main className="pb-[30px]">
      <PageHead crumbs={[["Area calculator", "/calculate-area"], ["Measure on the map"]]} title="Measure a plot" sub="Search the street or society, then tap each corner of the plot. You get its size in square feet, marla and kanal." />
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
