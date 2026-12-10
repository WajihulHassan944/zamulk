import type { Metadata } from "next";
import { BadgeCheck, FileCheck2, Gavel, Wallet } from "lucide-react";
import { AuctionFloor } from "@/components/site/Auction";
import { HelpBand, PageHero, SectionHead, Wrap } from "@/components/site/kit";
import { MotionRoot } from "@/components/Motion";
import { delay } from "@/components/motion-utils";
import { LOTS } from "@/lib/market";

export const metadata: Metadata = {
  title: "Auction room: bid on verified property online",
  description: "Live online property auctions with verified documents, transparent bid ladders and a refundable deposit. Bid from anywhere in the world.",
  alternates: { canonical: "/auctionroom" },
};

const STEPS = [
  [FileCheck2, "Documents checked first", "Every lot’s title, NOC and dues are verified before it goes live."],
  [Wallet, "Refundable deposit", "Register with a 2% deposit, returned in full if you don’t win."],
  [Gavel, "Transparent bidding", "See every bid in real time. Late bids extend the clock by two minutes."],
  [BadgeCheck, "Escrow to transfer", "Funds sit in escrow until the transfer is complete at the society office."],
] as const;

export default function Page() {
  return (
    <main className="pb-[30px]">
      <PageHero compact crumbs={[["Auction room"]]} eyebrow="Live now" title="The auction room." accent="Bid with confidence." sub="Verified plots, homes and shops sold by open auction. Watch the bid ladder move and bid from anywhere." />
      <Wrap className="mt-[30px]">
        <AuctionFloor lots={LOTS} />
      </Wrap>
      <Wrap className="mt-[50px]">
        <SectionHead eyebrow="How it works" title="Safe by design" />
        <div className="mt-[16px] grid grid-cols-1 gap-[12px] sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([I, t, d], i) => (
            <div key={t} className="card p-[16px]" data-reveal style={delay(i * 60)}>
              <div className="flex items-center gap-[10px]">
                <span className="font-display text-[22px] font-extrabold text-brand-200">0{i + 1}</span>
                <I className="size-[20px] text-brand-600" strokeWidth={1.8} />
              </div>
              <div className="mt-[8px] text-[15px] font-bold text-ink">{t}</div>
              <p className="mt-[4px] text-[13.5px] leading-relaxed text-muted">{d}</p>
            </div>
          ))}
        </div>
      </Wrap>
      <HelpBand title="Want to auction your property?" sub="We verify, photograph and market your lot, then run the auction for you." />
      <MotionRoot />
    </main>
  );
}
