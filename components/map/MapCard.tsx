import Image from "next/image";
import Link from "next/link";
import { VerifiedMark } from "../VerifiedMark";
import { kindOf } from "@/lib/kinds";
import { formatPKR, type Listing } from "@/lib/listings";

/** A listing beside the map: small photo, price, what and where. */
export function MapCard({ l, on, onHover, id, far }: { l: Listing; on?: boolean; /** name the city too */ far?: boolean; onHover?: (id: string | null) => void; id?: string }) {
  const specs = [kindOf(l.kind)!.label, l.beds > 0 && `${l.beds} bed`, l.baths > 0 && `${l.baths} bath`, l.area, l.balloted !== undefined && (l.balloted ? "Balloted" : "Not balloted")].filter(Boolean).join(" · ");
  return (
    <Link
      id={id}
      href={l.path}
      onMouseEnter={() => onHover?.(l.id)}
      onMouseLeave={() => onHover?.(null)}
      onFocus={() => onHover?.(l.id)}
      onBlur={() => onHover?.(null)}
      className={`flex gap-[13px] rounded-[14px] border p-[8px] transition-colors ${on ? "border-brand-600 bg-brand-50/60" : "border-line bg-white hover:border-brand-400"}`}
    >
      <span className="relative h-[104px] w-[116px] shrink-0 overflow-hidden rounded-[9px] bg-page">
        <Image src={l.img} alt="" fill sizes="116px" className="object-cover" />
        <VerifiedMark verified={l.verified} className="absolute top-[5px] left-[5px] !h-[21px] !px-[6px] !text-[10.5px] [&>svg]:size-[12px]" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col py-[2px]">
        <span className="font-display text-[17px] leading-[1.25] font-bold text-ink">
          {formatPKR(l.price)}
          {l.purpose === "rent" && <span className="font-sans text-[12.5px] font-medium text-muted"> / month</span>}
        </span>
        <span className="mt-[2px] truncate text-[13.5px] text-ink">{l.title}</span>
        <span className="truncate text-[12.5px] text-muted">
          {l.block}, {l.society}{far && `, ${l.city}`}
        </span>
        <span className="mt-auto truncate pt-[6px] text-[12.5px] text-[#3d4b60]">{specs}</span>
      </span>
    </Link>
  );
}
