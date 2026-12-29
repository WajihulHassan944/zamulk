import Image from "next/image";
import Link from "next/link";
import { Building2, Home, KeyRound, Landmark, MapPinned } from "lucide-react";
import { Crumbs, SectionHead, Wrap, type Crumb } from "./kit";
import { cityStats } from "@/lib/cityStats";
import { cityRate } from "@/lib/rates";
import { CITIES, PROPERTY_TYPES, pkrShort, societiesIn, type City, type PropType, type Purpose, societyPath } from "@/lib/places";

export function CityBanner({ c, title, accent, sub, crumbs }: { c: City; title?: string; accent?: string; sub?: string; crumbs?: Crumb[] }) {
  const n = cityStats(c.slug);
  const count = (v: number) => v.toLocaleString("en-PK");
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0">
        <Image src={c.img} alt="" fill priority sizes="100vw" className="hero-settle object-cover object-[70%_center]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(8_26_58/0.94)_0%,rgb(8_26_58/0.82)_32%,rgb(8_26_58/0.35)_62%,rgb(8_26_58/0.05)_85%)]" />
        <div className="absolute inset-x-0 bottom-0 h-[40%] bg-[linear-gradient(0deg,rgb(8_26_58/0.45),transparent)] lg:hidden" />
      </div>
      <div className="relative mx-auto max-w-[1440px] px-[18px] pt-[20px] pb-[30px] text-white sm:px-[32px] lg:px-[44px] lg:pt-[30px] lg:pb-[40px]">
        <div className="[&_a]:text-white/80 [&_a:hover]:text-white [&_span]:text-white/80 [&_[aria-current]]:font-semibold [&_[aria-current]]:text-white">
          <Crumbs items={crumbs ?? [["All cities", "/all-cities"], [c.name]]} />
        </div>
        <h1 className="font-display mt-[16px] max-w-[640px] text-[32px] leading-[1.08] font-extrabold sm:text-[40px] xl:text-[46px]">
          <span className="mask-line">
            <span>{title ?? "Property in"}</span>
          </span>{" "}
          <span className="mask-line" style={{ animationDelay: "0.08s" }}>
            <span className="text-[#4fb0ff]">{accent ?? c.name}</span>
          </span>
        </h1>
        <p className="hero-rise mt-[10px] max-w-[560px] text-[14.5px] text-white/88 lg:text-[16px]" style={{ animationDelay: "0.2s" }}>
          {sub ?? c.blurb}
        </p>
        <div className="hero-rise mt-[22px] grid max-w-[940px] grid-cols-2 gap-[10px] md:grid-cols-4" style={{ animationDelay: "0.3s" }}>
          {[
            ...(n.total ? [[Home, count(n.buy), "For sale"], [KeyRound, count(n.rent), "For rent"]] : []),
            ...(n.societies ? [[MapPinned, count(n.societies), n.societies === 1 ? "Society" : "Societies & areas"]] : []),
            ...(cityRate(c.slug) ? [[Landmark, `PKR ${pkrShort(c.avgMarla)}`, "Avg per marla"]] : []),
          ].map(([I, v, l]) => {
            const Ico = I as typeof Building2;
            return (
              <div key={l as string} className="flex items-center gap-[12px] rounded-[14px] border border-white/18 bg-white/10 px-[14px] py-[12px] backdrop-blur-md">
                <Ico className="size-[24px] shrink-0 text-white/90 max-sm:hidden" strokeWidth={1.5} />
                <div className="min-w-0">
                  <div className="truncate text-[17px] leading-tight font-extrabold">{v as string}</div>
                  <div className="truncate text-[12px] text-white/72">{l as string}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function PopularSearches({ c, type, purpose = "sale" }: { c: City; type?: PropType; purpose?: Purpose }) {
  const t = type ?? PROPERTY_TYPES[0];
  const links: [string, string, "home" | "city" | "society"][] = [
    ...societiesIn(c.slug).map((s) => [`${t.plural} for ${purpose} in ${s.name}`, societyPath(s), "society"] as [string, string, "society"]),
    ...PROPERTY_TYPES.filter((x) => x.slug !== t.slug && (purpose === "sale" || x.rent))
      .slice(0, 6)
      .map((x) => [`${x.plural} for ${purpose} in ${c.name}`, `/${c.slug}/${x.slug}-for-${purpose}`, "home"] as [string, string, "home"]),
    ...CITIES.filter((x) => x.slug !== c.slug)
      .slice(0, 6)
      .map((x) => [`${t.plural} for ${purpose} in ${x.name}`, `/${x.slug}/${t.slug}-for-${purpose}`, "city"] as [string, string, "city"]),
  ].slice(0, 12);
  const ICON = { home: Home, city: Building2, society: MapPinned };
  return (
    <Wrap className="mt-[50px]">
      <SectionHead dash title={`Popular searches in ${c.name}`} />
      <div className="mt-[16px] grid grid-cols-1 gap-[10px] sm:grid-cols-2 lg:grid-cols-4">
        {links.map(([l, h, k]) => {
          const I = ICON[k];
          return (
            <Link key={h + l} href={h} className="group flex items-center gap-[10px] rounded-[12px] border border-line bg-white px-[14px] py-[11px] text-[13.5px] text-ink shadow-[0_2px_10px_-8px_rgb(15_42_82/0.4)] transition hover:border-brand-300 hover:text-brand-700">
              <I className="size-[16px] shrink-0 text-brand-600" strokeWidth={1.7} />
              <span className="truncate">{l}</span>
            </Link>
          );
        })}
      </div>
    </Wrap>
  );
}
