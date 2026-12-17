"use client";

import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Heart, Scale } from "lucide-react";
import { ContactButtons } from "../LeadGate";
import { shortlist, useShortlist } from "@/lib/shortlist";
import { formatPKR, freshness, type Listing } from "@/lib/listings";

export function FreshBadge({ hours, className = "" }: { hours: number; className?: string }) {
  const tone = hours <= 72 ? "fresh-badge--new" : hours <= 168 ? "fresh-badge--week" : "fresh-badge--old";
  return (
    <span className={`fresh-badge ${tone} ${className}`}>
      {hours <= 168 ? "Verified · " : ""}
      {freshness(hours)}
    </span>
  );
}

export function ResultCard({
  l,
  saved,
  hot,
  onSave,
  onHover,
}: {
  l: Listing;
  saved: boolean;
  hot: boolean;
  onSave: () => void;
  onHover: (id: string | null) => void;
}) {
  const compared = useShortlist().compare.includes(l.id);
  const badge = [l.featured && "Featured", l.tour && "360° tour"].filter(Boolean).join(" · ");
  const specs = [l.beds > 0 && `${l.beds} ${l.beds === 1 ? "bed" : "beds"}`, l.baths > 0 && `${l.baths} ${l.baths === 1 ? "bath" : "baths"}`, l.area].filter(Boolean).join(" · ");
  const icon = "grid size-[34px] place-items-center rounded-full transition";

  return (
    <article
      onMouseEnter={() => onHover(l.id)}
      onMouseLeave={() => onHover(null)}
      className={`result-card card img-zoom flex flex-col gap-[12px] p-[8px] sm:flex-row sm:gap-[20px] ${hot ? "is-hot" : ""}`}
    >
      <Link href={l.path} className="relative block h-[196px] w-full shrink-0 overflow-hidden rounded-[12px] sm:h-auto sm:min-h-[172px] sm:w-[262px]" aria-label={l.title}>
        <Image src={l.img} alt={`${l.title}, ${l.block}, ${l.society}`} fill sizes="(min-width: 640px) 262px, 100vw" className="object-cover" />
        {badge && <span className="absolute top-[10px] left-[10px] rounded-[7px] bg-white/95 px-[9px] py-[4px] text-[12px] font-medium text-ink">{badge}</span>}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col px-[8px] pb-[6px] sm:py-[8px] sm:pr-[10px] sm:pl-0">
        <div className="flex items-start justify-between gap-[12px]">
          <div className="font-display text-[20px] leading-[34px] font-bold tracking-[-0.02em] text-ink">
            {formatPKR(l.price)}
            {l.purpose === "rent" && <span className="ml-[4px] text-[13px] font-medium text-muted">/ month</span>}
          </div>
          <div className="-mr-[6px] flex shrink-0">
            <button onClick={() => shortlist.toggleCompare(l.id)} aria-pressed={compared} aria-label={compared ? "Remove from compare" : "Add to compare"} title={compared ? "Comparing" : "Compare"} className={`${icon} ${compared ? "bg-brand-600 text-white" : "text-ink/55 hover:bg-page hover:text-ink"}`}>
              <Scale className="size-[18px]" strokeWidth={1.8} />
            </button>
            <button onClick={onSave} aria-pressed={saved} aria-label={saved ? "Remove from saved" : "Save listing"} title={saved ? "Saved" : "Save"} className={`${icon} hover:bg-page ${saved ? "text-[#ff4d6d]" : "text-ink/55 hover:text-ink"}`}>
              <Heart key={String(saved)} className={`size-[19px] ${saved ? "heart-pop fill-[#ff4d6d]" : ""}`} strokeWidth={1.8} />
            </button>
          </div>
        </div>
        <h3 className="truncate text-[15px] font-medium text-ink">
          <Link href={l.path} className="hover:text-brand-600">
            {l.title}
          </Link>
        </h3>
        <p className="mt-[5px] truncate text-[13.5px] text-muted">
          {l.block}, {l.society}
        </p>
        <p className="mt-[5px] text-[13.5px] text-ink/80">{specs}</p>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-[14px] gap-y-[12px] pt-[12px]">
          <p className="flex min-w-0 items-center gap-[6px] text-[12.5px] text-muted">
            <BadgeCheck className="size-[16px] shrink-0 fill-verified text-white" strokeWidth={2} />
            <span className="truncate">
              {freshness(l.confirmedHours)} · {l.agency}
            </span>
          </p>
          <ContactButtons id={l.id} agency={l.agency} title={l.title} size="sm" className="w-full sm:w-auto" />
        </div>
      </div>
    </article>
  );
}
