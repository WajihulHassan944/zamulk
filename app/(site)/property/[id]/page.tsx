import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import { Bath, BedDouble, Building2, Check, ChevronRight, Compass, Map as MapIcon, Ruler } from "lucide-react";
import { detailRows, detailsOf } from "@/lib/details";
import { kindOf } from "@/lib/kinds";
import { formatPKR, getListing, listings, pickedListings, type Listing } from "@/lib/listings";
import { BUY, RENT } from "@/lib/routes";
import { mapHref, searchHref, slugify } from "@/lib/search";
import { ContactButtons } from "@/components/LeadGate";
import { Gallery } from "@/components/property/Gallery";
import { PriceCheck, SimilarHomes, TopActions, Verified } from "@/components/property/Details";
import { ContactCard } from "@/components/property/ContactCard";
import { Affordability } from "@/components/property/Affordability";
import { PropertyStory } from "@/components/property/PropertyStory";
import { MotionRoot } from "@/components/Motion";
import { TrackView } from "@/components/property/TrackView";
import { NotVerifiedNotice } from "@/components/NotVerified";

/** The hand-written homes are built ahead; the rest are built on their first visit and kept. */
export function generateStaticParams() {
  return pickedListings.map((l) => ({ id: l.path.split("/").pop()! }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const l = getListing(id);
  if (!l) return {};
  return {
    title: `${l.title}, ${l.block}, ${l.society}`,
    alternates: { canonical: l.path },
    description: `${formatPKR(l.price)} · ${l.area} · ${l.beds ? `${l.beds} bed · ` : ""}listed by ${l.agency}${l.verified ? ", verified by Zamulk" : ""}.`,
  };
}

const HOME = [
  { img: "/img/px/room-1.webp", label: "Living room" },
  { img: "/img/px/room-kitchen.webp", label: "Kitchen" },
  { img: "/img/px/room-bedroom.webp", label: "Bedroom" },
  { img: "/img/px/room-2.webp", label: "Lounge" },
];
const SHOP = [
  { img: "/img/px/shop-1.webp", label: "Shop front" },
  { img: "/img/px/shop-2.webp", label: "Inside" },
];
const OFFICE = [
  { img: "/img/office-1.jpg", label: "Reception" },
  { img: "/img/office-2.jpg", label: "Front desk" },
  { img: "/img/office-3.jpg", label: "Meeting area" },
];

/**
 * The whole page depends on the URL, so it streams inside Suspense: the skeleton is the shared
 * App Shell that every property link reuses, which keeps navigations instant.
 */
export default function PropertyPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PropertySkeleton />}>
      <PropertyContent params={params} />
    </Suspense>
  );
}

function PropertySkeleton() {
  return (
    <main className="mx-auto max-w-[1440px] px-[14px] pt-[18px] pb-[40px] sm:px-[24px] lg:px-[30px]" aria-busy="true" aria-label="Loading property">
      <div className="skeleton h-[16px] w-[70%] max-w-[360px] rounded-full" />
      <div className="mt-[16px] grid h-[260px] grid-cols-1 gap-[10px] sm:grid-cols-[1.15fr_1fr] lg:h-[400px] lg:grid-cols-[1.15fr_1fr_1fr] lg:grid-rows-2 [&>*:not(:first-child)]:max-sm:hidden">
        <div className="skeleton row-span-2 rounded-[18px]" />
        <div className="skeleton rounded-[14px]" />
        <div className="skeleton rounded-[14px]" />
        <div className="skeleton rounded-[14px]" />
        <div className="skeleton rounded-[14px]" />
      </div>
      <div className="mt-[22px] grid gap-[24px] lg:grid-cols-[1fr_400px]">
        <div className="space-y-[12px]">
          <div className="skeleton h-[30px] w-[90%] max-w-[520px] rounded-[10px]" />
          <div className="skeleton h-[16px] w-[60%] max-w-[300px] rounded-full" />
          <div className="skeleton mt-[20px] h-[90px] rounded-[16px]" />
          <div className="skeleton h-[220px] rounded-[16px]" />
        </div>
        <div className="skeleton h-[380px] rounded-[18px]" />
      </div>
    </main>
  );
}

