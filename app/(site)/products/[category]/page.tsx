import type { Metadata } from "next";
import { Suspense } from "react";
import { DirectoryCategory, SECTION_META } from "@/components/site/Directory";

type P = { params: Promise<{ category: string }> };
const M = SECTION_META.products;

export function generateStaticParams() {
  return M.cats.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { category } = await params;
  const c = M.cats.find((x) => x.slug === category);
  if (!c) return {};
  return { title: `${c.label} · ${M.label}`, description: c.blurb, alternates: { canonical: `/products/${c.slug}` } };
}

export default function Page({ params }: P) {
  return (
    <Suspense fallback={<div className="h-[60vh] animate-pulse bg-page" />}>
      <DirectoryCategory section="products" params={params} />
    </Suspense>
  );
}
