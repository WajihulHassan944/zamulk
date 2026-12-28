import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { HelpBand, SectionHead, Wrap } from "@/components/site/kit";
import { CityBanner, PopularSearches } from "@/components/site/CityParts";
import { ListingCard, listingsFor } from "@/components/site/ListingCard";
import { SocietyCard } from "@/components/site/SocietyCard";
import { MotionRoot } from "@/components/Motion";
import { cityStats } from "@/lib/cityStats";
import { CITIES, PROPERTY_TYPES, getCity, pkrShort, societiesIn } from "@/lib/places";

export function generateStaticParams() {
  return CITIES.map((c) => ({ city: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ city: string }> }): Promise<Metadata> {
  const c = getCity((await params).city);
  if (!c) return {};
  const n = cityStats(c.slug);
  return {
    title: `Property for sale and rent in ${c.name}`,
    description: `${n.total ? `${n.total.toLocaleString("en-PK")} houses` : "Houses"}, flats, plots and commercial properties in ${c.name}.${n.societies > 1 ? ` ${n.societies} societies and areas,` : ""} ${n.societies > 1 ? "average" : "Average"} PKR ${pkrShort(c.avgMarla)} per marla.`,
    alternates: { canonical: `/${c.slug}` },
  };
}

export default function CityPage({ params }: { params: Promise<{ city: string }> }) {
  return (
    <Suspense fallback={<div className="h-[70vh] animate-pulse bg-[linear-gradient(180deg,#eaf3fe,#ffffff)]" />}>
      <CityContent params={params} />
    </Suspense>
  );
}

async function CityContent({ params }: { params: Promise<{ city: string }> }) {
  const c = getCity((await params).city);
  if (!c) notFound();
  const socs = societiesIn(c.slug);
  const homes = listingsFor({ city: c.name }).filter((l) => l.verified).slice(0, 6);

  return (
    <main className="pb-[30px]">
      <CityBanner c={c} />

      <Wrap className="mt-[40px]">
        <SectionHead eyebrow="Browse by type" title={`What are you looking for in ${c.name}?`} />
        {(["sale", "rent"] as const).map((purpose) => (
          <div key={purpose} className="mt-[18px]">
            <div className="text-[14px] font-medium text-muted">For {purpose}</div>
            <div className="mt-[10px] flex flex-wrap gap-[8px]">
              {PROPERTY_TYPES.filter((t) => purpose === "sale" || t.rent).map((t) => (
                <Link key={t.slug} href={`/${c.slug}/${t.slug}-for-${purpose}`} className="flex h-[40px] items-center rounded-full border border-line px-[16px] text-[14px] text-ink transition hover:border-brand-400 hover:text-brand-600">
                  {t.plural}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </Wrap>

      {socs.length > 0 && (
        <Wrap className="mt-[54px]">
          <SectionHead
            eyebrow="Housing societies"
            title={`Popular societies in ${c.name}`}
            action={
              <Link href={`/societies/${c.slug}`} className="flex items-center gap-[6px] text-[14px] font-semibold text-brand-600 hover:underline">
                Societies in {c.name} <ArrowRight className="size-[15px]" />
              </Link>
            }
          />
          <div className="mt-[18px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-3">
            {socs.map((s, i) => (
              <SocietyCard key={s.slug} s={s} i={i} />
            ))}
          </div>
        </Wrap>
      )}

      <Wrap className="mt-[54px]">
        <SectionHead eyebrow="Fresh this week" title={homes.length ? `Verified listings in ${c.name}` : `Verified listings near ${c.name}`} sub={homes.length ? undefined : `New ${c.name} listings are being verified. Meanwhile, here are freshly re-confirmed homes in Rawalpindi.`} />
        <div className="mt-[18px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-3">
          {(homes.length ? homes : listingsFor({}).filter((l) => l.verified).slice(0, 3)).map((l) => (
            <ListingCard key={l.id} l={l} />
          ))}
        </div>
      </Wrap>

      <PopularSearches c={c} />
      <HelpBand title={`Looking in ${c.name}?`} sub="Tell us your budget and area. A verified local agent will reply on WhatsApp within minutes." />
      <MotionRoot />
    </main>
  );
}
