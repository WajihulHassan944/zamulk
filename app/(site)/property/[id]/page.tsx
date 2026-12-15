import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import {
  ArrowRight,
  Bath,
  BedDouble,
  CalendarDays,
  Car,
  ChevronRight,
  Compass,
  DoorOpen,
  Home,
  Info,
  KeyRound,
  Landmark,
  Phone,
  Plane,
  Ruler,
  Sofa,
  Sun,
  Trees,
  Tv,
  Users,
  Warehouse,
} from "lucide-react";
import { formatPKR, getListing, listings } from "@/lib/listings";
import { WhatsAppIcon } from "@/components/icons";
import { Gallery } from "@/components/property/Gallery";
import { PriceHistory, SimilarHomes, TopActions, TrustTimeline } from "@/components/property/Details";
import { ContactCard } from "@/components/property/ContactCard";
import { Affordability } from "@/components/property/Affordability";
import { fmtLakh, monthly } from "@/lib/finance";
import { Neighbourhood } from "@/components/property/Neighbourhood";
import { delay } from "@/components/motion-utils";
import { MotionRoot } from "@/components/Motion";
import { TrackView } from "@/components/property/TrackView";

export function generateStaticParams() {
  return listings.map((l) => ({ id: l.path.split("/").pop()! }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const l = getListing(id);
  if (!l) return {};
  return {
    title: `${l.title}, ${l.block}, ${l.society}`,
    alternates: { canonical: l.path },
    description: `${formatPKR(l.price)} · ${l.area} · ${l.beds ? `${l.beds} bed · ` : ""}listed by ${l.agency}, verified on Zamulk.`,
  };
}

const AMENITIES = [
  { icon: Users, label: "Servant quarter" },
  { icon: Tv, label: "TV lounge" },
  { icon: Sofa, label: "Drawing room" },
  { icon: DoorOpen, label: "Powder room" },
  { icon: Sun, label: "Solar ready" },
  { icon: Car, label: "Car porch" },
  { icon: Home, label: "Terrace" },
  { icon: Warehouse, label: "Store room" },
  { icon: Landmark, label: "Near mosque" },
  { icon: Trees, label: "Near park" },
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
  const photos = [l.img, "/img/interior-1.jpg", "/img/gallery-dining.jpg", "/img/gallery-bedroom.jpg", "/img/gallery-terrace.jpg", "/img/interior-2.jpg", "/img/gallery-kitchen.jpg"];
  const similar = listings.filter((x) => x.purpose === l.purpose && x.id !== l.id).slice(0, 6);
  const facts = [
    l.beds ? { icon: BedDouble, label: `${l.beds} Bed` } : null,
    l.baths ? { icon: Bath, label: `${l.baths} Bath` } : null,
    { icon: Ruler, label: l.area },
    { icon: CalendarDays, label: "Built 2024" },
    { icon: Compass, label: l.tags.includes("Park facing") ? "Park facing" : "North facing" },
    { icon: KeyRound, label: rent ? "Available now" : "Possession ready" },
  ].filter(Boolean) as { icon: typeof Ruler; label: string }[];

  return (
    <main className="mx-auto max-w-[1440px] px-[14px] pt-[14px] pb-[96px] sm:px-[24px] lg:px-[30px] lg:pt-[18px] lg:pb-[30px]">
      <TrackView id={l.id} />
      <div className="flex flex-wrap items-center gap-y-[10px]">
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-[8px] text-[13px] text-muted lg:text-[13.5px]">
          <Link href="/" className="transition hover:text-brand-600" aria-label="Home">
            <Home className="size-[16px]" />
          </Link>
          <ChevronRight className="size-[13px]" />
          <Link href={rent ? "/properties/rent" : "/properties/buy"} className="text-brand-600 hover:underline">{rent ? "Rent" : "Buy"}</Link>
          <ChevronRight className="size-[13px]" />
          <Link href={rent ? "/properties/rent" : "/properties/buy"} className="truncate text-brand-600 hover:underline">{l.society}</Link>
          <ChevronRight className="hidden size-[13px] lg:block" />
          <span className="hidden text-ink lg:inline">{l.title}</span>
        </nav>
        <div className="w-full lg:ml-auto lg:w-auto">
          <TopActions />
        </div>
      </div>

      <div className="mt-[14px]">
        <Gallery photos={photos} title={l.title} hours={l.confirmedHours} total={l.photos} tour={l.tour ?? true} />
      </div>

      <div className="mt-[18px] grid grid-cols-1 items-start gap-[22px] lg:mt-[24px] lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-[26px] xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-[20px]">
          <header data-reveal>
            <h1 className="font-display text-[23px] leading-tight font-extrabold text-ink lg:text-[30px]">{l.title}</h1>
            <p className="mt-[4px] text-[14.5px] text-muted">
              {l.block}, {l.society}, {l.city}
            </p>
            <div className="mt-[12px] flex flex-wrap items-baseline gap-x-[16px] gap-y-[4px]">
              <span className="font-display text-[26px] lg:text-[30px] leading-none font-extrabold tracking-[-0.02em] text-ink">
                {formatPKR(l.price)}
                {rent && <span className="text-[16px] font-semibold text-muted"> / month</span>}
              </span>
              {!rent && (
                <span className="inline-flex items-center gap-[5px] text-[13.5px] font-semibold text-brand-600">
                  ≈ {fmtLakh(monthly(l.price, 30, 20))}/month on 20-year financing <Info className="size-[14px]" />
                </span>
              )}
            </div>
          </header>

          <ul data-reveal="soft" className="card grid grid-cols-2 gap-y-[12px] px-[6px] py-[14px] sm:flex sm:items-center sm:divide-x sm:divide-line">
            {facts.map((f, i) => (
              <li key={f.label} className="child-up flex flex-1 items-center gap-[8px] px-[10px] text-[13px] font-medium whitespace-nowrap text-ink sm:justify-center lg:text-[13.5px]" style={delay(i * 60)}>
                <f.icon className="size-[18px] text-brand-600" strokeWidth={1.8} /> {f.label}
              </li>
            ))}
          </ul>

          <TrustTimeline hours={l.confirmedHours} />

          <section data-reveal>
            <h2 className="font-display text-[19px] font-extrabold text-ink">Description</h2>
            <p className="mt-[8px] text-[14.5px] leading-[1.65] text-[#3d4b60]">
              A modern designer family home in a prime location of {l.block}, {l.society}. The house features a double-height foyer,
              spacious living areas, imported fittings and elegant solid wood accents. Ideally located near the Grand Mosque,
              commercial zone and main boulevard, it offers a rare blend of comfort, style and convenience. Gas, water and electricity
              connections are in place and all dues are clear.
            </p>
          </section>

          <section data-reveal>
            <h2 className="font-display text-[19px] font-extrabold text-ink">Amenities</h2>
            <div className="mt-[12px] grid grid-cols-2 gap-[8px] sm:grid-cols-3 lg:gap-[10px] xl:grid-cols-5">
              {AMENITIES.map((a, i) => (
                <div key={a.label} className="amenity child-up flex h-[44px] items-center gap-[9px] rounded-[11px] border border-line bg-white px-[12px] text-[13px] text-ink" style={delay(i * 40)}>
                  <a.icon className="size-[17px] shrink-0 text-brand-600" strokeWidth={1.8} /> {a.label}
                </div>
              ))}
            </div>
          </section>

          <div className="grid grid-cols-1 gap-[16px] md:grid-cols-[0.8fr_1fr]">
            <section data-reveal className="card img-zoom px-[18px] pt-[14px] pb-[16px]">
              <h2 className="text-[14.5px] font-bold text-ink">Floor plan</h2>
              <div className="mt-[10px] flex items-end gap-[14px]">
                <div className="relative h-[124px] flex-1 overflow-hidden rounded-[10px] border border-line bg-white">
                  <Image src="/img/floorplan.jpg" alt="Ground and first floor plan" fill sizes="240px" className="object-contain p-[4px]" />
                </div>
                <a href="#" className="flex shrink-0 items-center gap-[5px] text-[13px] font-semibold text-brand-600 hover:underline">
                  View full <ArrowRight className="size-[14px]" />
                </a>
              </div>
            </section>
            <PriceHistory size={l.area} />
          </div>

          <Neighbourhood block={l.block} society={l.society} />
          {!rent && <Affordability price={l.price} />}
          <SimilarHomes items={similar} />

          <section data-reveal="soft" className="overseas-mini relative flex flex-wrap items-center gap-[14px] overflow-hidden rounded-[16px] border border-brand-100 bg-[linear-gradient(90deg,#f1f8ff,#e7f1fd)] px-[16px] py-[16px] md:flex-nowrap md:gap-[16px] md:px-[22px]">
            <Plane className="size-[26px] shrink-0 -rotate-12 text-brand-600" />
            <div className="relative min-w-0 flex-1">
              <div className="text-[16px] font-bold text-ink">Book an overseas inspection of this property</div>
              <div className="text-[13px] text-muted">A dated photo &amp; video report and live walkthrough from our local team.</div>
            </div>
            <Image src="/img/uor-skyline.png" alt="" width={1600} height={268} className="pointer-events-none absolute right-[150px] bottom-0 hidden h-[56px] w-auto opacity-60 md:block" />
            <Link href="/overseas" className="btn-primary relative flex h-[40px] w-full items-center justify-center md:ml-auto md:w-auto gap-[8px] rounded-[10px] px-[18px] text-[14px] font-semibold">
              Book inspection <ArrowRight className="size-[16px]" />
            </Link>
          </section>
        </div>

        <aside className="lg:sticky lg:top-[104px]" aria-label="Contact the agent">
          <div data-reveal="phone">
            <ContactCard id={l.id} title={l.title} agency={l.agency} agencyLogo={l.agencyLogo} replyMins={l.replyMins} />
          </div>
        </aside>
      </div>

      {/* phones: keep the agent one thumb away */}
      <div className="mobile-contact fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-[14px] pt-[10px] pb-[max(10px,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-[640px] items-center gap-[10px]">
          <div className="min-w-0 flex-1 leading-tight">
            <div className="font-display truncate text-[17px] font-extrabold text-ink">
              {formatPKR(l.price)}
              {rent && <span className="text-[12px] font-semibold text-muted"> /mo</span>}
            </div>
            <div className="truncate text-[12px] text-muted">{l.agency}</div>
          </div>
          <a href="#" className="flex h-[42px] items-center gap-[7px] rounded-[11px] bg-[#1faa53] px-[14px] text-[14px] font-semibold text-white">
            <WhatsAppIcon className="size-[18px]" /> WhatsApp
          </a>
          <a href="#" aria-label="Call agent" className="grid size-[42px] place-items-center rounded-[11px] border border-line bg-white text-ink">
            <Phone className="size-[17px] fill-ink" strokeWidth={1.5} />
          </a>
        </div>
      </div>
      <MotionRoot />
    </main>
  );
}
