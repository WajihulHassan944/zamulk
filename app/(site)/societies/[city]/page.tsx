import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SocietiesPage } from "@/components/site/SocietiesPage";
import { CITIES, getCity } from "@/lib/places";

type P = { params: Promise<{ city: string }> };

export function generateStaticParams() {
  return CITIES.map((c) => ({ city: c.slug }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const c = getCity((await params).city);
  if (!c) return {};
  return {
    title: `Housing societies in ${c.name}`,
    description: `Housing societies in ${c.name}: every phase, who made it, prices and homes for sale.`,
    alternates: { canonical: `/societies/${c.slug}` },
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
  const c = getCity((await params).city);
  if (!c) notFound();
  return <SocietiesPage city={c.slug} />;
}
