import { BadgeCheck, Building2, Landmark, UserRound } from "lucide-react";
import { bidPrice, type Lot } from "@/lib/market";

const short = (n: number) => bidPrice(n).replace("PKR ", "");

/** Where the bidding stands: it starts on the left, the owner's demand is on the right, the highest offer sits in between. */
export function BidBar({ lot, now }: { lot: Lot; now: number }) {
  const at = Math.min(100, Math.max(0, ((now - lot.reserve) / (lot.demand - lot.reserve)) * 100));
  return (
    <span className="block" role="img" aria-label={`Starting offer ${bidPrice(lot.reserve)}, highest offer now ${bidPrice(now)}, demand ${bidPrice(lot.demand)}`}>
      <span className="relative block h-[6px] rounded-full bg-[#e3ecf8]">
        <span className="absolute inset-y-0 left-0 rounded-full bg-brand-600 transition-[width] duration-500" style={{ width: `${at}%` }} />
        <span className="absolute top-1/2 size-[14px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-brand-600 shadow-[0_1px_4px_rgb(15_42_82/0.4)] transition-[left] duration-500" style={{ left: `clamp(7px, ${at}%, calc(100% - 7px))` }} />
      </span>
      <span className="mt-[8px] flex justify-between gap-[10px] text-[12px] leading-[1.35] text-muted">
        <span>
          Starting offer
          <span className="block text-[13px] font-medium text-ink tabular-nums">{short(lot.reserve)}</span>
        </span>
        <span className="text-right">
          Demand
          <span className="block text-[13px] font-medium text-ink tabular-nums">{short(lot.demand)}</span>
        </span>
      </span>
    </span>
  );
}

const ICON = { Owner: UserRound, Agency: Building2, Bank: Landmark };
/** Who put it up for auction. */
export function PostedBy({ by, className = "" }: { by: Lot["by"]; className?: string }) {
  const I = ICON[by.as];
  return (
    <span className={`flex min-w-0 items-center gap-[7px] text-[13px] text-muted ${className}`}>
      <I aria-hidden className="size-[15px] shrink-0" strokeWidth={1.9} />
      <span className="min-w-0 truncate">
        Posted by <span className="font-medium text-ink">{by.name}</span>
      </span>
      {by.verified && <BadgeCheck aria-label="Verified" className="size-[15px] shrink-0 fill-brand-600 text-white" />}
    </span>
  );
}
