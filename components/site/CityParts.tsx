import Image from "next/image";
import Link from "next/link";
import { Building2, Landmark, MapPinned, TrendingUp } from "lucide-react";
import { Crumbs, SectionHead, Wrap, type Crumb } from "./kit";
import { CITIES, PROPERTY_TYPES, pkrShort, type City } from "@/lib/places";

export function CityBanner({ c, title, sub, crumbs }: { c: City; title?: string; sub?: string; crumbs?: Crumb[] }) {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0">
        <Image src={c.img} alt="" fill priority sizes="100vw" className="hero-settle object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(6_20_45/0.88),rgb(6_20_45/0.55)_55%,rgb(6_20_45/0.25))]" />
      </div>
      <div className="relative mx-auto max-w-[1440px] px-[18px] pt-[20px] pb-[34px] text-white sm:px-[32px] lg:px-[44px] lg:pt-[28px] lg:pb-[48px]">
        <div className="[&_a]:text-white/75 [&_a:hover]:text-white [&_span]:text-white/75 [&_[aria-current]]:text-white">
          <Crumbs items={crumbs ?? [["All cities", "/all-cities"], [c.name]]} />
        </div>
        <div className="hero-rise mt-[18px] flex items-center gap-[10px] text-[12px] font-bold tracking-[0.16em] text-[#8cc4ff] uppercase">
          <span className="h-[2px] w-[26px] rounded bg-[#8cc4ff]" /> {c.province}
        </div>
        <h1 className="font-display mt-[10px] max-w-[760px] text-[30px] leading-[1.08] font-extrabold sm:text-[40px] xl:text-[48px]">
          <span className="mask-line">
            <span>{title ?? `Property in ${c.name}`}</span>
          </span>
        </h1>
        <p className="hero-rise mt-[10px] max-w-[580px] text-[14.5px] text-white/85 lg:text-[15.5px]" style={{ animationDelay: "0.2s" }}>
          {sub ?? c.blurb}
        </p>
        <div className="hero-rise mt-[20px] grid max-w-[720px] grid-cols-2 gap-[10px] sm:grid-cols-4" style={{ animationDelay: "0.3s" }}>
          {[
            [Building2, c.listings.toLocaleString("en-PK"), "verified listings"],
            [MapPinned, String(c.societies), "housing societies"],
            [Landmark, `PKR ${pkrShort(c.avgMarla)}`, "avg per marla"],
            [TrendingUp, `+${c.trend}%`, "price, 12 months"],
          ].map(([I, n, l]) => {
            const Ico = I as typeof Building2;
            return (
              <div key={l as string} className="rounded-[14px] border border-white/20 bg-white/10 p-[12px] backdrop-blur-md">
                <Ico className="size-[17px] text-[#8cc4ff]" />
                <div className="mt-[6px] text-[18px] font-extrabold">{n as string}</div>
                <div className="text-[12px] text-white/70">{l as string}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function PopularSearches({ c }: { c: City }) {
  return (
    <Wrap className="mt-[54px]">
      <SectionHead eyebrow="Popular searches" title={`More property in ${c.name}`} />
      <div className="mt-[16px] grid grid-cols-1 gap-x-[24px] gap-y-[6px] text-[14px] sm:grid-cols-2 lg:grid-cols-4">
        {PROPERTY_TYPES.flatMap((t) =>
          (["sale", "rent"] as const).map((p) => (
            <Link key={t.slug + p} href={`/${c.slug}/${t.slug}-for-${p}`} className="truncate py-[4px] text-[#3d4b60] hover:text-brand-600 hover:underline">
              {t.plural} for {p} in {c.name}
            </Link>
          )),
        )}
      </div>
      <div className="mt-[18px] flex flex-wrap gap-[8px]">
        {CITIES.filter((x) => x.slug !== c.slug)
          .slice(0, 8)
          .map((x) => (
            <Link key={x.slug} href={`/${x.slug}`} className="rounded-full border border-line bg-white px-[13px] py-[6px] text-[13px] font-semibold text-ink transition hover:border-brand-300 hover:text-brand-600">
              {x.name}
            </Link>
          ))}
      </div>
    </Wrap>
  );
}