async function PropertyContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const l = getListing(id);
  if (!l) notFound();
  // old internal ids (and any stale slug) forward to the canonical /property/{slug}-{id}
  if (l.path !== `/property/${id}`) permanentRedirect(l.path);

  const rent = l.purpose === "rent";
  const plot = l.type === "Plot";
  const home = !plot && l.type !== "Commercial";
  const kind = kindOf(l.kind)!;
  const rooms = home ? HOME : l.kind === "shop" ? SHOP : l.kind === "office" ? OFFICE : [];
  const photos = [l.img, ...(plot ? ["/img/px/plot-1.webp", "/img/px/plot-2.webp", "/img/px/plot-3.webp"].filter((x) => x !== l.img) : rooms.map((r) => r.img).filter((x) => x !== l.img))];
  const place = { city: slugify(l.city), area: slugify(l.society) };
  // Same kind nearby, checked ones first, closest in size.
  const near = (x: Listing) => (x.society === l.society && x.city === l.city ? 0 : x.city === l.city ? 1 : 2) * 1000 + (x.verified ? 0 : 500) + Math.min(400, Math.abs(x.marla - l.marla));
  const similar = listings.filter((x) => x.purpose === l.purpose && x.id !== l.id && x.kind === l.kind).sort((a, b) => near(a) - near(b)).slice(0, 4);
  const search = searchHref(l.purpose, place);
  const rows: [string, string][] = [
    ...detailRows(l),
    ...(l.plan ? ([["On booking", formatPKR(l.plan.down)], [`Then for ${l.plan.months} months`, `${formatPKR(l.plan.monthly)} a month`]] as [string, string][]) : []),
  ];
  const { has } = detailsOf(l);
  const facts = [
    l.beds ? { icon: BedDouble, label: `${l.beds} Bed` } : null,
    l.baths ? { icon: Bath, label: `${l.baths} Bath` } : null,
    { icon: Ruler, label: l.area },
    { icon: Building2, label: kind.label },
    ...l.tags.map((t) => ({ icon: Compass, label: t === "Installments" ? "Instalments" : t })),
  ].filter(Boolean) as { icon: typeof Ruler; label: string }[];

  return (
    <main className="mx-auto max-w-[1440px] px-[14px] pt-[14px] pb-[96px] sm:px-[24px] lg:px-[30px] lg:pt-[18px] lg:pb-[48px] xl:px-[44px]">
      <TrackView id={l.id} />
      <div className="flex flex-wrap items-center gap-y-[10px]">
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-[8px] text-[13px] text-muted lg:text-[13.5px]">
          <Link href={rent ? RENT : BUY} className="text-brand-600 hover:underline">{rent ? "Rent" : "Buy"}</Link>
          <ChevronRight className="size-[13px]" />
          <Link href={searchHref(l.purpose, { city: slugify(l.city) })} className="text-brand-600 hover:underline">{l.city}</Link>
          <ChevronRight className="size-[13px]" />
          <Link href={search} className="truncate text-brand-600 hover:underline">{l.society}</Link>
        </nav>
        <div className="w-full lg:ml-auto lg:w-auto">
          <TopActions id={l.id} />
        </div>
      </div>

      <div className="mt-[14px]">
        <Gallery photos={photos} title={l.title} verified={l.verified} />
      </div>
      {!l.verified && <NotVerifiedNotice key={l.id} what="property" id={l.id} seeHref={searchHref(l.purpose, { ...place, status: "verified" })} />}

      <div className="mt-[18px] grid grid-cols-1 items-start gap-[22px] lg:mt-[24px] lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-[36px] xl:grid-cols-[minmax(0,1fr)_370px]">
        <div className="min-w-0 space-y-[26px] lg:space-y-[32px]">
          <header>
            <div className="font-display text-[26px] leading-tight font-bold tracking-[-0.02em] text-ink lg:text-[32px]">
              {formatPKR(l.price)}
              {rent && <span className="text-[16px] font-medium text-muted"> / month</span>}
            </div>
            <h1 className="mt-[6px] text-[18px] leading-snug font-medium text-ink lg:text-[20px]">{l.title}</h1>
            <p className="mt-[4px] text-[14.5px] text-muted">
              {l.block}, {l.society}, {l.city}
              <Link href={mapHref(l.purpose, place)} className="ml-[14px] inline-flex items-center gap-[5px] font-medium whitespace-nowrap text-brand-600 hover:underline">
                <MapIcon className="size-[15px]" strokeWidth={1.9} /> See the map
              </Link>
            </p>
            <ul className="mt-[16px] flex flex-wrap gap-x-[22px] gap-y-[10px]">
              {facts.map((f) => (
                <li key={f.label} className="flex items-center gap-[8px] text-[14px] text-ink">
                  <f.icon className="size-[18px] text-brand-600" strokeWidth={1.8} /> {f.label}
                </li>
              ))}
            </ul>
          </header>

          {l.verified && <Verified hours={l.confirmedHours} agency={l.agency} />}

          {rooms.length > 0 && <PropertyStory l={l} rooms={[{ img: l.img, label: "Front" }, ...rooms.filter((r) => r.img !== l.img)]} />}

          <section>
            <h2 className="text-[18px] font-semibold text-ink">About this property</h2>
            <p className="mt-[8px] max-w-[680px] text-[14.5px] leading-[1.65] text-[#3d4b60]">{about(l)}</p>
            <dl className="mt-[16px] grid max-w-[680px] grid-cols-1 gap-x-[36px] text-[14px] sm:grid-cols-2">
              {rows.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-[14px] border-b border-line py-[9px]">
                  <dt className="text-muted">{k}</dt>
                  <dd className="text-right font-medium text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            {has.length > 0 && (
              <ul className="mt-[16px] grid grid-cols-2 gap-[9px] text-[14px] text-ink sm:grid-cols-3">
                {has.map((t) => (
                  <li key={t} className="flex items-center gap-[8px]">
                    <Check className="size-[16px] shrink-0 text-brand-600" strokeWidth={2.4} /> {t}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <PriceCheck l={l} />
          {!rent && l.kind !== "file" && l.kind !== "land" && <Affordability price={l.price} />}
        </div>

        <aside className="lg:sticky lg:top-[104px]" aria-label="Contact the agent">
          <ContactCard id={l.id} title={l.title} agency={l.agency} city={l.city} replyMins={l.replyMins} />
        </aside>
      </div>

      {similar.length > 0 && <SimilarHomes items={similar} href={search} />}

      {/* phones: keep the agent one thumb away */}
      <div className="mobile-contact fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-[14px] pt-[10px] pb-[max(10px,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-[640px] items-center gap-[12px]">
          <div className="min-w-0 flex-1 truncate text-[16px] font-semibold text-ink">{formatPKR(l.price)}</div>
          <ContactButtons id={l.id} agency={l.agency} title={l.title} className="w-[220px]" />
        </div>
      </div>
      <MotionRoot />
    </main>
  );
}

/** Says what the listing itself says. Papers and dues are only called clear when we have checked them. */
function about(l: Listing) {
  const where = `${l.block}, ${l.society}, ${l.city}`;
  const rent = l.purpose === "rent";
  const papers = l.verified ? " We have checked the file and the dues are clear." : "";
  if (l.kind === "file") return `A plot file for ${l.area} in ${where}. The plot number is given at balloting, so ask which stage the file is at and what is still owed.${papers}`;
  if (l.kind === "land") return `${l.area} of agricultural land at ${where}, with road access and water nearby.${papers}`;
  if (l.type === "Plot") return `A ${l.area} ${l.kind === "commercial-plot" ? "commercial " : ""}plot in ${where}. ${l.tags.includes("Possession") ? "The street is laid and you can start building." : l.balloted ? "The plot number is given; the society has not handed over possession yet." : "The society has not balloted this block yet, so the plot number comes later."}${papers}`;
  if (l.kind === "office") return `An office of ${l.area} in ${where}, with a reception area and parking outside. Suits a team that wants to move in quickly.${papers}`;
  if (l.kind === "building" || l.kind === "warehouse") return `A ${l.kind} of ${l.area} in ${where}, with wide access for vehicles and three-phase electricity.${papers}`;
  if (l.type === "Commercial") return `A ${l.area} shop in ${where}, on a busy commercial street with parking in front. Suits a store, clinic or small office.${papers}`;
  if (l.kind === "room") return `One room of ${l.area} in ${where}, with its own bathroom and a shared kitchen. Water and electricity are included in the rent.`;
  const what = l.kind === "upper" || l.kind === "lower" ? `${kindOf(l.kind)!.label.toLowerCase()} with ${l.beds} bedrooms` : `${l.beds} bedroom ${l.type === "Apartment" ? "flat" : "home"}`;
  return `${/^(8|11|18)/.test(what) || /^upper/.test(what) ? "An" : "A"} ${what}, ${l.area}, in ${where}. Bright rooms, a modern kitchen and good fittings throughout. ${detailsOf(l).has.includes("Gas") ? "Gas, water" : "Water"} and electricity are connected${rent ? " and it is ready to move into." : `.${papers}`}`;
}
