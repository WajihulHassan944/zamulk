import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Bath, BedDouble, Heart, MapPin, Ruler } from "lucide-react";
import { formatPKR, listings, type Listing } from "@/lib/listings";
import type { PropType, Purpose } from "@/lib/places";

/** Maps a landing-page property type to the demo inventory's coarser types. */
export function matchesType(l: Listing, t: PropType) {
  const map: Record<string, Listing["type"][]> = {
    house: ["House"],
    flat: ["Apartment"],
    room: ["House", "Apartment"],
    seasonal: ["Apartment", "Farmhouse"],
    plot: ["Plot"],
    office: ["Commercial"],
    shop: ["Commercial"],
    building: ["Commercial"],
    warehouse: ["Commercial"],
    land: ["Plot", "Farmhouse"],
    farmhouse: ["Farmhouse"],
  };
  return (map[t.slug] ?? []).includes(l.type);
}

export function listingsFor({ city, type, purpose, society }: { city?: string; type?: PropType; purpose?: Purpose; society?: string }) {
  return listings.filter(
    (l) =>
      (!city || l.city.toLowerCase() === city.toLowerCase()) &&
      (!society || l.society === society) &&
      (!type || matchesType(l, type)) &&
      (!purpose || (purpose === "rent" ? l.purpose === "rent" : l.purpose === "buy")),
  );
}

function ago(hours: number) {
  if (hours < 24) return hours <= 1 ? "1 hour ago" : `${hours} hours ago`;
  const d = Math.round(hours / 24);
  return d === 1 ? "yesterday" : `${d} days ago`;
}

/** Verified listing card: freshness on the photo, agency mark in the corner. `row` lays it out horizontally (list view). */
export function ListingCard({ l, priority, row }: { l: Listing; priority?: boolean; row?: boolean }) {
  return (
    <Link href={`/property/${l.id}`} className={`card hover-lift group overflow-hidden ${row ? "flex flex-col sm:flex-row" : "block"}`}>
      <span className={`relative block shrink-0 overflow-hidden ${row ? "aspect-[16/10] sm:aspect-auto sm:w-[300px]" : "aspect-[16/10]"}`}>
        <Image src={l.img} alt={l.title} fill sizes="(min-width:1280px) 420px, (min-width:640px) 45vw, 92vw" priority={priority} className="object-cover transition duration-700 group-hover:scale-[1.04]" />
        <span className="absolute bottom-[10px] left-[10px] flex items-center gap-[6px] rounded-[8px] bg-white/94 px-[8px] py-[4px] text-[11.5px] font-semibold text-ink shadow-[0_4px_14px_-6px_rgb(0_0_0/0.35)] backdrop-blur">
          <BadgeCheck className="size-[13px] text-verified" />
          <span className="font-bold text-verified-dark">Verified</span>
          <span className="size-[5px] rounded-full bg-verified" />
          re-confirmed {ago(l.confirmedHours)}
        </span>
        <span className="absolute top-[10px] right-[10px] grid size-[32px] place-items-center rounded-full bg-white/92 text-ink shadow-[0_4px_12px_-6px_rgb(0_0_0/0.4)] transition group-hover:text-[#e11d48]">
          <Heart className="size-[15px]" />
        </span>
        {l.featured && <span className="absolute top-[10px] left-[10px] rounded-full bg-brand-600 px-[9px] py-[3px] text-[11px] font-bold text-white">Featured</span>}
      </span>
      <span className="flex min-w-0 flex-1 flex-col p-[14px] sm:p-[16px]">
        <span className="block text-[18px] font-extrabold text-ink">
          {formatPKR(l.price)}
          {l.purpose === "rent" && <span className="text-[12.5px] font-semibold text-muted"> / month</span>}
        </span>
        <span className="mt-[2px] block truncate text-[14.5px] font-bold text-ink group-hover:text-brand-700">{l.title}</span>
        <span className="mt-[5px] flex items-center gap-[5px] truncate text-[13px] text-muted">
          <MapPin className="size-[13px] shrink-0" /> {l.block}, {l.society}
        </span>
        <span className="mt-auto flex items-end justify-between gap-[10px] pt-[12px]">
          <span className="flex flex-wrap items-center gap-x-[14px] gap-y-[4px] text-[12.5px] text-ink">
            {l.beds > 0 && (
              <span className="flex items-center gap-[5px]">
                <BedDouble className="size-[14px] text-muted" /> {l.beds} Beds
              </span>
            )}
            {l.baths > 0 && (
              <span className="flex items-center gap-[5px]">
                <Bath className="size-[14px] text-muted" /> {l.baths} Baths
              </span>
            )}
            <span className="flex items-center gap-[5px]">
              <Ruler className="size-[13px] text-muted" /> {l.area}
            </span>
          </span>
          <Image src={l.agencyLogo} alt={l.agency} width={72} height={30} className="h-[26px] w-auto shrink-0 object-contain opacity-90" />
        </span>
      </span>
    </Link>
  );
}
