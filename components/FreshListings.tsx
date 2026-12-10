"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  BedDouble,
  ChevronRight,
  ChevronUp,
  Clock3,
  Heart,
  Layers,
  MapPin,
  Phone,
  RotateCw,
  Scale,
  X,
} from "lucide-react";
import { MarkAlHafiz, MarkBuildings, MarkGrand, MarkSapphire, WhatsAppIcon } from "./icons";
import { delay } from "./motion-utils";

const PROPERTY_IDS = ["bt8-10m-overseas-a", "bt8-1k-sector-f", "bt8-10m-sector-e", "bt8-1k-rafi"];

type Listing = {
  id: number;
  img: string;
  price: string;
  location: string;
  short: string;
  specs: string;
  agency: string;
  mark: React.ReactNode;
  tour?: boolean;
};

const listings: Listing[] = [
  {
    id: 1,
    img: "/img/listing-1.jpg",
    price: "PKR 1.85 Crore",
    location: "Bahria Town Phase 8, Rawalpindi",
    short: "Bahria Town Ph 8",
    specs: "5 Bed · 6 Bath · 10 Marla",
    agency: "Enclave Properties",
    mark: <MarkBuildings className="size-[34px] text-[#3a4a63]" />,
  },
  {
    id: 2,
    img: "/img/listing-2.jpg",
    price: "PKR 3.25 Crore",
    location: "Bahria Town Phase 8, Rawalpindi",
    short: "Bahria Town Ph 8",
    specs: "6 Bed · 7 Bath · 1 Kanal",
    agency: "Sapphire Estate",
    mark: <MarkSapphire className="size-[32px]" />,
    tour: true,
  },
  {
    id: 3,
    img: "/img/listing-3.jpg",
    price: "PKR 2.10 Crore",
    location: "DHA Lahore Phase 6",
    short: "DHA Lahore Ph 6",
    specs: "5 Bed · 5 Bath · 10 Marla",
    agency: "Al-Hafiz Properties",
    mark: <MarkAlHafiz className="size-[32px]" />,
  },
  {
    id: 4,
    img: "/img/listing-4.jpg",
    price: "PKR 4.75 Crore",
    location: "Gulberg Islamabad",
    short: "Gulberg Islamabad",
    specs: "6 Bed · 7 Bath · 1 Kanal",
    agency: "Grand Associates",
    mark: <MarkGrand className="size-[32px]" />,
  },
];

const recent = [
  { img: "/img/listing-3.jpg", title: "10 Marla House", sub: "DHA Lahore" },
  { img: "/img/listing-2.jpg", title: "1 Kanal House", sub: "Bahria Town Rwp" },
  { img: "/img/listing-1.jpg", title: "5 Marla House", sub: "Gulberg Islamabad" },
];

