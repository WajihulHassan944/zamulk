import type { Metadata } from "next";
import { BadgeCheck, FileCheck2, Gavel, ShieldCheck, Users, Wallet } from "lucide-react";
import { AuctionFloor } from "@/components/site/Auction";
import { HelpBand, PageHero, SectionHead, Steps, TrustStrip, Wrap } from "@/components/site/kit";
import { MotionRoot } from "@/components/Motion";
import { formatPKR } from "@/lib/listings";
import { LOTS } from "@/lib/market";

export const metadata: Metadata = {
  title: "Auction room: bid on verified property online",
  description: "Live online property auctions with verified documents, transparent bid ladders and a refundable deposit. Bid from anywhere in the world.",
  alternates: { canonical: "/auction-room" },
};

const STEPS = [
  [FileCheck2, "Documents checked first", "Every lot’s title, NOC and dues are verified before it goes live."],
  [Wallet, "Refundable deposit", "Register with a 2% deposit, returned in full if you don’t win."],
  [Gavel, "Transparent bidding", "See every bid in real time. Late bids extend the clock by two minutes."],
  [BadgeCheck, "Escrow to transfer", "Funds sit in escrow until the transfer is complete at the society office."],
] as const;

const SOLD = [
  ["A-109", "8 Marla house, Overseas B", "Bahria Town Phase 8", 17_400_000, 15_900_000, "3 Dec"],
  ["A-107", "1 Kanal plot, Sector E", "Bahria Town Phase 8", 27_900_000, 26_000_000, "29 Nov"],
  ["A-104", "Ground-floor shop, Civic Centre", "Bahria Town Phase 4", 31_500_000, 30_000_000, "22 Nov"],
  ["A-101", "5 Marla plot, Block C", "Gulberg Greens", 6_950_000, 6_200_000, "15 Nov"],
] as const;

export default function Page() {
  const total = LOTS.reduce((s, l) => s + l.current, 0);
  const TRUST = [
    [Gavel, `${LOTS.length} lots live`, `${formatPKR(total, { short: true })} in open bids`],
    [Users, "86 bidders", "Registered this week"],
    [ShieldCheck, "Verified documents", "Before every lot goes live"],
    [Wallet, "2% deposit", "Refunded if you don’t win"],
  ] as const;
  return (
    <main className="pb-[30px]">
      <PageHero compact photo="/img/insp-aerial.jpg" crumbs={[["Auction room"]]} eyebrow="Live now" title="Live property" accent="auctions" sub="Verified plots, homes and shops sold by open auction. Watch the bid ladder move and bid from anywhere in the world." />
      <Wrap className="relative z-10 mt-[22px]">
        <TrustStrip items={TRUST} />
      </Wrap>
      <Wrap className="mt-[36px]">
        <SectionHead title="On the floor now" />
        <div className="mt-[14px]">
          <AuctionFloor lots={LOTS} />
        </div>
      </Wrap>
      <Wrap className="mt-[40px]">
        <SectionHead title="Recently sold" sub="Final prices from the last few auctions. Every lot closed above its reserve." />
        <div className="card mt-[14px] overflow-x-auto" data-reveal>
          <table className="w-full min-w-[680px] text-left text-[14px] tabular-nums">
            <thead>
              <tr className="bg-[#f1f6fd] text-[13px] text-muted">
                <th className="px-[16px] py-[10px] font-semibold">Lot</th>
                <th className="px-[16px] py-[10px] font-semibold">Property</th>
                <th className="px-[16px] py-[10px] text-right font-semibold">Reserve</th>
                <th className="px-[16px] py-[10px] text-right font-semibold">Sold for</th>
                <th className="px-[16px] py-[10px] text-right font-semibold">Closed</th>
              </tr>
            </thead>
            <tbody>
              {SOLD.map(([id, t, p, sold, res, d]) => (
                <tr key={id} className="border-t border-line transition hover:bg-[#f8fbff]">
                  <td className="px-[16px] py-[11px] font-semibold text-muted">{id}</td>
                  <td className="px-[16px] py-[11px]">
                    <span className="block font-semibold text-ink">{t}</span>
                    <span className="block text-[12.5px] text-muted">{p}</span>
                  </td>
                  <td className="px-[16px] py-[11px] text-right text-muted">{formatPKR(res, { short: true })}</td>
                  <td className="px-[16px] py-[11px] text-right whitespace-nowrap">
                    <b className="text-ink">{formatPKR(sold, { short: true })}</b>{" "}
                    <span className="ml-[4px] rounded-full bg-[#e7f7ee] px-[7px] py-[2px] text-[11.5px] font-bold text-verified-dark">+{Math.round(((sold - res) / res) * 100)}%</span>
                  </td>
                  <td className="px-[16px] py-[11px] text-right text-muted">{d}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Wrap>
      <Wrap className="mt-[40px]">
        <SectionHead title="Safe by design" />
        <div className="mt-[14px]">
          <Steps steps={STEPS} />
        </div>
      </Wrap>
      <HelpBand title="Want to auction your property?" sub="We verify, photograph and market your lot, then run the auction for you." />
      <MotionRoot />
    </main>
  );
}
