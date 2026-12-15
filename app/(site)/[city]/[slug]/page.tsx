import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BedDouble, BellRing, Briefcase, Building, Building2, Grid3x3, Home, SlidersHorizontal, Store, Sun, Tractor, Trees, Warehouse, type LucideIcon } from "lucide-react";
import { CityResults } from "@/components/site/CityResults";
import { CityBanner, PopularSearches } from "@/components/site/CityParts";
import { FaqList } from "@/components/site/FaqList";
import { HelpBand, SectionHead, Wrap } from "@/components/site/kit";
import { listingsFor } from "@/components/site/ListingCard";
import { SocietyCard } from "@/components/site/SocietyCard";
import { MotionRoot } from "@/components/Motion";
import { CITIES, PROPERTY_TYPES, PURPOSES, countFor, getCity, parseListingSlug, pkrShort, societiesIn } from "@/lib/places";

export function generateStaticParams() {
  return CITIES.flatMap((c) => PROPERTY_TYPES.flatMap((t) => (t.rent ? PURPOSES : PURPOSES.slice(0, 1)).map((p) => ({ city: c.slug, slug: `${t.slug}-for-${p}` }))));
}

const TYPE_ICON: Record<string, LucideIcon> = { house: Home, flat: Building, plot: Grid3x3, room: BedDouble, seasonal: Sun, office: Briefcase, shop: Store, building: Building2, warehouse: Warehouse, land: Trees, farmhouse: Tractor };

type P = { params: Promise<{ city: string; slug: string }> };

async function resolve(params: P["params"]) {
  const { city, slug } = await params;
  const c = getCity(city);
  const q = parseListingSlug(slug);
  return c && q ? { c, ...q } : undefined;
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const r = await resolve(params);
  if (!r) return {};
  const { c, type, purpose } = r;
  const n = countFor(c, type, purpose);
  return {
    title: `${type.plural} for ${purpose} in ${c.name}`,
    description: `${n.toLocaleString("en-PK")} verified ${type.plural.toLowerCase()} for ${purpose} in ${c.name}. Re-confirmed listings, real agents, prices from recent deals.`,
    alternates: { canonical: `/${c.slug}/${type.slug}-for-${purpose}` },
  };
}

export default function Page({ params }: P) {
  return (
    <Suspense fallback={<div className="h-[70vh] animate-pulse bg-[linear-gradient(180deg,#eaf3fe,#f5f8fc)]" />}>
      <Content params={params} />
    </Suspense>
  );
}

/** Typical sizes and indicative prices per type, scaled from the city’s average per marla. */
function priceGuide(avgMarla: number, type: string, purpose: string) {
  const rows: [string, number][] =
    type === "flat" || type === "room" || type === "seasonal"
      ? [["Studio / 1 bed", 0.9], ["2 bed", 1.6], ["3 bed", 2.4]]
      : type === "shop" || type === "office"
        ? [["Up to 300 sq ft", 1.6], ["300–700 sq ft", 3.2], ["700+ sq ft", 6]]
        : type === "land" || type === "farmhouse"
          ? [["4 Kanal", 30], ["8 Kanal", 52], ["1 acre +", 70]]
          : [["5 Marla", 5], ["10 Marla", 10], ["1 Kanal", 20]];
  return rows.map(([label, m]) => {
    const sale = avgMarla * m * (type === "plot" ? 0.62 : type === "land" || type === "farmhouse" ? 0.08 : 1);
    const v = purpose === "rent" ? sale * 0.0042 : sale;
    return { label, lo: v * 0.85, hi: v * 1.2 };
  });
}