function ListingCard({
  l,
  i,
  saved,
  onSave,
}: {
  l: Listing;
  i: number;
  saved: boolean;
  onSave: () => void;
}) {
  return (
    <article data-reveal className="card hover-lift img-zoom relative w-[80%] max-w-[330px] shrink-0 overflow-hidden sm:w-[46%] lg:w-auto lg:max-w-none" style={delay(i * 80)}>
      <div className="relative h-[190px] overflow-hidden lg:h-[220px]">
        <Image src={l.img} alt={`${l.specs} in ${l.location}`} fill sizes="(min-width: 1024px) 340px, 80vw" className="object-cover" />
        {l.tour && (
          <span className="absolute top-[14px] left-[14px] inline-flex h-[34px] items-center gap-[6px] rounded-full bg-white px-[13px] text-[14px] font-semibold text-ink shadow-soft">
            <RotateCw className="size-[16px] text-brand-600" strokeWidth={2.6} />
            360° Tour
          </span>
        )}
        <button
          onClick={onSave}
          style={{ zIndex: 2 }}
          aria-label={saved ? "Remove from saved" : "Save listing"}
          className="absolute top-[12px] right-[12px] grid size-[38px] place-items-center rounded-full text-white transition hover:bg-black/15"
        >
          <Heart
            key={saved ? "on" : "off"}
            className={`size-[26px] drop-shadow ${saved ? "heart-pop fill-[#ff4d6d] text-[#ff4d6d]" : ""}`}
            strokeWidth={2}
          />
        </button>
        <span className="absolute bottom-[12px] left-[12px] inline-flex h-[30px] items-center rounded-full bg-verified-dark/95 px-[12px] text-[12px] lg:h-[32px] lg:px-[13px] lg:text-[13px] font-medium text-white shadow-soft">
          Verified · Confirmed 2 days ago
        </span>
      </div>

      <div className="px-[16px] pt-[12px] pb-[16px] lg:px-[18px] lg:pt-[14px] lg:pb-[18px]">
        <Link href={`/property/${PROPERTY_IDS[i % PROPERTY_IDS.length]}`} className="font-display block text-[19px] font-bold lg:text-[21px] tracking-[-0.02em] text-ink after:absolute after:inset-0 after:content-['']">
          {l.price}
        </Link>
        <div className="mt-[8px] flex items-center gap-2 text-[14px] text-[#3d4b60]">
          <MapPin className="size-[17px] shrink-0" strokeWidth={2} />
          <span className="truncate">{l.location}</span>
        </div>
        <div className="mt-[10px] flex items-center gap-2 text-[14px] text-[#3d4b60]">
          <BedDouble className="size-[19px] shrink-0" strokeWidth={1.8} />
          {l.specs}
        </div>
        <div className="mt-[14px] flex items-center gap-3">
          {l.mark}
          <span className="text-[14px] font-semibold text-ink">{l.agency}</span>
        </div>
        <div className="mt-[14px] grid grid-cols-[1.35fr_1fr] gap-[10px] lg:mt-[16px] lg:gap-[12px]">
          <button className="flex h-[42px] items-center justify-center gap-2 rounded-[10px] border border-[#bfe6cd] bg-[#e9f8ef] text-[14px] font-semibold text-ink transition hover:bg-[#dbf4e5]">
            <WhatsAppIcon className="size-[20px] text-[#1faa53]" />
            WhatsApp
          </button>
          <button className="flex h-[42px] items-center justify-center gap-2 rounded-[10px] border border-[#d9e1ec] bg-white text-[14px] font-semibold text-ink transition hover:border-brand-400">
            <Phone className="size-[17px] fill-ink" strokeWidth={1.5} />
            Call
          </button>
        </div>
      </div>
    </article>
  );
}

