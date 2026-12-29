import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { HelpBand, SectionHead, Wrap } from "@/components/site/kit";
import { CityBanner, PopularSearches } from "@/components/site/CityParts";
import { ListingCard, listingsFor } from "@/components/site/ListingCard";
import { SocietyCards } from "@/components/site/SocietyList";
import { MotionRoot } from "@/components/Motion";
import { dotsOf, societyRows } from "@/lib/browse";
import { cityStats } from "@/lib/cityStats";
import { CITIES, PROPERTY_TYPES, getCity } from "@/lib/places";
import { cityRate, pkr } from "@/lib/rates";

export function generateStaticParams() {
  return CITIES.map((c) => ({ city: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ city: string }> }): Promise<Metadata> {
  const c = getCity((await params).city);
  if (!c) return {};
  const n = cityStats(c.slug);
  const rate = cityRate(c.slug);
  return {
    title: `Property for sale and rent in ${c.name}`,
    description: `${n.total ? `${n.total.toLocaleString("en-PK")} houses` : "Houses"}, flats, plots and commercial properties in ${c.name}.${n.societies > 1 ? ` ${n.societies} societies and areas,` : ""} ${rate ? ` Homes ask about ${pkr(rate.homes.v)} a marla.` : ""}`,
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
  const rows = societyRows(c.slug);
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

      {rows.length > 0 && (
        <Wrap className="mt-[54px]">
          <SectionHead title={`Societies in ${c.name}`} sub="Where each one is, who made it, and what it costs today." />
          <div className="mt-[18px]">
            <SocietyCards rows={rows.slice(0, 6)} dots={dotsOf(c.slug)} city={{ slug: c.slug, name: c.name }} />
            {rows.length > 6 && (
              <Link href={`/societies/${c.slug}`} className="mt-[16px] inline-flex h-[42px] items-center rounded-[10px] border border-line px-[18px] text-[14px] font-medium text-ink transition hover:border-brand-400">
                All {rows.length} societies in {c.name}
              </Link>
            )}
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
