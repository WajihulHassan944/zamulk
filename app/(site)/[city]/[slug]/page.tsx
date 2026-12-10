import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BellRing, SlidersHorizontal } from "lucide-react";
import { CityBanner, PopularSearches } from "@/components/site/CityParts";
import { FaqList } from "@/components/site/FaqList";
import { HelpBand, SectionHead, Wrap } from "@/components/site/kit";
import { ListingCard, listingsFor } from "@/components/site/ListingCard";
import { SocietyCard } from "@/components/site/SocietyCard";
import { MotionRoot } from "@/components/Motion";
import { CITIES, PROPERTY_TYPES, PURPOSES, countFor, getCity, parseListingSlug, pkrShort, societiesIn } from "@/lib/places";

export function generateStaticParams() {
  return CITIES.flatMap((c) => PROPERTY_TYPES.flatMap((t) => (t.rent ? PURPOSES : PURPOSES.slice(0, 1)).map((p) => ({ city: c.slug, slug: `${t.slug}-for-${p}` }))));
}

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
  const nearby = homes.length ? [] : listingsFor({ type, purpose }).concat(listingsFor({ purpose })).filter((l, i, a) => a.indexOf(l) === i).slice(0, 3);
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
      <CityBanner c={c} title={label} sub={`${n.toLocaleString("en-PK")} verified ${type.plural.toLowerCase()} for ${purpose}, re-confirmed by local agents.`} crumbs={[["All cities", "/all-cities"], [c.name, `/${c.slug}`], [`${type.plural} for ${purpose}`]]} />

      {/* quick switches */}
      <div className="sticky top-[62px] z-30 border-b border-line bg-white/92 backdrop-blur lg:top-[76px] xl:top-[88px]">
        <Wrap className="flex items-center gap-[10px] py-[10px]">
          <div className="relative grid h-[38px] shrink-0 grid-cols-2 rounded-[10px] border border-line bg-page p-[3px] text-[13px] font-semibold">
            {PURPOSES.map((p) => (
              <Link key={p} href={`/${c.slug}/${type.slug}-for-${p}`} aria-current={p === purpose ? "page" : undefined} className={`grid place-items-center rounded-[7px] px-[14px] capitalize transition ${p === purpose ? "bg-brand-600 text-white" : "text-ink/80 hover:text-ink"}`}>
                {p === "sale" ? "Buy" : "Rent"}
              </Link>
            ))}
          </div>
          <div className="swipe-row flex min-w-0 flex-1 gap-[8px] overflow-x-auto">
            {PROPERTY_TYPES.map((t) => (
              <Link key={t.slug} href={`/${c.slug}/${t.slug}-for-${purpose}`} aria-current={t.slug === type.slug ? "page" : undefined} className={`flex h-[36px] shrink-0 items-center rounded-full border px-[13px] text-[13px] font-semibold transition ${t.slug === type.slug ? "border-brand-600 bg-brand-50 text-brand-700" : "border-line bg-white text-ink hover:border-brand-300"}`}>
                {t.plural}
              </Link>
            ))}
          </div>
          <Link href={purpose === "rent" ? "/rent" : "/buy"} className="hidden h-[38px] shrink-0 items-center gap-[6px] rounded-[10px] border border-line px-[12px] text-[13px] font-semibold text-ink hover:border-brand-300 md:flex">
            <SlidersHorizontal className="size-[15px]" /> All filters
          </Link>
        </Wrap>
      </div>

      <Wrap className="mt-[30px]">
        {homes.length > 0 ? (
          <>
            <SectionHead title={`${homes.length} verified ${homes.length === 1 ? type.label.toLowerCase() : type.plural.toLowerCase()} ready to view`} />
            <div className="mt-[16px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-3">
              {homes.map((l, i) => (
                <ListingCard key={l.id} l={l} priority={i < 3} />
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="card flex flex-col items-start gap-[14px] p-[20px] sm:flex-row sm:items-center" data-reveal>
              <span className="grid size-[48px] shrink-0 place-items-center rounded-[14px] bg-brand-50 text-brand-600">
                <BellRing className="size-[22px]" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[16px] font-bold text-ink">New {type.plural.toLowerCase()} in {c.name} are being verified</div>
                <p className="mt-[2px] text-[13.5px] text-muted">Post what you want and verified agents will send you matching options on WhatsApp, usually the same day.</p>
              </div>
              <Link href="/wanted" className="btn-primary flex h-[44px] shrink-0 items-center rounded-[11px] px-[18px] text-[14px] font-semibold">
                Post a wanted request
              </Link>
            </div>
            {nearby.length > 0 && (
              <>
                <div className="mt-[30px]">
                  <SectionHead title="Verified listings you might like" sub="Re-confirmed this week in Rawalpindi." />
                </div>
                <div className="mt-[16px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-3">
                  {nearby.map((l) => (
                    <ListingCard key={l.id} l={l} />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </Wrap>

      <Wrap className="mt-[50px]">
        <div className="grid grid-cols-1 gap-[16px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="card p-[20px]" data-reveal>
            <div className="text-[11.5px] font-bold tracking-[0.16em] text-brand-600 uppercase">Price guide</div>
            <h2 className="mt-[6px] text-[19px] font-bold text-ink">
              Typical {purpose === "rent" ? "monthly rents" : "prices"} in {c.name}
            </h2>
            <div className="mt-[14px] space-y-[12px]">
              {guide.map((g, i) => {
                const max = guide[guide.length - 1].hi;
                return (
                  <div key={g.label}>
                    <div className="flex justify-between text-[13.5px]">
                      <span className="font-semibold text-ink">{g.label}</span>
                      <span className="text-muted tabular-nums">
                        PKR {pkrShort(g.lo)} – {pkrShort(g.hi)}
                      </span>
                    </div>
                    <div className="mt-[6px] h-[8px] overflow-hidden rounded-full bg-page">
                      <div className="bar-grow h-full rounded-full bg-[linear-gradient(90deg,#7cc0ff,#1875e5)]" style={{ marginLeft: `${(g.lo / max) * 100}%`, width: `${((g.hi - g.lo) / max) * 100}%`, animationDelay: `${i * 120}ms` }} />
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="mt-[14px] text-[12px] text-muted">Indicative ranges from recent listings and deals. Exact prices depend on society, block, corner/park premium and condition.</p>
          </div>
          <div data-reveal>
            <FaqList items={faqs} searchable={false} />
          </div>
        </div>
      </Wrap>

      {socs.length > 0 && (
        <Wrap className="mt-[50px]">
          <SectionHead eyebrow="Where to look" title={`Societies with ${type.plural.toLowerCase()} in ${c.name}`} />
          <div className="mt-[16px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-3">
            {socs.map((s, i) => (
              <SocietyCard key={s.slug} s={s} i={i} />
            ))}
          </div>
        </Wrap>
      )}

      <PopularSearches c={c} />
      <HelpBand title={`Want help finding ${type.plural.toLowerCase()} in ${c.name}?`} />
      <MotionRoot />
    </main>
  );
}
