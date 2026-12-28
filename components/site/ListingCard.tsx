import Image from "next/image";
import Link from "next/link";
import { Bath, BedDouble, Heart, MapPin, Ruler } from "lucide-react";
import { VerifiedMark } from "../VerifiedMark";
import { formatPKR, listings, whenOf, type Listing } from "@/lib/listings";
import type { PropType, Purpose } from "@/lib/places";

/** The landing pages call holiday lets "seasonal"; every other type is one of our kinds. */
export const matchesType = (l: Listing, t: PropType) => (t.slug === "seasonal" ? l.kind === "flat" && l.tags.includes("Furnished") : l.kind === t.slug);

export function listingsFor({ city, type, purpose, society }: { city?: string; type?: PropType; purpose?: Purpose; society?: string }) {
  return listings.filter(
    (l) =>
      (!city || l.city.toLowerCase() === city.toLowerCase()) &&
      (!society || l.society === society) &&
      (!type || matchesType(l, type)) &&
      (!purpose || (purpose === "rent" ? l.purpose === "rent" : l.purpose === "buy")),
  );
}

/** Listing card: verified or not on the photo, agency mark in the corner. `row` lays it out horizontally (list view). */
export function ListingCard({ l, priority, row }: { l: Listing; priority?: boolean; row?: boolean }) {
  return (
    <Link href={`${l.path}`} className={`card hover-lift group overflow-hidden ${row ? "flex flex-col sm:flex-row" : "block"}`}>
      <span className={`relative block shrink-0 overflow-hidden ${row ? "aspect-[16/10] sm:aspect-auto sm:w-[300px]" : "aspect-[16/10]"}`}>
        <Image src={l.img} alt={l.title} fill sizes="(min-width:1280px) 420px, (min-width:640px) 45vw, 92vw" priority={priority} className="object-cover transition duration-700 group-hover:scale-[1.04]" />
        <VerifiedMark verified={l.verified} className="absolute top-[10px] left-[10px]" />
        <span className="absolute top-[10px] right-[10px] grid size-[32px] place-items-center rounded-full bg-white/92 text-ink shadow-[0_4px_12px_-6px_rgb(0_0_0/0.4)] transition group-hover:text-[#e11d48]">
          <Heart className="size-[15px]" />
        </span>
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
                <BedDouble className="size-[14px] text-muted" /> {l.beds} {l.beds === 1 ? "bed" : "beds"}
              </span>
            )}
            {l.baths > 0 && (
              <span className="flex items-center gap-[5px]">
                <Bath className="size-[14px] text-muted" /> {l.baths} {l.baths === 1 ? "bath" : "baths"}
              </span>
            )}
            <span className="flex items-center gap-[5px]">
              <Ruler className="size-[13px] text-muted" /> {l.area}
            </span>
          </span>
          <span className="shrink-0 text-[12.5px] text-muted">{whenOf(l).replace("Confirmed ", "")}</span>
        </span>
      </span>
    </Link>
  );
}
