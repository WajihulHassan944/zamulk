import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { delay } from "../motion-utils";
import { pkrShort, type Society, societyPath } from "@/lib/places";

const STATUS_TONE: Record<Society["status"], string> = {
  "NOC approved": "bg-[#e7f7ee] text-verified-dark",
  Cantonment: "bg-brand-50 text-brand-700",
  "Under process": "bg-[#fff4e5] text-[#b45309]",
};

export function SocietyCard({ s, i = 0, wide }: { s: Society; i?: number; wide?: boolean }) {
  if (wide)
    return (
      <Link href={societyPath(s)} className="card hover-lift group flex flex-col overflow-hidden" data-reveal style={delay(i * 60)}>
        <span className="relative block aspect-[2.6/1] overflow-hidden">
          <Image src={s.img} alt={s.name} fill sizes="(min-width:1280px) 460px, (min-width:640px) 45vw, 92vw" className="object-cover transition duration-700 group-hover:scale-[1.04]" />
          <span className={`absolute top-[10px] left-[10px] flex items-center gap-[5px] rounded-[8px] px-[9px] py-[4px] text-[11.5px] font-bold shadow-sm ${STATUS_TONE[s.status]}`}>
            <ShieldCheck className="size-[13px]" /> {s.status}
          </span>
        </span>
        <span className="flex items-end justify-between gap-[12px] p-[14px]">
          <span className="min-w-0">
            <span className="block truncate text-[16px] font-bold text-ink group-hover:text-brand-700">{s.name}</span>
            <span className="mt-[7px] flex flex-wrap gap-[5px]">
              {s.sizes.slice(0, 3).map((z) => (
                <span key={z} className="rounded-[6px] bg-page px-[7px] py-[2px] text-[11.5px] font-semibold text-ink/80">
                  {z}
                </span>
              ))}
            </span>
          </span>
          <span className="shrink-0 text-right">
            <span className="block text-[12px] text-muted">From</span>
            <span className="block text-[15.5px] font-extrabold text-ink">PKR {pkrShort(s.priceFrom)}</span>
          </span>
        </span>
      </Link>
    );
  return (
    <Link href={societyPath(s)} className="card hover-lift group flex flex-col overflow-hidden" data-reveal style={delay(i * 60)}>
      <span className="relative block aspect-[16/9] overflow-hidden">
        <Image src={s.img} alt={s.name} fill sizes="(min-width:1280px) 420px, (min-width:640px) 45vw, 92vw" className="object-cover transition duration-700 group-hover:scale-[1.04]" />
        <span className={`absolute top-[10px] left-[10px] flex items-center gap-[5px] rounded-full px-[9px] py-[4px] text-[11.5px] font-bold ${STATUS_TONE[s.status]}`}>
          <ShieldCheck className="size-[13px]" /> {s.status}
        </span>
      </span>
      <span className="flex flex-1 flex-col p-[15px]">
        <span className="flex items-center justify-between gap-[10px]">
          <span className="truncate text-[16px] font-bold text-ink group-hover:text-brand-600">{s.name}</span>
          <ArrowRight className="size-[16px] shrink-0 text-brand-600 transition group-hover:translate-x-[3px]" />
        </span>
        <span className="truncate text-[12.5px] text-muted">{s.developer}</span>
        <span className="mt-[10px] flex flex-wrap gap-[6px]">
          {s.sizes.slice(0, 4).map((z) => (
            <span key={z} className="rounded-full bg-page px-[9px] py-[3px] text-[11.5px] font-semibold text-ink">
              {z}
            </span>
          ))}
        </span>
        <span className="mt-auto flex items-end justify-between pt-[12px] text-[12.5px]">
          <span className="text-muted">
            From <b className="text-[15px] text-brand-700">PKR {pkrShort(s.priceFrom)}</b>
          </span>
          <span className="font-semibold text-ink">{s.phases.length} phases/blocks</span>
        </span>
      </span>
    </Link>
  );
}