async function Content({ params }: P) {
  const r = await resolve(params);
  if (!r) notFound();
  const { c, type, purpose } = r;
  const n = countFor(c, type, purpose);
  const homes = listingsFor({ city: c.name, type, purpose });
  const sameType = listingsFor({ type, purpose });
  const nearby = homes.length ? [] : sameType.length ? sameType : listingsFor({ purpose });
  const guide = priceGuide(c.avgMarla, type.slug, purpose);
  const socs = societiesIn(c.slug);
  const label = `${type.plural} for ${purpose} in ${c.name}`;

  const faqs = [
    { cat: "Prices", q: `What is the average price of ${type.plural.toLowerCase()} for ${purpose} in ${c.name}?`, a: `Indicative ${purpose === "rent" ? "monthly rents" : "prices"} for a typical ${guide[1].label} ${type.label.toLowerCase()} are PKR ${pkrShort(guide[1].lo)} to ${pkrShort(guide[1].hi)}, depending on the society, block and condition.` },
    { cat: "Market", q: `How many ${type.plural.toLowerCase()} are listed in ${c.name}?`, a: `${n.toLocaleString("en-PK")} ${type.plural.toLowerCase()} are listed for ${purpose} in ${c.name} on Zamulk right now. Listings are re-confirmed by agents, so you see what is actually available.` },
    { cat: "Areas", q: `Which societies are popular in ${c.name}?`, a: socs.length ? `Popular choices include ${socs.map((s) => s.name).join(", ")}.` : `Browse the societies directory for ${c.name} to compare approvals, plot sizes and prices.` },
  ];

  return (
    <main className="pb-[30px]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "All cities", item: "/all-cities" },
              { "@type": "ListItem", position: 2, name: c.name, item: `/${c.slug}` },
              { "@type": "ListItem", position: 3, name: label },
            ],
          }).replace(/</g, "\\u003c"),
        }}
      />
      <CityBanner c={c} title={`${type.plural} for ${purpose} in`} accent={c.name} sub={`${n.toLocaleString("en-PK")} verified ${type.plural.toLowerCase()}, re-confirmed by local agents`} crumbs={[["All cities", "/all-cities"], [c.name, `/${c.slug}`], [`${type.plural} for ${purpose}`]]} />

      {/* quick switches */}
      <div className="sticky top-[62px] z-30 border-b border-line bg-[#f7fafe]/94 backdrop-blur lg:top-[76px] xl:top-[88px]">
        <Wrap className="flex items-center gap-[12px] py-[10px]">
          <div className="grid h-[40px] shrink-0 grid-cols-2 rounded-full bg-white p-[3px] text-[13.5px] font-semibold shadow-[0_2px_10px_-6px_rgb(15_42_82/0.35)]">
            {PURPOSES.map((p) => (
              <Link key={p} href={`/${c.slug}/${type.slug}-for-${p}`} aria-current={p === purpose ? "page" : undefined} className={`grid place-items-center rounded-full px-[18px] transition ${p === purpose ? "bg-brand-600 text-white shadow-[0_4px_12px_-4px_rgb(24_117_229/0.7)]" : "text-ink/80 hover:text-ink"}`}>
                {p === "sale" ? "Buy" : "Rent"}
              </Link>
            ))}
          </div>
          <div className="swipe-row flex min-w-0 flex-1 gap-[7px] overflow-x-auto py-[2px] [mask-image:linear-gradient(90deg,#000_92%,transparent)]">
            {PROPERTY_TYPES.filter((t) => purpose === "sale" || t.rent).map((t) => {
              const I = TYPE_ICON[t.slug] ?? Home;
              const on = t.slug === type.slug;
              return (
                <Link key={t.slug} href={`/${c.slug}/${t.slug}-for-${purpose}`} aria-current={on ? "page" : undefined} className={`flex h-[38px] shrink-0 items-center gap-[6px] rounded-full border px-[13px] text-[13px] font-semibold transition ${on ? "border-brand-500 bg-brand-50 text-brand-700 ring-2 ring-brand-100" : "border-line bg-white text-ink hover:border-brand-300"}`}>
                  <I className={`size-[15px] ${on ? "text-brand-600" : "text-ink/60"}`} strokeWidth={1.8} /> {t.plural}
                </Link>
              );
            })}
          </div>
          <Link href={purpose === "rent" ? "/properties/rent" : "/properties/buy"} className="hidden h-[40px] shrink-0 items-center gap-[7px] rounded-full border border-line bg-white px-[15px] text-[13.5px] font-semibold text-ink hover:border-brand-300 md:flex">
            <SlidersHorizontal className="size-[15px]" /> All filters
          </Link>
        </Wrap>
      </div>

      <Wrap className="mt-[22px]">
        {homes.length === 0 && (
          <div className="card mb-[18px] flex flex-col items-start gap-[14px] p-[16px] sm:flex-row sm:items-center" data-reveal>
            <span className="grid size-[44px] shrink-0 place-items-center rounded-[13px] bg-brand-50 text-brand-600">
              <BellRing className="size-[20px]" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[15px] font-bold text-ink">New {type.plural.toLowerCase()} in {c.name} are being verified</div>
              <p className="mt-[2px] text-[13px] text-muted">Post what you want and verified agents will send matching options on WhatsApp. Meanwhile, here are verified listings from Rawalpindi.</p>
            </div>
            <Link href="/wanted" className="btn-primary flex h-[42px] shrink-0 items-center rounded-[11px] px-[16px] text-[13.5px] font-semibold">
              Post a wanted request
            </Link>
          </div>
        )}
        <CityResults items={homes.length ? homes : nearby} label={homes.length ? `${type.plural.toLowerCase()} in ${c.name}` : "verified in Rawalpindi"} rent={purpose === "rent"} />
      </Wrap>

      <Wrap className="mt-[34px]">
        <div className="grid grid-cols-1 gap-[16px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="card p-[20px]" data-reveal>
            <h2 className="font-display flex items-center gap-[12px] text-[19px] font-extrabold text-ink">
              <span className="h-[3px] w-[22px] rounded-full bg-brand-500" /> {c.name} price guide
            </h2>
            <p className="mt-[2px] text-[13px] text-muted">Typical {purpose === "rent" ? "monthly rents" : "price ranges"} in {c.name}</p>
            <div className="mt-[16px] space-y-[14px]">
              {guide.map((g, i) => {
                const max = guide[guide.length - 1].hi * 1.08;
                return (
                  <div key={g.label} className="grid grid-cols-[74px_minmax(0,1fr)_auto] items-center gap-[12px] text-[13.5px]">
                    <span className="font-semibold text-ink">{g.label}</span>
                    <div className="h-[10px] overflow-hidden rounded-full bg-brand-50">
                      <div className="bar-grow h-full rounded-full bg-[linear-gradient(90deg,#7cc0ff,#1875e5)]" style={{ marginLeft: `${(g.lo / max) * 100}%`, width: `${((g.hi - g.lo) / max) * 100}%`, animationDelay: `${i * 120}ms` }} />
                    </div>
                    <span className="font-bold text-ink tabular-nums">
                      PKR {pkrShort(g.lo)} – {pkrShort(g.hi)}
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="mt-[14px] text-[12px] text-muted">Indicative, from recent listings and deals. Society, block, corner or park premium and condition all move the price.</p>
          </div>
          <div className="card p-[20px]" data-reveal>
            <h2 className="font-display flex items-center gap-[12px] text-[19px] font-extrabold text-ink">
              <span className="h-[3px] w-[22px] rounded-full bg-brand-500" /> FAQs
            </h2>
            <div className="mt-[12px]">
              <FaqList items={faqs} searchable={false} />
            </div>
          </div>
        </div>
      </Wrap>

      {socs.length > 0 && (
        <Wrap className="mt-[50px]">
          <SectionHead dash title={`Societies with ${type.plural.toLowerCase()} in ${c.name}`} />
          <div className="mt-[16px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-3">
            {socs.map((s, i) => (
              <SocietyCard key={s.slug} s={s} i={i} wide />
            ))}
          </div>
        </Wrap>
      )}

      <PopularSearches c={c} type={type} purpose={purpose} />
      <HelpBand title={`Want help finding ${type.plural.toLowerCase()} in ${c.name}?`} />
      <MotionRoot />
    </main>
  );
}
