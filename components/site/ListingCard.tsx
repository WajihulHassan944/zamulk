import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Bath, BedDouble, Maximize2 } from "lucide-react";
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

export function ListingCard({ l, priority }: { l: Listing; priority?: boolean }) {
  return (
    <Link href={`/property/${l.id}`} className="card hover-lift group block overflow-hidden">
      <span className="relative block aspect-[16/10] overflow-hidden">
        <Image src={l.img} alt={l.title} fill sizes="(min-width:1280px) 340px, (min-width:640px) 45vw, 90vw" priority={priority} className="object-cover transition duration-700 group-hover:scale-[1.04]" />
        <span className="absolute top-[10px] left-[10px] flex items-center gap-[5px] rounded-full bg-white/92 px-[9px] py-[4px] text-[11.5px] font-bold text-verified-dark backdrop-blur">
          <BadgeCheck className="size-[13px]" /> Verified
        </span>
        {l.featured && <span className="absolute top-[10px] right-[10px] rounded-full bg-[#f59e0b] px-[9px] py-[4px] text-[11px] font-bold text-white">Featured</span>}
      </span>
      <span className="block p-[14px]">
        <span className="block text-[18px] font-extrabold text-brand-700">
          {formatPKR(l.price)}
          {l.purpose === "rent" && <span className="text-[12.5px] font-semibold text-muted"> / month</span>}
        </span>
        <span className="mt-[2px] block truncate text-[14.5px] font-bold text-ink">{l.title}</span>
        <span className="block truncate text-[13px] text-muted">
          {l.block}, {l.society}
        </span>
        <span className="mt-[10px] flex items-center gap-[14px] text-[12.5px] text-ink">
          {l.beds > 0 && (
            <span className="flex items-center gap-[5px]">
              <BedDouble className="size-[14px] text-muted" /> {l.beds}
            </span>
          )}
          {l.baths > 0 && (
            <span className="flex items-center gap-[5px]">
              <Bath className="size-[14px] text-muted" /> {l.baths}
            </span>
          )}
          <span className="flex items-center gap-[5px]">
            <Maximize2 className="size-[13px] text-muted" /> {l.area}
          </span>
        </span>
      </span>
    </Link>
  );
}
