import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HelpBand, PageHero, SectionHead, Wrap } from "@/components/site/kit";
import { SocietyCard } from "@/components/site/SocietyCard";
import { MotionRoot } from "@/components/Motion";
import { cityStats } from "@/lib/cityStats";
import { CITIES, SOCIETIES } from "@/lib/places";

export const metadata: Metadata = {
  title: "Housing societies in Pakistan: maps, approvals and prices",
  description: "Compare housing societies by city: NOC status, phases, plot sizes, prices and society maps you can search by drawing an area.",
  alternates: { canonical: "/societies" },
};

export default function SocietiesIndex() {
  return (
    <main className="pb-[30px]">
      <PageHero compact crumbs={[["Societies"]]} eyebrow="Society directory" title="Every society," accent="checked and mapped" sub="Approvals, phases, plot sizes and prices for Pakistan’s housing societies, with maps you can search by drawing an area." />
      <Wrap className="mt-[30px]">
        <div className="swipe-row flex gap-[8px] overflow-x-auto pb-[4px]">
          {CITIES.map((c) => ({ ...c, n: cityStats(c.slug).societies })).map((c) => (
            <Link key={c.slug} href={`/societies/${c.slug}`} className="flex h-[40px] shrink-0 items-center gap-[8px] rounded-full border border-line bg-white px-[14px] text-[13.5px] font-semibold text-ink transition hover:border-brand-300 hover:text-brand-600">
              {c.name} {c.n > 0 && <span className="rounded-full bg-page px-[7px] text-[11.5px] text-muted">{c.n}</span>}
            </Link>
          ))}
        </div>
      </Wrap>
      <Wrap className="mt-[30px]">
        <SectionHead eyebrow="Most searched" title="Popular societies" action={<Link href="/calculate-area-on-maps" className="flex items-center gap-[6px] text-[14px] font-semibold text-brand-600 hover:underline">Measure a plot on the map <ArrowRight className="size-[15px]" /></Link>} />
        <div className="mt-[18px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-3">
          {SOCIETIES.map((s, i) => (
            <SocietyCard key={s.slug} s={s} i={i} />
          ))}
        </div>
      </Wrap>
      <HelpBand title="Is a society genuine?" sub="Ask us before you pay a token. We’ll check its approval status and the plot’s documents for you." />
      <MotionRoot />
    </main>
  );
}