export function FreshListings() {
  const [saved, setSaved] = useState<number[]>([]);
  const [compare, setCompare] = useState<number[]>([1, 2]);
  const [leaving, setLeaving] = useState<number[]>([]);
  const compared = listings.filter((l) => compare.includes(l.id));
  const removeCompare = (id: number) => {
    setLeaving((s) => [...s, id]);
    setTimeout(() => {
      setCompare((c) => c.filter((x) => x !== id));
      setLeaving((s) => s.filter((x) => x !== id));
    }, 220);
  };

  return (
    <section id="buy" className="mx-auto max-w-[1440px] px-[16px] pt-[44px] sm:px-[24px] lg:px-[30px] lg:pt-[56px]">
      <div data-reveal className="flex items-end justify-between gap-[12px]">
        <div>
          <div className="eyebrow">New &amp; verified listings</div>
          <h2 className="font-display mt-[8px] text-[26px] leading-none font-extrabold text-ink lg:mt-[10px] lg:text-[32px]">Fresh this week</h2>
        </div>
        <button className="card flex h-[40px] shrink-0 items-center gap-2 px-[12px] text-[13px] font-semibold whitespace-nowrap lg:h-[48px] lg:gap-2.5 lg:px-[18px] lg:text-[14.5px] text-ink transition hover:text-brand-600">
          <MapPin className="size-[17px] text-brand-600 lg:size-[20px]" strokeWidth={2.2} />
          Map view
        </button>
      </div>

      <div className="swipe-row -mx-[16px] mt-[20px] flex gap-[14px] overflow-x-auto px-[16px] pt-[2px] pb-[14px] sm:-mx-[24px] sm:px-[24px] lg:mx-0 lg:mt-[30px] lg:grid lg:grid-cols-4 lg:gap-[22px] lg:overflow-visible lg:p-0">
        {listings.map((l, i) => (
          <ListingCard
            key={l.id}
            l={l}
            i={i}
            saved={saved.includes(l.id)}
            onSave={() => setSaved((s) => (s.includes(l.id) ? s.filter((x) => x !== l.id) : [...s, l.id]))}
          />
        ))}
      </div>

      {/* Compare tray */}
      <div data-reveal="soft" className="card mt-[14px] flex flex-wrap items-center gap-y-[12px] px-[16px] py-[14px] lg:mt-[26px] lg:h-[100px] lg:flex-nowrap lg:px-[30px] lg:py-0">
        <Layers className="size-[22px] text-brand-600 lg:size-[28px]" strokeWidth={2} />
        <span className="ml-3 text-[15px] font-semibold text-ink">
          Compare (<span key={compared.length} className="digit-in">{compared.length}</span>)
        </span>
        <ChevronUp className="ml-3 size-[20px] text-ink" strokeWidth={2.4} />
        <span className="mx-[26px] hidden h-[40px] w-px bg-line lg:block" />
        <div className="order-last flex w-full flex-col gap-[10px] lg:order-none lg:w-auto lg:flex-row lg:gap-[34px]">
          {compared.map((l) => (
            <div key={l.id} className={`flex items-center ${leaving.includes(l.id) ? "pop-out" : "pop-in"}`}>
              <div className="relative h-[52px] w-[80px] shrink-0 overflow-hidden rounded-[8px] lg:h-[62px] lg:w-[100px]">
                <Image src={l.img} alt="" fill sizes="100px" className="object-cover" />
              </div>
              <div className="mr-[18px] ml-[12px] min-w-0 flex-1 lg:ml-[14px] lg:flex-none">
                <div className="text-[15px] font-bold text-ink">{l.price}</div>
                <div className="text-[14px] text-muted">{l.short}</div>
              </div>
              <button
                aria-label="Remove from compare"
                onClick={() => removeCompare(l.id)}
                className="grid size-[32px] place-items-center rounded-full bg-white text-ink shadow-soft transition hover:bg-brand-50"
              >
                <X className="size-[17px]" strokeWidth={2.4} />
              </button>
            </div>
          ))}
        </div>
        <button className="btn-primary ml-auto flex h-[40px] items-center justify-center gap-2 rounded-[11px] px-[14px] text-[13.5px] font-semibold lg:h-[48px] lg:w-[220px] lg:gap-3 lg:rounded-[12px] lg:px-0 lg:text-[15px]">
          <Scale className="size-[18px] lg:size-[22px]" strokeWidth={2} />
          Open compare
        </button>
      </div>

      {/* Recently viewed */}
      <div data-reveal="soft" className="card mt-[14px] flex flex-wrap items-center px-[16px] py-[14px] lg:mt-[22px] lg:h-[110px] lg:flex-nowrap lg:px-[24px] lg:py-0">
        <Clock3 className="size-[22px] text-brand-600 lg:size-[32px]" strokeWidth={2} />
        <span className="ml-[10px] text-[16px] font-bold text-ink lg:ml-[16px] lg:w-[230px] lg:text-[18px]">Recently viewed</span>
        <div className="swipe-row mt-[12px] flex w-full gap-[10px] overflow-x-auto lg:mt-0 lg:grid lg:flex-1 lg:grid-cols-3 lg:gap-[16px] lg:overflow-visible">
          {recent.map((r) => (
            <button
              key={r.title}
              className="img-zoom flex h-[70px] w-[260px] shrink-0 items-center rounded-[12px] border border-line bg-white px-[8px] text-left lg:h-[78px] lg:w-auto transition hover:border-brand-400"
            >
              <div className="relative h-[54px] w-[84px] shrink-0 overflow-hidden rounded-[8px] lg:h-[62px] lg:w-[104px]">
                <Image src={r.img} alt="" fill sizes="104px" className="object-cover" />
              </div>
              <div className="ml-[12px] min-w-0 flex-1 lg:ml-[14px]">
                <div className="truncate text-[14px] font-semibold text-ink lg:text-[14.5px]">{r.title}</div>
                <div className="truncate text-[13px] text-muted lg:text-[14px]">{r.sub}</div>
              </div>
              <ChevronRight className="mr-2 size-[20px] text-ink" strokeWidth={2.2} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
