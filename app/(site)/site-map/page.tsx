import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Wrap } from "@/components/site/kit";
import { MotionRoot } from "@/components/Motion";
import { delay } from "@/components/motion-utils";
import { CITIES, PROPERTY_TYPES, SOCIETIES, societyPath } from "@/lib/places";
import { NAV_GROUPS } from "@/lib/nav";

export const metadata: Metadata = {
  title: "Site map",
  description: "Every page on Zamulk: property search, cities, societies, tools, guides and company pages.",
  alternates: { canonical: "/site-map" },
};

export default function Page() {
  return (
    <main className="pb-[60px]">
      <PageHero compact crumbs={[["Site map"]]} eyebrow="Zamulk" title="Site map" sub="Everything on Zamulk in one place." />
      <Wrap className="mt-[30px]">
        <div className="grid grid-cols-2 gap-[24px] md:grid-cols-3 xl:grid-cols-6">
          {NAV_GROUPS.map((g, i) => (
            <div key={g.title} data-reveal style={delay(i * 40)}>
              <div className="text-[12px] font-bold tracking-[0.14em] text-muted uppercase">{g.title}</div>
              <ul className="mt-[10px] space-y-[7px]">
                {g.links.map(([l, h]) => (
                  <li key={h}>
                    <Link href={h} className="text-[14px] text-ink hover:text-brand-600">
                      {l}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Wrap>
      <Wrap className="mt-[44px]">
        <div className="text-[12px] font-bold tracking-[0.14em] text-muted uppercase">Property by city</div>
        <div className="mt-[12px] grid grid-cols-1 gap-[16px] sm:grid-cols-2 lg:grid-cols-4">
          {CITIES.map((c) => (
            <div key={c.slug} className="card p-[14px]">
              <Link href={`/${c.slug}`} className="text-[15px] font-bold text-ink hover:text-brand-600">
                {c.name}
              </Link>
              <div className="mt-[6px] flex flex-wrap gap-x-[10px] gap-y-[4px] text-[12.5px]">
                {PROPERTY_TYPES.slice(0, 4).flatMap((t) =>
                  (t.rent ? ["sale", "rent"] : ["sale"]).map((p) => (
                    <Link key={t.slug + p} href={`/${c.slug}/${t.slug}-for-${p}`} className="text-muted hover:text-brand-600">
                      {t.plural} for {p}
                    </Link>
                  )),
                )}
              </div>
            </div>
          ))}
        </div>
      </Wrap>
      <Wrap className="mt-[34px]">
        <div className="text-[12px] font-bold tracking-[0.14em] text-muted uppercase">Societies</div>
        <div className="mt-[10px] flex flex-wrap gap-[8px]">
          {SOCIETIES.map((s) => (
            <Link key={s.slug} href={societyPath(s)} className="rounded-full border border-line bg-white px-[12px] py-[6px] text-[13px] font-semibold text-ink hover:border-brand-300 hover:text-brand-600">
              {s.name}
            </Link>
          ))}
        </div>
      </Wrap>
      <MotionRoot />
    </main>
  );
}
