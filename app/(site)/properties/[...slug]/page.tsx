import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import { SearchResults } from "@/components/search/SearchResults";
import { CATEGORY_TYPES, FEEDS, parseSearch, searchPath, searchTypeFor, type Category } from "@/lib/routes";

type P = { params: Promise<{ slug: string[] }> };

/** The common old-site entry points are prerendered; deeper pages render on demand. */
export function generateStaticParams() {
  const out: { slug: string[] }[] = [{ slug: ["buy"] }, { slug: ["rent"] }, ...Object.keys(FEEDS).map((f) => ({ slug: [f] }))];
  for (const purpose of ["buy", "rent"])
    for (const cat of Object.keys(CATEGORY_TYPES) as Category[]) {
      out.push({ slug: [purpose, cat] });
      for (const type of CATEGORY_TYPES[cat]) out.push({ slug: [purpose, cat, type] });
    }
  return out;
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const s = parseSearch((await params).slug);
  if (!s || s.purpose === "wanted") return {};
  const where = "Lahore, Islamabad, Rawalpindi, Karachi and across Pakistan";
  return {
    title: s.page > 1 ? `${s.title} (page ${s.page})` : s.title,
    description: `${s.title.replace(" in Pakistan", "")} in ${where}. See which are verified by Zamulk. Filter by society, price, size, beds and baths, and contact the agent on WhatsApp.`,
    alternates: { canonical: s.feed ? `/properties/${s.feed}` : searchPath({ ...s, page: s.page }) },
  };
}

export default function Page({ params }: P) {
  return (
    <Suspense fallback={<div className="h-[80vh] animate-pulse bg-page" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: P) {
  const s = parseSearch((await params).slug);
  if (!s) notFound();
  if (s.purpose === "wanted") permanentRedirect("/wanted");
  return (
    <main>
      <SearchResults purpose={s.purpose} base={{ type: searchTypeFor(s.cat, s.type) }} heading={s.title} />
    </main>
  );
}
