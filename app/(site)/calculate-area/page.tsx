import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Map } from "lucide-react";
import { AreaTools } from "@/components/site/AreaTools";
import { HelpBand, PageHero, Wrap } from "@/components/site/kit";
import { MotionRoot } from "@/components/Motion";

export const metadata: Metadata = {
  title: "Area calculator: Marla, Kanal, sq ft, sq yd and acres",
  description: "Convert Marla, Kanal, square feet, square yards, square metres and acres, or calculate a plot’s area from its length and width.",
  alternates: { canonical: "/calculate-area" },
};

export default function Page() {
  return (
    <main className="pb-[30px]">
      <PageHero compact crumbs={[["Area calculator"]]} eyebrow="Free tool" title="Area calculator" sub="Convert between Marla, Kanal, square feet and acres, or work out a plot’s size from its dimensions. Switch between the 225 and 272.25 sq ft Marla.">
        <div className="flex flex-wrap gap-[10px]">
          <Link href="/calculate-area-on-maps" className="flex h-[42px] items-center gap-[8px] rounded-[11px] border border-line bg-white px-[14px] text-[13.5px] font-semibold text-ink hover:border-brand-300">
            <Map className="size-[16px] text-brand-600" /> Measure on a map <ArrowRight className="size-[14px]" />
          </Link>
          <Link href="/glossary" className="flex h-[42px] items-center gap-[8px] rounded-[11px] border border-line bg-white px-[14px] text-[13.5px] font-semibold text-ink hover:border-brand-300">
            <BookOpen className="size-[16px] text-brand-600" /> Property glossary
          </Link>
        </div>
      </PageHero>
      <Wrap className="mt-[30px]">
        <AreaTools />
      </Wrap>
      <HelpBand title="Not sure what a plot is worth?" sub="Get a free price assessment based on recent deals in the same society." />
      <MotionRoot />
    </main>
  );
}
