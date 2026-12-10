"use client";

import Image from "next/image";
import Link from "next/link";
import { BedDouble, Bath, Check, Heart, Images, MapPin, Phone, RotateCw, Ruler, Star } from "lucide-react";
import { WhatsAppIcon } from "../icons";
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
  compared,
  hot,
  onSave,
  onCompare,
  onHover,
}: {
  l: Listing;
  saved: boolean;
  compared: boolean;
  hot: boolean;
  onSave: () => void;
  onCompare: () => void;
  onHover: (id: string | null) => void;
}) {
  const href = `/property/${l.id}`;
  const rent = l.purpose === "rent";

  return (
    <article
      onMouseEnter={() => onHover(l.id)}
      onMouseLeave={() => onHover(null)}
      className={`result-card card img-zoom relative flex flex-col gap-[10px] p-[8px] sm:flex-row sm:gap-[18px] sm:pr-[18px] ${l.featured ? "result-card--featured" : ""} ${hot ? "is-hot" : ""}`}
    >
      <Link href={href} className="relative block h-[190px] w-full shrink-0 overflow-hidden rounded-[12px] sm:h-[158px] sm:w-[262px]" aria-label={l.title}>
        <Image src={l.img} alt={`${l.title}, ${l.block}, ${l.society}`} fill sizes="(min-width: 640px) 262px, 100vw" className="object-cover" />
        <span className="absolute inset-x-0 bottom-0 h-[54px] bg-gradient-to-t from-black/45 to-transparent" />
        {l.tour && (
          <span className="absolute top-[9px] left-[9px] inline-flex h-[26px] items-center gap-[5px] rounded-full bg-white/95 px-[10px] text-[12px] font-semibold text-ink shadow-soft">
            <RotateCw className="size-[13px] text-brand-600" strokeWidth={2.6} />
            360° Tour
          </span>
        )}
        <span className="absolute bottom-[9px] left-[9px] inline-flex h-[24px] items-center gap-[4px] rounded-full bg-black/45 px-[8px] text-[11.5px] font-semibold text-white backdrop-blur-sm">
          <Images className="size-[13px]" strokeWidth={2} /> {l.photos}
        </span>
        <FreshBadge hours={l.confirmedHours} className="absolute right-[8px] bottom-[8px]" />
      </Link>
      <button
        onClick={onSave}
        aria-label={saved ? "Remove from saved" : "Save listing"}
        aria-pressed={saved}
        className="absolute top-[14px] right-[14px] grid size-[30px] sm:right-auto sm:left-[238px] place-items-center rounded-full text-white transition hover:bg-black/20"
      >
        <Heart key={String(saved)} className={`size-[21px] drop-shadow ${saved ? "heart-pop fill-[#ff4d6d] text-[#ff4d6d]" : ""}`} strokeWidth={2} />
      </button>

      <div className="flex min-w-0 flex-1 flex-col px-[6px] pb-[4px] sm:px-0 sm:py-[6px]">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {l.featured && (
              <span className="mb-[6px] inline-flex h-[20px] items-center gap-[4px] rounded-[6px] bg-brand-50 px-[7px] text-[11px] font-bold tracking-wide text-brand-700">
                <Star className="size-[11px] fill-brand-600 text-brand-600" /> Featured
              </span>
            )}
            <Link href={href} className="block">
              <div className="font-display text-[19px] leading-none font-bold tracking-[-0.02em] text-ink">
                {formatPKR(l.price)}
                {rent && <span className="ml-1 text-[13px] font-semibold text-muted">/ month</span>}
              </div>
              <h3 className="mt-[6px] truncate text-[14.5px] font-semibold text-ink transition-colors hover:text-brand-600">{l.title}</h3>
            </Link>
          </div>
          <label className="compare-check mt-[1px] flex shrink-0 cursor-pointer items-center gap-[7px] text-[13px] font-medium text-ink/85 select-none">
            <input type="checkbox" checked={compared} onChange={onCompare} className="peer sr-only" />
            <span className="grid size-[18px] place-items-center rounded-[5px] border border-[#c5d1e0] bg-white transition peer-checked:border-brand-600 peer-checked:bg-brand-600 peer-focus-visible:ring-4 peer-focus-visible:ring-brand-400/25">
              <Check className="size-[12px] text-white" strokeWidth={3.2} />
            </span>
            Compare
          </label>
        </div>

        <div className="mt-[7px] flex items-center gap-[6px] text-[13px] text-[#3d4b60]">
          <MapPin className="size-[14px] shrink-0" strokeWidth={2} />
          <span className="truncate">
            {l.block}, {l.society}, {l.city}
          </span>
        </div>
        <div className="mt-[7px] flex items-center gap-[14px] text-[13px] text-[#3d4b60]">
          {l.beds > 0 && (
            <span className="flex items-center gap-[5px]">
              <BedDouble className="size-[15px]" strokeWidth={1.8} /> {l.beds} Beds
            </span>
          )}
          {l.baths > 0 && (
            <span className="flex items-center gap-[5px]">
              <Bath className="size-[15px]" strokeWidth={1.8} /> {l.baths} Baths
            </span>
          )}
          <span className="flex items-center gap-[5px]">
            <Ruler className="size-[15px]" strokeWidth={1.8} /> {l.area}
          </span>
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-[10px] pt-[10px]">
          <span className="grid size-[34px] shrink-0 place-items-center rounded-full bg-[#eef1f6]">
            <Image src={l.agencyLogo} alt="" width={22} height={22} className="h-[22px] w-auto object-contain" />
          </span>
          <div className="min-w-0 leading-tight">
            <div className="truncate text-[13px] font-semibold text-ink">{l.agency}</div>
            <div className="text-[12px] text-muted">replies in ~{l.replyMins} min</div>
          </div>
          <div className="ml-auto flex gap-[8px]">
            <button className="flex h-[34px] items-center gap-[6px] rounded-[9px] border border-[#bfe6cd] bg-[#e9f8ef] px-[12px] text-[13px] font-semibold text-ink transition hover:bg-[#dbf4e5]">
              <WhatsAppIcon className="size-[16px] text-[#1faa53]" /> WhatsApp
            </button>
            <button className="flex h-[34px] items-center gap-[6px] rounded-[9px] border border-[#d9e1ec] bg-white px-[12px] text-[13px] font-semibold text-ink transition hover:border-brand-400">
              <Phone className="size-[14px] fill-ink" strokeWidth={1.5} /> Call
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
