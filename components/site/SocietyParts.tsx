import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { delay } from "../motion-utils";
import { pkrShort, type Society, societyPath } from "@/lib/places";

export function SizePrices({ rows }: { rows: { label: string; lo: number; hi: number }[] }) {
  const max = Math.max(...rows.map((r) => r.hi)) * 1.04;
  return (
    <div className="card p-[18px] sm:p-[20px]" data-reveal>
      <h3 className="text-[16.5px] font-bold text-ink">Plot size vs price</h3>
      <div className="mt-[16px] space-y-[16px]">
        {rows.map((r, i) => (
          <div key={r.label} className="grid grid-cols-[70px_minmax(0,1fr)_auto] items-center gap-[12px] text-[13.5px]">
            <span className="font-semibold text-ink">{r.label}</span>
            <div className="h-[10px] overflow-hidden rounded-full bg-brand-50">
              <div className="bar-grow h-full rounded-full bg-[linear-gradient(90deg,#43b3f3,#1875e5)]" style={{ marginLeft: `${(r.lo / max) * 60}%`, width: `${((r.hi - r.lo) / max) * 100 + 18}%`, animationDelay: `${i * 110}ms` }} />
            </div>
            <span className="font-bold text-ink tabular-nums">
              PKR {pkrShort(r.lo)} – {pkrShort(r.hi)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SocietyRowCard({ s, i = 0 }: { s: Society; i?: number }) {
  return (
    <Link href={societyPath(s)} className="card hover-lift group flex overflow-hidden" data-reveal style={delay(i * 60)}>
      <span className="relative w-[40%] shrink-0 overflow-hidden">
        <Image src={s.img} alt={s.name} fill sizes="200px" className="object-cover transition duration-700 group-hover:scale-[1.05]" />
      </span>
      <span className="flex min-w-0 flex-1 items-center gap-[10px] p-[14px]">
        <span className="min-w-0 flex-1">
          <span className="flex w-fit items-center gap-[4px] rounded-[7px] bg-[#e7f7ee] px-[7px] py-[2px] text-[11px] font-bold text-verified-dark">
            <ShieldCheck className="size-[12px]" /> {s.status}
          </span>
          <span className="mt-[6px] block truncate text-[15.5px] font-bold text-ink group-hover:text-brand-700">{s.name}</span>
          <span className="block text-[13px] text-muted">
            From <b className="text-ink">PKR {pkrShort(s.priceFrom)}</b>
          </span>
        </span>
        <span className="grid size-[34px] shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white">
          <ArrowRight className="size-[16px]" />
        </span>
      </span>
    </Link>
  );
}
