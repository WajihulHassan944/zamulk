import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SectionHead, Wrap } from "@/components/site/kit";
import { SocietyCard } from "@/components/site/SocietyCard";
import { MotionRoot } from "@/components/Motion";
import { SearchResults } from "@/components/search/SearchResults";
import { CITIES, PROPERTY_TYPES, PURPOSES, getCity, parseListingSlug, societiesIn } from "@/lib/places";

/** The search filter closest to each page's property type */
const SEARCH_TYPE: Record<string, string> = { house: "house", flat: "flat", room: "flat", seasonal: "flat", plot: "plot", land: "plot", shop: "shop", office: "shop", building: "shop", warehouse: "shop", farmhouse: "farmhouse" };

export function generateStaticParams() {
  return CITIES.flatMap((c) => PROPERTY_TYPES.flatMap((t) => (t.rent ? PURPOSES : PURPOSES.slice(0, 1)).map((p) => ({ city: c.slug, slug: `${t.slug}-for-${p}` }))));
}

type P = { params: Promise<{ city: string; slug: string }> };

async function resolve(params: P["params"]) {
  const { city, slug } = await params;
  const c = getCity(city);
  const q = parseListingSlug(slug);
  return c && q ? { c, ...q } : undefined;
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const r = await resolve(params);
  if (!r) return {};
  const { c, type, purpose } = r;
  return {
    title: `${type.plural} for ${purpose} in ${c.name}`,
    description: `Verified ${type.plural.toLowerCase()} for ${purpose} in ${c.name}, re-confirmed by their agents. Filter by society, size and budget, and contact the agent on WhatsApp.`,
    alternates: { canonical: `/${c.slug}/${type.slug}-for-${purpose}` },
  };
}

export default function Page({ params }: P) {
  return (
    <Suspense fallback={<div className="h-[70vh] animate-pulse bg-[linear-gradient(180deg,#eaf3fe,#ffffff)]" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: P) {
  const r = await resolve(params);
  if (!r) notFound();
  const { c, type, purpose } = r;
  const label = `${type.plural} for ${purpose} in ${c.name}`;
  const socs = societiesIn(c.slug);

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "All cities", item: "/all-cities" },
              { "@type": "ListItem", position: 2, name: c.name, item: `/${c.slug}` },
              { "@type": "ListItem", position: 3, name: label },
            ],
          }).replace(/</g, "\\u003c"),
        }}
      />
      <SearchResults purpose={purpose === "rent" ? "rent" : "buy"} base={{ city: c.slug, type: SEARCH_TYPE[type.slug] ?? "" }} heading={label} />

      {socs.length > 0 && (
        <Wrap className="pb-[40px]">
          <SectionHead title={`Societies in ${c.name}`} />
          <div className="mt-[16px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-3">
            {socs.map((s, i) => (
              <SocietyCard key={s.slug} s={s} i={i} wide />
            ))}
          </div>
        </Wrap>
      )}
      <MotionRoot />
    </main>
  );
}
