import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight, Building, CalendarCheck, Grid3x3, Rotate3d, ShieldCheck, Sparkles } from "lucide-react";
import { Crumbs, HelpBand, SectionHead, Wrap } from "@/components/site/kit";
import { ListingCard, listingsFor } from "@/components/site/ListingCard";
import { MapDraw } from "@/components/site/MapDraw";
import { SocietyCard } from "@/components/site/SocietyCard";
import { MotionRoot } from "@/components/Motion";
import { delay } from "@/components/motion-utils";
import { formatPKR } from "@/lib/listings";
import { SOCIETIES, getCity, getSociety, pkrShort } from "@/lib/places";

type P = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return SOCIETIES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const s = getSociety((await params).slug);
  if (!s) return {};
  const city = getCity(s.city)?.name ?? "";
  return {
    title: `${s.name}, ${city}: map, prices and plots`,
    description: `${s.name} ${city} by ${s.developer}. ${s.status}. Plot sizes ${s.sizes.join(", ")}, prices from PKR ${pkrShort(s.priceFrom)}. Search the society map for available properties.`,
    alternates: { canonical: `/society/${s.slug}` },
  };
}

export default function Page({ params }: P) {
  return (
    <Suspense fallback={<div className="h-[70vh] animate-pulse bg-[linear-gradient(180deg,#eaf3fe,#f5f8fc)]" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: P) {
  const s = getSociety((await params).slug);
  if (!s) notFound();
  const city = getCity(s.city)!;
  const homes = listingsFor({ society: s.name });
  const pins = homes
    .filter((l, i, a) => a.findIndex((x) => x.pin.x === l.pin.x && x.pin.y === l.pin.y) === i)
    .map((l) => ({ id: l.id, x: l.pin.x, y: l.pin.y, title: l.title, price: formatPKR(l.price, { short: true }) + (l.purpose === "rent" ? "/mo" : ""), img: l.img, href: `/property/${l.id}` }));
  const nearby = SOCIETIES.filter((x) => x.slug !== s.slug && x.city === s.city).concat(SOCIETIES.filter((x) => x.city !== s.city)).slice(0, 3);

  const facts = [
    [ShieldCheck, "Approval", s.status],
    [Building, "Developer", s.developer],
    [CalendarCheck, "Possession", s.possession],
    [Grid3x3, "Plot sizes", s.sizes.join(" · ")],
  ] as const;

  return (
    <main className="pb-[30px]">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <Image src={s.img} alt="" fill priority sizes="100vw" className="hero-settle object-cover" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(6_20_45/0.9),rgb(6_20_45/0.55)_60%,rgb(6_20_45/0.3))]" />
        </div>
        <div className="relative mx-auto max-w-[1440px] px-[18px] pt-[20px] pb-[34px] text-white sm:px-[32px] lg:px-[44px] lg:pt-[28px] lg:pb-[46px]">
          <div className="[&_a]:text-white/75 [&_a:hover]:text-white [&_span]:text-white/75 [&_[aria-current]]:text-white">
            <Crumbs items={[["Societies", "/societies"], [city.name, `/societies/${city.slug}`], [s.name]]} />
          </div>
          <div className="hero-rise mt-[18px] text-[12px] font-bold tracking-[0.16em] text-[#8cc4ff] uppercase">{city.name} · Housing society</div>
          <h1 className="font-display mt-[8px] text-[30px] leading-[1.08] font-extrabold sm:text-[40px] xl:text-[48px]">
            <span className="mask-line">
              <span>{s.name}</span>
            </span>
          </h1>
          <div className="hero-rise mt-[12px] flex flex-wrap gap-[8px]" style={{ animationDelay: "0.2s" }}>
            {s.highlights.map((h) => (
              <span key={h} className="flex items-center gap-[6px] rounded-full border border-white/25 bg-white/10 px-[12px] py-[6px] text-[13px] font-semibold backdrop-blur">
                <Sparkles className="size-[13px] text-[#8cc4ff]" /> {h}
              </span>
            ))}
          </div>
          <div className="hero-rise mt-[18px] flex flex-wrap items-end gap-x-[26px] gap-y-[10px]" style={{ animationDelay: "0.3s" }}>
            <div>
              <div className="text-[12.5px] text-white/70">Prices from</div>
              <div className="font-display text-[30px] font-extrabold">PKR {pkrShort(s.priceFrom)}</div>
            </div>
            <Link href="/vision360/360-tour" className="flex h-[44px] items-center gap-[8px] rounded-[12px] bg-white px-[16px] text-[14px] font-semibold text-ink transition hover:bg-brand-50">
              <Rotate3d className="size-[17px] text-brand-600" /> 360° society tour
            </Link>
          </div>
        </div>
      </section>

      <Wrap className="mt-[28px]">
        <div className="grid grid-cols-2 gap-[10px] lg:grid-cols-4">
          {facts.map(([I, l, v], i) => (
            <div key={l} className="card p-[14px]" data-reveal style={delay(i * 50)}>
              <I className="size-[19px] text-brand-600" strokeWidth={1.8} />
              <div className="mt-[6px] text-[12px] font-semibold text-muted">{l}</div>
              <div className="text-[14px] font-bold text-ink">{v}</div>
            </div>
          ))}
        </div>
      </Wrap>

      <Wrap className="mt-[44px]">
        <SectionHead eyebrow="Society map" title={pins.length ? "Draw a box to search the map" : "Society map"} sub={pins.length ? "Drag across any part of the map. You’ll see every available property inside it." : "Verified listings for this society will appear on the map as agents add them."} />
        <div className="mt-[16px]" data-reveal>
          <MapDraw img={s.map} alt={`${s.name} map`} pins={pins} />
        </div>
      </Wrap>

      <Wrap className="mt-[44px]">
        <SectionHead eyebrow="Phases & blocks" title={`Inside ${s.name}`} />
        <div className="mt-[14px] flex flex-wrap gap-[8px]">
          {s.phases.map((p) => (
            <span key={p} className="rounded-full border border-line bg-white px-[14px] py-[8px] text-[13.5px] font-semibold text-ink">
              {p}
            </span>
          ))}
        </div>
      </Wrap>

      {homes.length > 0 && (
        <Wrap className="mt-[44px]">
          <SectionHead
            eyebrow="Available now"
            title={`Verified listings in ${s.name}`}
            action={
              <Link href="/buy" className="flex items-center gap-[6px] text-[14px] font-semibold text-brand-600 hover:underline">
                Search with filters <ArrowRight className="size-[15px]" />
              </Link>
            }
          />
          <div className="mt-[16px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-3">
            {homes.slice(0, 6).map((l) => (
              <ListingCard key={l.id} l={l} />
            ))}
          </div>
        </Wrap>
      )}

      <Wrap className="mt-[50px]">
        <SectionHead eyebrow="Compare" title="Nearby and similar societies" />
        <div className="mt-[16px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-3">
          {nearby.map((x, i) => (
            <SocietyCard key={x.slug} s={x} i={i} />
          ))}
        </div>
      </Wrap>
      <HelpBand title={`Thinking about ${s.name}?`} sub="We’ll check the plot’s documents and approvals before you pay a token. Free for Zamulk users." />
      <MotionRoot />
    </main>
  );
}
