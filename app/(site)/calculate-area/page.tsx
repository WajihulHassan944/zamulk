import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Map } from "lucide-react";
import { AreaTools } from "@/components/site/AreaTools";
import { HelpBand, PageHero, RelatedTools, SectionHead, Wrap } from "@/components/site/kit";
import { MotionRoot } from "@/components/Motion";

export const metadata: Metadata = {
  title: "Area calculator: Marla, Kanal, sq ft, sq yd and acres",
  description: "Convert Marla, Kanal, square feet, square yards, square metres and acres, or calculate a plot’s area from its length and width. Supports 225 and 272.25 sq ft Marla.",
  alternates: { canonical: "/calculate-area" },
};

const SIZES: [string, number][] = [
  ["3 Marla", 3],
  ["5 Marla", 5],
  ["7 Marla", 7],
  ["8 Marla", 8],
  ["10 Marla", 10],
  ["1 Kanal", 20],
  ["2 Kanal", 40],
];
const n = (v: number) => v.toLocaleString("en-PK", { maximumFractionDigits: 2 });

export default function Page() {
  return (
    <main className="pb-[30px]">
      <PageHero compact photo="/img/locality-islamabad.jpg" crumbs={[["Tools", "/site-map"], ["Area calculator"]]} eyebrow="Free tool" title="Area" accent="calculator" sub="Convert between the property area units used in Pakistan, or work out a plot’s size from its dimensions.">
        <div className="flex flex-wrap gap-[10px]">
          <Link href="/calculate-area-on-maps" className="flex h-[42px] items-center gap-[8px] rounded-full border border-brand-200 bg-white/80 px-[16px] text-[13.5px] font-semibold text-ink backdrop-blur transition hover:border-brand-400">
            <Map className="size-[16px] text-brand-600" /> Measure on a map
          </Link>
          <Link href="/glossary" className="flex h-[42px] items-center gap-[8px] rounded-full border border-brand-200 bg-white/80 px-[16px] text-[13.5px] font-semibold text-ink backdrop-blur transition hover:border-brand-400">
            <BookOpen className="size-[16px] text-brand-600" /> Property glossary
          </Link>
        </div>
      </PageHero>

      <Wrap className="relative z-10 mt-[22px]">
        <AreaTools />
      </Wrap>

      <Wrap className="mt-[40px]">
        <SectionHead title="Quick reference" sub="Common plot sizes under both Marla standards." />
        <div className="card mt-[14px] overflow-x-auto" data-reveal>
          <table className="w-full min-w-[620px] text-center text-[14px] tabular-nums">
            <thead>
              <tr className="bg-[#f1f6fd] text-ink">
                <th rowSpan={2} className="border-r border-line px-[14px] py-[10px] text-left font-bold">
                  Plot size
                </th>
                <th colSpan={2} className="border-r border-b border-line px-[14px] py-[9px] font-bold">
                  Societies (225 sq ft per Marla)
                </th>
                <th colSpan={2} className="border-b border-line px-[14px] py-[9px] font-bold">
                  Revenue (272.25 sq ft per Marla)
                </th>
              </tr>
              <tr className="bg-[#f1f6fd] text-[13px] text-muted">
                <th className="px-[14px] py-[7px] font-semibold">Sq ft</th>
                <th className="border-r border-line px-[14px] py-[7px] font-semibold">Sq yards</th>
                <th className="px-[14px] py-[7px] font-semibold">Sq ft</th>
                <th className="px-[14px] py-[7px] font-semibold">Sq yards</th>
              </tr>
            </thead>
            <tbody>
              {SIZES.map(([l, m]) => (
                <tr key={l} className="border-t border-line text-ink transition hover:bg-[#f8fbff]">
                  <td className="border-r border-line px-[14px] py-[9px] text-left font-semibold">{l}</td>
                  <td className="px-[14px] py-[9px]">{n(m * 225)}</td>
                  <td className="border-r border-line px-[14px] py-[9px]">{n((m * 225) / 9)}</td>
                  <td className="px-[14px] py-[9px]">{n(m * 272.25)}</td>
                  <td className="px-[14px] py-[9px]">{n((m * 272.25) / 9)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Wrap>

      <RelatedTools current="/calculate-area" />
      <HelpBand title="Need help with area calculations?" sub="Our team can check a plot’s dimensions against society records for you." />
      <MotionRoot />
    </main>
  );
}
