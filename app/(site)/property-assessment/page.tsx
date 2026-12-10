import type { Metadata } from "next";
import { BadgeCheck, FileSearch, Users } from "lucide-react";
import { Assessment } from "@/components/site/Assessment";
import { HelpBand, PageHero, Wrap } from "@/components/site/kit";
import { MotionRoot } from "@/components/Motion";
import { delay } from "@/components/motion-utils";

export const metadata: Metadata = {
  title: "Free property price assessment",
  description: "Find out what your property is worth. Instant estimate online, and a detailed market-based assessment with comparable deals within 24 working hours.",
  alternates: { canonical: "/property-assessment" },
};

export default function Page() {
  return (
    <main className="pb-[30px]">
      <PageHero compact crumbs={[["Price assessment"]]} eyebrow="Free · Market-based" title="What is your property" accent="really worth?" sub="Get an instant estimate from recent deals in the same society, then a detailed assessment from our analysts within 24 working hours. Available from anywhere in the world." />
      <Wrap className="mt-[30px]">
        <Assessment />
      </Wrap>
      <Wrap className="mt-[40px]">
        <div className="grid grid-cols-1 gap-[12px] md:grid-cols-3">
          {[
            [FileSearch, "Comparable deals", "We compare recent sales and asking prices for the same size, block and condition."],
            [Users, "Nearby agents", "Your report lists verified local agents you can visit or call."],
            [BadgeCheck, "Fair and private", "Your details are never shared without your permission."],
          ].map(([I, t, d], i) => {
            const Ico = I as typeof FileSearch;
            return (
              <div key={t as string} className="card p-[18px]" data-reveal style={delay(i * 60)}>
                <Ico className="size-[22px] text-brand-600" strokeWidth={1.8} />
                <div className="mt-[8px] text-[15.5px] font-bold text-ink">{t as string}</div>
                <p className="mt-[4px] text-[13.5px] leading-relaxed text-muted">{d as string}</p>
              </div>
            );
          })}
        </div>
      </Wrap>
      <HelpBand />
      <MotionRoot />
    </main>
  );
}
