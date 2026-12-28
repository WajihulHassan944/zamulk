import Image from "next/image";
import Link from "next/link";
import { Clock3 } from "lucide-react";
import { HomeHead, SEC } from "./Discover";
import { delay } from "../motion-utils";
import { LOTS } from "@/lib/market";

const span = (min: number) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${min % 60 ? `${min % 60} min` : ""}`.trim());

/** The lots closing soonest. Bidding itself happens in the auction room. */
export function AuctionBand() {
  const lots = [...LOTS].sort((a, b) => a.endsInMin - b.endsInMin).slice(0, 4);
  return (
    <section id="auction" className={`${SEC} sec-gap`}>
      <HomeHead title="In the auction room" sub="Checked properties, sold to the highest bidder online." href="/auction-room" cta="Enter the room" />
      <div className="swipe-row -mx-[16px] mt-[16px] flex gap-[12px] overflow-x-auto px-[16px] pb-[4px] [scroll-padding-inline:16px] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:mt-[20px] lg:grid-cols-4 lg:gap-[18px]">
        {lots.map((l, i) => (
          <Link key={l.id} href="/auction-room#floor" data-reveal="soft" style={delay(i * 50)} className="img-zoom group flex flex-col rounded-[16px] bg-white ring-1 ring-line transition hover:ring-brand-400 max-sm:my-px max-sm:w-[76%] max-sm:shrink-0">
            <span className="relative block aspect-[16/9] overflow-hidden rounded-t-[16px]">
              <Image src={l.img} alt="" fill sizes="(min-width: 1024px) 330px, 76vw" className="object-cover" />
              <span className="absolute bottom-[10px] left-[10px] flex items-center gap-[6px] rounded-[7px] bg-[#0b1f44]/85 px-[9px] py-[5px] text-[12.5px] font-medium text-white">
                <Clock3 className="size-[14px]" strokeWidth={2} /> {span(l.endsInMin)} left
              </span>
            </span>
            <span className="block p-[14px]">
              <span className="block truncate text-[15px] font-semibold text-ink group-hover:text-brand-600">{l.title}</span>
              <span className="mt-[2px] block truncate text-[13px] text-muted">
                {l.society}, {l.city}
              </span>
              <span className="mt-[10px] block text-[13px] text-ink">
                {l.bids} bids so far
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
