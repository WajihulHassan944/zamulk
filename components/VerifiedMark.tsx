import { BadgeCheck, ShieldAlert } from "lucide-react";

/** The one label for "we checked this" and "we haven't yet", used on every listing and agent. */
export function VerifiedMark({ verified, className = "" }: { verified: boolean; className?: string }) {
  return verified ? (
    <span className={`inline-flex h-[26px] items-center gap-[5px] rounded-[7px] bg-white/95 pr-[9px] pl-[6px] text-[12px] font-semibold whitespace-nowrap text-verified-dark ${className}`}>
      <BadgeCheck aria-hidden className="size-[16px] fill-verified text-white" strokeWidth={2.1} /> Verified
    </span>
  ) : (
    <span className={`inline-flex h-[26px] items-center gap-[5px] rounded-[7px] bg-[#FFF6EA] pr-[9px] pl-[7px] text-[12px] font-semibold whitespace-nowrap text-[#8A5300] ${className}`}>
      <ShieldAlert aria-hidden className="size-[15px]" strokeWidth={2} /> Not verified
    </span>
  );
}
