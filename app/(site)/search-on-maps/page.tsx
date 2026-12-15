import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Map, MousePointer2, Ruler } from "lucide-react";
import { HelpBand, PageHero, Wrap } from "@/components/site/kit";
import { MapDraw } from "@/components/site/MapDraw";
import { MotionRoot } from "@/components/Motion";
import { formatPKR, listings } from "@/lib/listings";

export const metadata: Metadata = {
  title: "Search property on the map: draw an area",
  description: "Draw a box on a society map to see every verified property inside it. Measure plots and explore societies on the map.",
  alternates: { canonical: "/search-on-maps" },
};

export default function Page() {
  const pins = listings
    .filter((l) => l.society === "Bahria Town Phase 8")
    .filter((l, i, a) => a.findIndex((x) => x.pin.x === l.pin.x && x.pin.y === l.pin.y) === i)
    .map((l) => ({ id: l.id, x: l.pin.x, y: l.pin.y, title: l.title, sub: l.block, price: formatPKR(l.price, { short: true }) + (l.purpose === "rent" ? "/mo" : ""), img: l.img, href: `${l.path}` }));
  return (
    <main className="pb-[30px]">
      <PageHero compact crumbs={[["Search on maps"]]} eyebrow="Map search" title="Draw where you" accent="want to live" sub="Drag a box over any part of the society map and see every verified property inside it, with prices on the pins.">
        <div className="flex flex-wrap gap-[8px]">
          {[
            [MousePointer2, "Draw to search", "#map"],
            [Ruler, "Measure a plot", "/calculate-area-on-maps"],
            [Map, "Societies on maps", "/societies"],
          ].map(([I, l, h]) => {
            const Ico = I as typeof Map;
            return (
              <Link key={l as string} href={h as string} className="flex h-[40px] items-center gap-[7px] rounded-[11px] border border-line bg-white px-[13px] text-[13.5px] font-semibold text-ink transition hover:border-brand-300">
                <Ico className="size-[15px] text-brand-600" /> {l as string}
              </Link>
            );
          })}
        </div>
      </PageHero>
      <Wrap className="mt-[30px]">
        <div id="map" className="scroll-mt-[110px]">
          <div className="mb-[12px] flex items-center justify-between">
            <div className="text-[16px] font-bold text-ink">Bahria Town Phase 8, Rawalpindi</div>
            <Link href="/society/rawalpindi/bahria-town-phase-8" className="flex items-center gap-[5px] text-[13.5px] font-semibold text-brand-600 hover:underline">
              Society details <ArrowRight className="size-[14px]" />
            </Link>
          </div>
          <MapDraw img="/img/map-bt8.jpg" alt="Bahria Town Phase 8 map" pins={pins} tools aspect={16 / 10} imgAspect={2 / 3} resultsHref="/properties/buy" />
        </div>
      </Wrap>
      <HelpBand />
      <MotionRoot />
    </main>
  );
}
