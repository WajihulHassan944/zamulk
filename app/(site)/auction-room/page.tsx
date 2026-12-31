import type { Metadata } from "next";
import { AuctionRoom } from "@/components/auction/AuctionRoom";
import { MotionRoot } from "@/components/Motion";
import { HelpBand, PageHead, Wrap } from "@/components/site/kit";
import { LOTS } from "@/lib/market";

export const metadata: Metadata = {
  title: "Auction room: bid on property in Pakistan",
  description: "Houses, plots and shops in Rawalpindi, Islamabad, Lahore and Karachi, sold to the highest bidder. See the highest bid and the time left, and place yours.",
  alternates: { canonical: "/auction-room" },
};

const STEPS = [
  ["Pick a property", "Verified means we have checked its papers. Not verified means we haven’t yet."],
  ["Place your bid", "Choose an amount. You pay nothing to bid."],
  ["Highest bid wins", "We call the winner, take the deposit and handle the transfer."],
];

export default function Page() {
  return (
    <main className="pb-[30px]">
      <PageHead crumbs={[["Auction room"]]} title="Auction room" sub="The highest offer wins when the time runs out." />
      <Wrap className="mt-[20px]">
        <AuctionRoom lots={LOTS} />
        <ol className="mt-[38px] grid gap-[18px] border-t border-line pt-[28px] sm:grid-cols-3 lg:gap-[36px]">
          {STEPS.map(([t, s], i) => (
            <li key={t} className="flex gap-[14px]">
              <span className="grid size-[34px] shrink-0 place-items-center rounded-full bg-brand-50 text-[14px] font-semibold text-brand-700">{i + 1}</span>
              <span>
                <span className="block text-[15.5px] font-semibold text-ink">{t}</span>
                <span className="mt-[2px] block text-[14px] leading-relaxed text-muted">{s}</span>
              </span>
            </li>
          ))}
        </ol>
      </Wrap>
      <HelpBand title="Want to auction your property?" sub="We check the papers, take the photos and run the sale for you." />
      <MotionRoot />
    </main>
  );
}
