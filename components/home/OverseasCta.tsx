"use client";

import Link from "next/link";
import { ArrowRight, Gauge } from "lucide-react";
import { WhatsAppIcon } from "../icons";
import { requestContact } from "../LeadGate";

/** Lead capture for the overseas band: book, WhatsApp, or value the property first. */
export function OverseasCta() {
  return (
    <div className="mt-[22px] lg:mt-[26px]">
      <div className="flex flex-wrap items-center gap-[10px]">
        <Link href="/overseas#book" className="btn-primary inline-flex h-[46px] items-center gap-[8px] rounded-[12px] px-[20px] text-[14.5px] font-semibold">
          Book an inspection <ArrowRight className="size-[16px]" />
        </Link>
        <button onClick={() => requestContact({ id: "overseas-inspection", agency: "Zamulk overseas desk", title: "Property inspection from abroad", via: "whatsapp" })} className="inline-flex h-[46px] items-center gap-[8px] rounded-[12px] border border-[#bfe6cd] bg-[#e9f8ef] px-[18px] text-[14.5px] font-semibold text-ink transition hover:bg-[#dbf4e5]">
          <WhatsAppIcon className="size-[19px] text-[#1faa53]" /> WhatsApp our team
        </button>
      </div>
      <Link href="/property-assessment" className="mt-[12px] inline-flex items-center gap-[8px] text-[13.5px] font-semibold text-brand-700 hover:underline">
        <Gauge className="size-[16px]" /> Want to know what it’s worth too? Add a free price assessment
      </Link>
    </div>
  );
}
