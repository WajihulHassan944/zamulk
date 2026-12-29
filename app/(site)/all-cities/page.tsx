import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Building2 } from "lucide-react";
import { HelpBand, PageHead, SectionHead, Wrap } from "@/components/site/kit";
import { TownList } from "@/components/site/TownList";
import { MotionRoot } from "@/components/Motion";
import { delay } from "@/components/motion-utils";
import { cityStats } from "@/lib/cityStats";
import { CITIES, pkrShort } from "@/lib/places";
import { cityRate } from "@/lib/rates";

export const metadata: Metadata = {
  title: "Property in every city of Pakistan",
  description: "Browse verified houses, flats, plots and commercial property in Islamabad, Rawalpindi, Lahore, Karachi, Faisalabad and more.",
  alternates: { canonical: "/all-cities" },
};

export default function AllCitiesPage() {
  const live = CITIES.map((c) => cityStats(c.slug).total).filter(Boolean);
  const total = live.reduce((a, n) => a + n, 0);
  const [feature, ...rest] = CITIES.slice(0, 4);
  return (
    <main className="pb-[30px]">
      <PageHead crumbs={[["All cities"]]} title="Every city in Pakistan" sub={`${total.toLocaleString("en-PK")} listings in ${live.length} cities today. Search any other city or town below.`} />

      <Wrap className="mt-[24px]">
        <div className="grid grid-cols-1 gap-[14px] lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <CityTile c={feature} big />
          <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2 lg:grid-cols-1">
            {rest.slice(0, 2).map((c, i) => (
              <CityTile key={c.slug} c={c} i={i + 1} />
            ))}
          </div>
        </div>
        <div className="mt-[14px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[rest[2], ...CITIES.slice(4)].map((c, i) => (
            <CityTile key={c.slug} c={c} i={i} small />
          ))}
        </div>
      </Wrap>
      <Wrap className="sec-gap">
        <SectionHead id="towns" title="All cities and towns" sub="Towns with no homes yet show the closest cities that have them." />
        <div className="mt-[16px]">
          <TownList counts={Object.fromEntries(CITIES.map((c) => [c.slug, cityStats(c.slug).total]))} />
        </div>
        <p className="mt-[14px] text-[12.5px] text-muted">
          Town names and positions from{" "}
          <a href="https://www.geonames.org" target="_blank" rel="noreferrer" className="underline hover:text-ink">
            GeoNames
          </a>
          , CC BY 4.0.
        </p>
      </Wrap>
      <HelpBand title="Looking in a smaller town?" sub="Tell us where and we’ll find you an agent who works there." />
      <MotionRoot />
    </main>
  );
}

function CityTile({ c, big, small, i = 0 }: { c: (typeof CITIES)[number]; big?: boolean; small?: boolean; i?: number }) {
  const { total } = cityStats(c.slug);
  return (
    <Link href={`/${c.slug}`} className={`group relative block overflow-hidden rounded-[20px] ${big ? "h-[300px] lg:h-full lg:min-h-[420px]" : small ? "h-[210px]" : "h-[200px]"}`} data-reveal style={delay(i * 60)}>
      <Image src={c.img} alt={`Property in ${c.name}`} fill sizes={big ? "(min-width:1024px) 55vw, 100vw" : "(min-width:1280px) 25vw, (min-width:640px) 50vw, 100vw"} className="object-cover transition duration-700 group-hover:scale-[1.05]" />
      <span className="absolute inset-0 bg-[linear-gradient(180deg,rgb(6_20_45/0.05)_30%,rgb(6_20_45/0.82))]" />
      <span className="absolute inset-x-0 bottom-0 p-[16px] text-white sm:p-[20px]">
        <span className="text-[12px] font-semibold text-white/75">{c.province}</span>
        <span className={`font-display flex items-center gap-[8px] font-extrabold ${big ? "text-[34px]" : "text-[22px]"}`}>
          {c.name} <ArrowRight className="size-[18px] transition group-hover:translate-x-[4px]" />
        </span>
        {big && <span className="mt-[4px] block max-w-[440px] text-[14px] text-white/85">{c.blurb}</span>}
        <span className="mt-[8px] flex flex-wrap gap-[8px] text-[12px] font-semibold">
          <span className="flex items-center gap-[5px] rounded-full bg-white/18 px-[9px] py-[4px] backdrop-blur">
            <Building2 className="size-[13px]" /> {total ? `${total.toLocaleString("en-PK")} listings` : "No listings yet"}
          </span>
          {cityRate(c.slug) && <span className="rounded-full bg-white/18 px-[9px] py-[4px] backdrop-blur">PKR {pkrShort(c.avgMarla)} a marla</span>}
        </span>
      </span>
    </Link>
  );
}
