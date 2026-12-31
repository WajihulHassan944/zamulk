import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { HelpBand, SectionHead, Wrap } from "@/components/site/kit";
import { CityHero, CityTypes } from "@/components/site/CityHero";
import { PopularSearches } from "@/components/site/CityParts";
import { ListingCard, listingsFor, matchesType } from "@/components/site/ListingCard";
import { SocietyCards } from "@/components/site/SocietyList";
import { MotionRoot } from "@/components/Motion";
import { dotsOf, societyRows } from "@/lib/browse";
import { cityStats } from "@/lib/cityStats";
import { cityShots } from "@/lib/photos";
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
  const here = listingsFor({ city: c.name });
  const homes = here.filter((l) => l.verified).slice(0, 6);
  const n = cityStats(c.slug);
  const rate = cityRate(c.slug);
  // Cities without their own large photo use a real one of the city from the credited set
  const shot = c.img.startsWith("/img/px/") ? undefined : cityShots(c.slug)[0];
  const facts: [string, string][] = [
    ...(n.total ? ([[n.buy.toLocaleString("en-PK"), "for sale"], [n.rent.toLocaleString("en-PK"), "for rent"]] as [string, string][]) : []),
    ...(n.societies ? ([[String(n.societies), n.societies === 1 ? "society" : "societies and areas"]] as [string, string][]) : []),
    ...(rate ? ([[pkr(rate.homes.v), "usual price of a marla"]] as [string, string][]) : []),
  ];
  const types = PROPERTY_TYPES.map((t) => {
    const all = here.filter((l) => matchesType(l, t));
    return { slug: t.slug, plural: t.plural, buy: all.filter((l) => l.purpose === "buy").length, rent: all.filter((l) => l.purpose === "rent").length };
  });

  return (
    <main className="pb-[30px]">
      <CityHero slug={c.slug} name={c.name} blurb={c.blurb} photo={shot?.src ?? c.img} shows={shot?.says} facts={facts} />

      <Wrap className="mt-[44px] lg:mt-[60px]">
        <CityTypes city={c.slug} name={c.name} types={types} />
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
