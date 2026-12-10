import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HelpBand, Icon, PageHero, SectionHead, Wrap } from "@/components/site/kit";
import { BusinessCard } from "@/components/site/Market";
import { MotionRoot } from "@/components/Motion";
import { delay } from "@/components/motion-utils";
import { BIZ_META, BUSINESSES, type BizKind } from "@/lib/market";

export const metadata: Metadata = {
  title: "Business directory: hotels, hostels, halls and property services",
  description: "Find hotels, hostels, marriage halls, builders, banks and home suppliers near the societies you’re considering.",
  alternates: { canonical: "/business-directory" },
};

const MORE = [
  ["Property services", "/services", "Wrench", "Banks, builders, insurers, maintenance"],
  ["Home & construction products", "/products", "Hammer", "Materials, furniture, appliances, solar"],
  ["Partner network", "/networks", "ShieldCheck", "Member pricing from trusted partners"],
] as const;

export default function Page() {
  const kinds = Object.keys(BIZ_META) as BizKind[];
  return (
    <main className="pb-[30px]">
      <PageHero compact crumbs={[["Business directory"]]} eyebrow="Directory" title="Everything around" accent="your next home." sub="Stay, celebrate and get things done: verified businesses near the societies you’re visiting." />
      <Wrap className="mt-[30px]">
        <div className="grid grid-cols-1 gap-[12px] sm:grid-cols-2 lg:grid-cols-3">
          {[...kinds.map((k) => [BIZ_META[k].title, `/${k}`, BIZ_META[k].icon, BIZ_META[k].sub] as const), ...MORE].map(([t, h, ic, d], i) => (
            <Link key={h} href={h} className="card hover-lift group flex items-start gap-[14px] p-[16px]" data-reveal style={delay(i * 50)}>
              <span className="grid size-[46px] shrink-0 place-items-center rounded-[13px] bg-[linear-gradient(135deg,#e8f2ff,#d6e8ff)] text-brand-600">
                <Icon name={ic} className="size-[22px]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between text-[15.5px] font-bold text-ink group-hover:text-brand-600">
                  {t} <ArrowRight className="size-[15px] transition group-hover:translate-x-[3px]" />
                </span>
                <span className="mt-[2px] block text-[13px] leading-snug text-muted">{d}</span>
              </span>
            </Link>
          ))}
        </div>
      </Wrap>
      <Wrap className="mt-[44px]">
        <SectionHead eyebrow="Featured" title="Popular this month" />
        <div className="mt-[18px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-3">
          {BUSINESSES.slice(0, 6).map((b, i) => (
            <BusinessCard key={b.id} b={b} i={i} />
          ))}
        </div>
      </Wrap>
      <HelpBand title="List your business on Zamulk" sub="Free listing, WhatsApp enquiries and a verified badge after a quick check." />
      <MotionRoot />
    </main>
  );
}
