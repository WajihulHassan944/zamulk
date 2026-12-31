"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, Images, Scale } from "lucide-react";
import { useState } from "react";
import { ContactRow } from "../LeadGate";
import { PhotoViewer } from "../ui/Photos";
import { VerifiedMark } from "../VerifiedMark";
import { shortlist, useShortlist } from "@/lib/shortlist";
import { formatPKR, whenOf, type Listing } from "@/lib/listings";
import { photosFor } from "@/lib/photoSets";

export function ResultCard({
  l,
  saved,
  onSave,
}: {
  l: Listing;
  saved: boolean;
  onSave: () => void;
}) {
  const compared = useShortlist().compare.includes(l.id);
  const specs = [l.beds > 0 && `${l.beds} ${l.beds === 1 ? "bed" : "beds"}`, l.baths > 0 && `${l.baths} ${l.baths === 1 ? "bath" : "baths"}`, l.area].filter(Boolean).join(" · ");
  const open = l.balloted !== undefined && [l.balloted ? "Balloted" : "Not balloted", l.tags.includes("Possession") ? "possession given" : "no possession yet"].join(", ");
  const [look, setLook] = useState(false);
  const photos = photosFor(l.kind, l.img);
  const icon = "grid size-[34px] place-items-center rounded-full transition";

  return (
    <article className="result-card card img-zoom flex flex-col gap-[12px] p-[8px] sm:flex-row sm:gap-[20px]">
      <div className="relative h-[196px] w-full shrink-0 overflow-hidden rounded-[12px] sm:h-auto sm:min-h-[172px] sm:w-[262px]">
        <Link href={l.path} className="absolute inset-0" aria-label={l.title}>
          <Image src={l.img} alt={`${l.title}, ${l.block}, ${l.society}`} fill sizes="(min-width: 640px) 262px, 100vw" className="object-cover" />
          <VerifiedMark verified={l.verified} className="absolute top-[10px] left-[10px]" />
        </Link>
        <button type="button" onClick={() => setLook(true)} aria-label={`View all ${photos.length} photos of ${l.title}`} title="View all photos" className="absolute right-[10px] bottom-[10px] flex h-[30px] items-center gap-[6px] rounded-full bg-[#0b1f44]/75 px-[11px] text-[12.5px] font-medium text-white tabular-nums transition hover:bg-[#0b1f44]">
          <Images className="size-[14px]" strokeWidth={2} /> {photos.length}
        </button>
      </div>
      {look && <PhotoViewer photos={photos} title={l.title} onClose={() => setLook(false)} />}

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
          {l.block}, {l.society}, {l.city}
        </p>
        <p className="mt-[5px] text-[13.5px] text-ink/80">
          {specs}
          {open && <> · {open}</>}
        </p>
        {l.plan && (
          <p className="mt-[5px] text-[13.5px] text-ink/80">
            Instalments: {formatPKR(l.plan.down)} on booking, then <span className="font-medium text-ink">{formatPKR(l.plan.monthly)} a month</span> for {l.plan.months} months
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-[14px] gap-y-[12px] pt-[12px]">
          <p className="min-w-0 truncate text-[12.5px] text-muted">
            {whenOf(l)} · {l.agency}
          </p>
          <ContactRow id={l.id} agency={l.agency} title={l.title} className="w-full sm:w-auto" />
        </div>
      </div>
    </article>
  );
}
