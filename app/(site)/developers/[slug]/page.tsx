import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MotionRoot } from "@/components/Motion";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { HelpBand, PageHead, Wrap } from "@/components/site/kit";
import { areaPath } from "@/lib/browse";
import { BUILDERS, getBuilder } from "@/lib/builders";
import { familyWith, shortName } from "@/lib/makers";
import { searchHref } from "@/lib/search";

type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => BUILDERS.map((b) => ({ slug: b.slug }));

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const b = getBuilder((await params).slug);
  if (!b) return {};
  return { title: `${b.name}: ${b.societies.length ? "societies and phases" : "projects and payment plans"}`, description: `${b.full}. ${b.about}`, alternates: { canonical: `/developers/${b.slug}` } };
}

export default function Page({ params }: P) {
  return (
    <Suspense fallback={<div className="h-[70vh]" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: P) {
  const b = getBuilder((await params).slug);
  if (!b) notFound();
  const cities = [...new Set(b.societies.map((a) => a.city))].map((city) => ({ city, all: b.societies.filter((a) => a.city === city).sort((x, y) => x.name.localeCompare(y.name, undefined, { numeric: true })) })).sort((x, y) => y.all.length - x.all.length);
  return (
    <main className="pb-[30px]">
      <PageHead crumbs={[["Developers", "/developers"], [b.name]]} title={b.name} sub={b.about}>
        <p className="mt-[12px] flex flex-wrap gap-x-[20px] gap-y-[4px] text-[14px] text-ink">
          {b.full !== b.name && <span>{b.full}</span>}
          <span>{b.kind}</span>
          <span>{b.cities.join(", ")}</span>
        </p>
      </PageHead>
      {cities.map(({ city, all }) => {
        const f = familyWith(all[0]);
        return (
          <Wrap key={city} className="mt-[30px]">
            <div className="flex flex-wrap items-baseline justify-between gap-[10px]">
              <h2 className="font-display text-[21px] font-bold text-ink lg:text-[25px]">{all[0].cityName}</h2>
              <Link href={f ? searchHref("buy", { city, area: f.slug }) : searchHref("buy", { city, maker: b.slug })} className="text-[14px] font-medium text-brand-600 hover:underline">
                Homes for sale
              </Link>
            </div>
            <ul className="mt-[14px] grid grid-cols-2 gap-[10px] sm:grid-cols-3 lg:grid-cols-4">
              {all.map((a) => (
                <li key={a.slug}>
                  <Link href={areaPath(a)} className="block h-full rounded-[13px] border border-line px-[15px] py-[12px] transition hover:border-brand-400 hover:bg-[#f7fbff]">
                    <span className="block text-[14.5px] font-semibold text-ink">{shortName(a, familyWith(a))}</span>
                    <span className="block truncate text-[13px] text-muted">{a.blocks.length ? `${a.blocks.length} blocks` : "Homes and plots"}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Wrap>
        );
      })}
      {b.projects.length > 0 && (
        <Wrap className="mt-[30px]">
          <h2 className="font-display text-[21px] font-bold text-ink lg:text-[25px]">Projects and payment plans</h2>
          <div className="mt-[14px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-4">
            {b.projects.map((p, i) => (
              <ProjectCard key={p.id} p={p} i={i} />
            ))}
          </div>
          <p className="mt-[12px] text-[12.5px] text-muted">*Estimates until the developer confirms them.</p>
        </Wrap>
      )}
      <HelpBand title={`A question about ${b.name}?`} sub="Ask us before you pay a token. We’ll check approvals and the plot’s documents for you." />
      <MotionRoot />
    </main>
  );
}
