import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight, Building, CalendarDays, Car, Landmark, Rotate3d, ShieldCheck, Trees, Waypoints } from "lucide-react";
import { Crumbs, HelpBand, SectionHead, Wrap } from "@/components/site/kit";
import { ListingCard } from "@/components/site/ListingCard";
import { SocietyMap } from "@/components/map/SocietyMap";
import { PhaseTabs } from "@/components/site/PhaseTabs";
import { SizePrices, SocietyRowCard } from "@/components/site/SocietyParts";
import { MotionRoot } from "@/components/Motion";
import { delay } from "@/components/motion-utils";
import { areaOf } from "@/lib/areas";
import { siblings } from "@/lib/browse";
import { makerOf } from "@/lib/makers";
import { formatPKR } from "@/lib/listings";
import { EMPTY, search, searchHref, slugify } from "@/lib/search";
import { SOCIETIES, getCity, getSociety, pkrShort, societyPath } from "@/lib/places";

type P = { params: Promise<{ city: string; slug: string }> };

export function generateStaticParams() {
  return SOCIETIES.map((s) => ({ city: s.city, slug: s.slug }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { city: c, slug } = await params;
  const s = getSociety(slug, c);
  if (!s) return {};
  const city = getCity(s.city)?.name ?? "";
  return {
    title: `${s.name}, ${city}: map, prices and plots`,
    description: `${s.name} ${city} by ${s.developer}. ${s.status}. Plot sizes ${s.sizes.join(", ")}, prices from PKR ${pkrShort(s.priceFrom)}. Search the society map for available properties.`,
    alternates: { canonical: societyPath(s) },
  };
}

export default function Page({ params }: P) {
  return (
    <Suspense fallback={<div className="h-[70vh] animate-pulse bg-[linear-gradient(180deg,#eaf3fe,#ffffff)]" />}>
      <Content params={params} />
    </Suspense>
  );
}

const HL_ICON = [ShieldCheck, Landmark, Car, Trees, Waypoints];
const marlaOf = (size: string) => (/kanal/i.test(size) ? parseFloat(size) * 20 || 20 : parseFloat(size) || 5);

async function Content({ params }: P) {
  const { city: c, slug } = await params;
  const s = getSociety(slug, c);
  if (!s) notFound();
  const city = getCity(s.city)!;
  const area = areaOf(s.city, slugify(s.name));
  const place = { city: s.city, area: slugify(s.name) };
  const homes = area ? search("buy", { ...EMPTY, ...place, status: "verified" }) : [];
  const nearby = SOCIETIES.filter((x) => x.slug !== s.slug && x.city === s.city)
    .concat(SOCIETIES.filter((x) => x.city !== s.city))
    .slice(0, 3);

  // per-marla price for this society, derived from its entry price
  const perMarla = s.priceFrom / marlaOf(s.sizes[0]);
  const sizeRows = s.sizes.map((z) => {
    const v = perMarla * marlaOf(z) * (marlaOf(z) >= 20 ? 0.95 : 1);
    return { label: z, lo: v, hi: v * 1.32 };
  });
  // Blocks with something for sale, counted from the listings themselves.
  const sale = area ? search("buy", { ...EMPTY, ...place }) : [];
  const phases = (area?.blocks ?? []).flatMap((name) => {
    const here = sale.filter((l) => l.block === name);
    if (!here.length) return [];
    return [{ name, listings: here.length, from: formatPKR(Math.min(...here.map((l) => l.price))), sizes: [...new Set([...here].sort((x, y) => x.marla - y.marla).map((l) => l.area))].slice(0, 4).join(", "), href: searchHref("buy", { ...place, block: slugify(name) }) }];
  });

  const maker = area && makerOf(area);
  const group = area && siblings(area);
  const facts = [
    [ShieldCheck, "Approval", s.status, "bg-[#e7f7ee] text-verified"],
    [Building, "Made by", s.developer, "bg-brand-50 text-brand-600"],
    [CalendarDays, "Possession", s.possession, "bg-brand-50 text-brand-600"],
    [Waypoints, "Plot sizes", s.sizes.join(" · "), "bg-brand-50 text-brand-600"],
  ] as const;

  return (
    <main className="pb-[30px]">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <Image src={s.img} alt="" fill priority sizes="100vw" className="hero-settle object-cover object-[70%_center]" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(8_26_58/0.94)_0%,rgb(8_26_58/0.8)_34%,rgb(8_26_58/0.3)_64%,rgb(8_26_58/0.05)_88%)]" />
        </div>
        <div className="relative mx-auto max-w-[1440px] px-[18px] pt-[20px] pb-[30px] text-white sm:px-[32px] lg:px-[44px] lg:pt-[30px] lg:pb-[40px]">
          <div className="[&_a]:text-white/80 [&_a:hover]:text-white [&_span]:text-white/80 [&_[aria-current]]:font-semibold [&_[aria-current]]:text-white">
            <Crumbs items={[["Societies", "/societies"], [city.name, `/societies/${city.slug}`], [s.name]]} />
          </div>
          <div className="hero-rise mt-[16px] w-fit rounded-full border border-white/40 px-[12px] py-[4px] text-[12.5px] font-semibold">
            {city.name} · Housing society
          </div>
          <h1 className="font-display mt-[10px] text-[32px] leading-[1.08] font-extrabold sm:text-[40px] xl:text-[46px]">
            <span className="mask-line">
              <span>{s.name}</span>
            </span>
          </h1>
          <div className="hero-rise mt-[14px] flex flex-wrap gap-[8px]" style={{ animationDelay: "0.2s" }}>
            {s.highlights.map((h, i) => {
              const I = HL_ICON[i % HL_ICON.length];
              return (
                <span key={h} className="flex items-center gap-[7px] rounded-[12px] border border-white/15 bg-white/12 px-[12px] py-[7px] text-[13px] font-semibold backdrop-blur-md">
                  <I className="size-[15px] text-white/90" strokeWidth={1.8} /> {h}
                </span>
              );
            })}
          </div>
          <div className="hero-rise mt-[18px] flex flex-wrap items-center gap-x-[22px] gap-y-[12px]" style={{ animationDelay: "0.3s" }}>
            <div className="flex items-baseline gap-[10px]">
              <span className="text-[14px] text-white/80">Prices from</span>
              <span className="font-display text-[28px] font-extrabold">PKR {pkrShort(s.priceFrom)}</span>
            </div>
            <span className="hidden h-[30px] w-px bg-white/30 sm:block" />
            <Link href="/vision360/360-tour" className="flex h-[42px] items-center gap-[8px] rounded-full bg-white px-[16px] text-[13.5px] font-semibold text-ink transition hover:bg-brand-50">
              <Rotate3d className="size-[17px] text-brand-600" /> 360° society tour
            </Link>
          </div>
        </div>
      </section>

      <Wrap className="pt-[18px]">
        <div className="grid grid-cols-1 gap-[10px] sm:grid-cols-2 lg:grid-cols-[1fr_1.2fr_1fr_1.4fr]">
          {facts.map(([I, l, v, tone], i) => (
            <div key={l} className="card flex items-center gap-[12px] p-[14px]" data-reveal style={delay(i * 50)}>
              <span className={`grid size-[44px] shrink-0 place-items-center rounded-full ${tone}`}>
                <I className="size-[21px]" strokeWidth={1.8} />
              </span>
              <span className="min-w-0">
                <span className="block text-[13.5px] font-bold text-ink">{l}</span>
                <span className="block truncate text-[13px] text-[#3d4b60]">{v}</span>
              </span>
            </div>
          ))}
        </div>
      </Wrap>

      {group && (
        <Wrap className="mt-[22px]">
          <div className="flex flex-wrap items-baseline justify-between gap-[10px]">
            <h2 className="text-[15.5px] font-semibold text-ink">
              {group.name} has {group.word} here
            </h2>
            {maker && (
              <Link href={`/developers/${maker.slug}`} className="text-[14px] font-medium text-brand-600 hover:underline">
                More by {maker.name}
              </Link>
            )}
          </div>
          <ul className="swipe-row -mx-[18px] mt-[10px] flex gap-[8px] overflow-x-auto px-[18px] sm:mx-0 sm:flex-wrap sm:px-0">
            {group.parts.map((p) => (
              <li key={p.name} className="shrink-0">
                <Link href={p.href} aria-current={p.on ? "page" : undefined} className={`flex h-[36px] items-center gap-[6px] rounded-full border px-[14px] text-[13.5px] whitespace-nowrap transition ${p.on ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-line text-ink hover:border-brand-400"}`}>
                  {p.name} <span className="text-[12.5px] text-muted tabular-nums">{p.n}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Wrap>
      )}

      {area && (
        <Wrap className="mt-[34px]">
          <SectionHead dash title={`${s.name} on the map`} />
          <div className="mt-[14px]">
            <SocietyMap area={area} />
          </div>
        </Wrap>
      )}

      {phases.length > 0 && (
        <Wrap className="mt-[34px]">
          <SectionHead dash title="Phases & blocks" />
          <div className="mt-[14px]">
            <PhaseTabs phases={phases} />
          </div>
        </Wrap>
      )}

      <Wrap className="mt-[34px]">
        <SizePrices rows={sizeRows} />
      </Wrap>

      {homes.length > 0 && (
        <Wrap className="mt-[38px]">
          <SectionHead
            dash
            title="Verified listings in this society"
            action={
              <Link href={searchHref("buy", { ...place, status: "verified" })} className="flex items-center gap-[6px] text-[14px] font-semibold text-brand-600 hover:underline">
                See all {homes.length} <ArrowRight className="size-[15px]" />
              </Link>
            }
          />
          <div className="mt-[14px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-3">
            {homes.slice(0, 3).map((l) => (
              <ListingCard key={l.id} l={l} />
            ))}
          </div>
        </Wrap>
      )}

      <Wrap className="mt-[38px]">
        <SectionHead dash title="Nearby and similar societies" />
        <div className="mt-[14px] grid grid-cols-1 gap-[14px] md:grid-cols-3">
          {nearby.map((x, i) => (
            <SocietyRowCard key={x.slug} s={x} i={i} />
          ))}
        </div>
      </Wrap>
      <HelpBand title={`Thinking about ${s.name}?`} sub="We’ll check the plot’s documents and approvals before you pay a token. Free for Zamulk users." />
      <MotionRoot />
    </main>
  );
}
