"use client";

/** Pages every dashboard has: the calculators, the auction room and Add property. */
import Link from "next/link";
import { useState } from "react";
import { AuctionRoom } from "../auction/AuctionRoom";
import { Calculator } from "../home/Calculators";
import { AddPropertyPage } from "../add/AddPropertyPage";
import { AreaTools } from "../site/AreaTools";
import { Card, PageTitle, Status } from "./kit";
import { useAccount } from "@/lib/account";
import type { CalcId } from "@/lib/calculators";
import { LOTS, bidPrice } from "@/lib/market";
import { useRequests } from "@/lib/requests";

const TOOLS = [["area", "Area converter"], ["cost", "True cost of buying"], ["finance", "Home finance"], ["build", "Construction cost"], ["yield", "Rental yield"]] as const;

export function DashCalculators() {
  const [tool, setTool] = useState<(typeof TOOLS)[number][0]>("area");
  return (
    <>
      <PageTitle title="Calculators" sub="Every calculator from the site, without leaving your dashboard.">
        <Link href="/property-assessment" className="text-[14px] font-semibold text-brand-600 hover:underline">
          Check a property’s price
        </Link>
      </PageTitle>
      <div role="group" aria-label="Calculator" className="swipe-row -mx-[14px] flex gap-[8px] overflow-x-auto px-[14px] pt-[2px] pb-[14px] sm:mx-0 sm:px-[2px]">
        {TOOLS.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={tool === id} onClick={() => setTool(id)} className={`h-[40px] shrink-0 rounded-full px-[17px] text-[14px] transition ${tool === id ? "bg-navy-800 font-medium text-white" : "bg-white text-ink ring-1 ring-line hover:ring-brand-400"}`}>
            {label}
          </button>
        ))}
      </div>
      {tool === "area" ? (
        <AreaTools />
      ) : (
        <div className="overflow-hidden rounded-[20px] bg-white ring-1 ring-line/80">
          <Calculator key={tool} id={tool as CalcId} />
        </div>
      )}
    </>
  );
}

export function DashAuction() {
  const { user } = useAccount();
  const bids = useRequests().filter((r) => r.kind === "bid" && r.phone === user?.phone);
  return (
    <>
      <PageTitle title="Auction room" sub="The highest offer wins when the time runs out." />
      {bids.length > 0 && (
        <Card title="Your bids" className="mb-[18px]">
          <ul>
            {bids.map((b) => (
              <li key={b.id} className="flex items-center gap-[14px] border-t border-line py-[11px] first:border-0 first:pt-0 last:pb-0">
                <span className="min-w-0 flex-1 truncate text-[14px] text-ink">{b.about}</span>
                <b className="text-[14px] font-semibold text-ink tabular-nums">{bidPrice(b.amount ?? 0)}</b>
                <Status>{b.status}</Status>
              </li>
            ))}
          </ul>
        </Card>
      )}
      <AuctionRoom lots={LOTS} plain />
    </>
  );
}

export const DashAdd = () => <AddPropertyPage inside />;
