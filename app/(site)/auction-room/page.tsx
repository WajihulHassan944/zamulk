import type { Metadata } from "next";
import { BadgeCheck, FileCheck2, Gavel, Wallet } from "lucide-react";
import { AuctionRoom } from "@/components/auction/AuctionRoom";
import { HelpBand, SectionHead, Steps, Wrap } from "@/components/site/kit";
import { MotionRoot } from "@/components/Motion";
import { LOTS } from "@/lib/market";

export const metadata: Metadata = {
  title: "Auction room: property auctions for investors in Pakistan",
  description: "Investor-only online property auctions in Lahore, Islamabad, Rawalpindi and Karachi. Verified lots priced under Zamulk’s market assessment, 12 free credits when you sign in.",
  alternates: { canonical: "/auction-room" },
};

const STEPS = [
  [FileCheck2, "Documents checked first", "Every lot’s title, NOC and dues are verified before it goes live."],
  [Wallet, "Refundable deposit", "A 2% deposit on leading bids, returned in full if you don’t win."],
  [Gavel, "Time-boxed bidding", "Every lot runs on a clock. Late bids add two minutes so nobody is sniped."],
  [BadgeCheck, "Escrow to transfer", "Funds sit in escrow until the transfer is complete at the society office."],
] as const;

export default function Page() {
  return (
    <main className="pb-[30px]">
      <AuctionRoom lots={LOTS} />
      <Wrap className="mt-[44px]">
        <SectionHead title="Safe by design" sub="Built for investors who want a clean exit, not a surprise at the society office." />
        <div className="mt-[14px]">
          <Steps steps={STEPS} />
        </div>
      </Wrap>
      <HelpBand title="Want to auction your property?" sub="We verify, photograph and market your lot to investors, then run the auction for you." />
      <MotionRoot />
    </main>
  );
}
