import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CityBanner } from "@/components/site/CityParts";
import { HelpBand, SectionHead, Wrap } from "@/components/site/kit";
import { SocietyCard } from "@/components/site/SocietyCard";
import { MotionRoot } from "@/components/Motion";
import { CITIES, SOCIETIES, getCity, societiesIn } from "@/lib/places";

type P = { params: Promise<{ city: string }> };

export function generateStaticParams() {
  return CITIES.map((c) => ({ city: c.slug }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const c = getCity((await params).city);
  if (!c) return {};
  return {
    title: `Housing societies in ${c.name}`,
    description: `${c.societies} housing societies in ${c.name}: approvals, phases, plot sizes, prices and maps.`,
    alternates: { canonical: `/societies/${c.slug}` },
  };
}

export default function Page({ params }: P) {
  return (
    <Suspense fallback={<div className="h-[70vh] animate-pulse bg-[linear-gradient(180deg,#eaf3fe,#f5f8fc)]" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: P) {
  const c = getCity((await params).city);
  if (!c) notFound();
  const socs = societiesIn(c.slug);
  const others = SOCIETIES.filter((s) => s.city !== c.slug).slice(0, 3);
  return (
    <main className="pb-[30px]">
      <CityBanner c={c} title={`Housing societies in ${c.name}`} sub={`Approvals, phases, plot sizes and prices for ${c.societies} societies in ${c.name}.`} crumbs={[["Societies", "/societies"], [c.name]]} />
      <Wrap className="mt-[36px]">
        {socs.length > 0 ? (
          <>
            <SectionHead title={`${socs.length} featured ${socs.length === 1 ? "society" : "societies"}`} sub="Tap a society for its map, phases and available properties." />
            <div className="mt-[18px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-3">
              {socs.map((s, i) => (
                <SocietyCard key={s.slug} s={s} i={i} />
              ))}
            </div>
          </>
        ) : (
          <div className="card p-[22px] text-[14px] text-[#3d4b60]" data-reveal>
            We’re mapping {c.name}’s societies now. In the meantime, <Link href={`/${c.slug}`} className="font-semibold text-brand-600 hover:underline">browse property in {c.name}</Link> or ask us about a specific society.
          </div>
        )}
      </Wrap>
      {others.length > 0 && (
        <Wrap className="mt-[50px]">
          <SectionHead eyebrow="Elsewhere" title="Societies in other cities" />
          <div className="mt-[18px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-3">
            {others.map((s, i) => (
              <SocietyCard key={s.slug} s={s} i={i} />
            ))}
          </div>
        </Wrap>
      )}
      <HelpBand />
      <MotionRoot />
    </main>
  );
}
