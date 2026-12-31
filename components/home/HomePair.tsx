import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import { SEC } from "./Discover";

const PAIR = [
  {
    id: "overseas",
    title: "Living abroad?",
    sub: "We check your property in Pakistan for you.",
    points: ["Our team visits the property", "Dated photos and video", "A short written report"],
    href: "/overseas",
    cta: "Book an inspection",
    img: "/img/px/abroad.webp",
    alt: "A man walking through an airport with his suitcase",
    pos: "object-[50%_50%]",
  },
  {
    id: "broker-desk",
    title: "Are you an agent?",
    sub: "Run your agency from one simple screen.",
    points: ["Leads from WhatsApp and Zamulk", "Listings, visits and deals", "Commission worked out for you"],
    href: "/broker-desk",
    cta: "See Broker Desk",
    img: "/img/broker-desk-dashboard.webp",
    alt: "The Broker Desk dashboard with leads, deals and commission",
    pos: "object-[0%_0%]",
  },
];

/** Overseas help and Broker Desk, side by side. */
export function HomePair() {
  return (
    <section className={`${SEC} sec-gap grid gap-[14px] lg:grid-cols-2 lg:gap-[18px]`}>
      {PAIR.map((p) => (
        <div key={p.id} id={p.id} data-reveal="soft" className="flex scroll-mt-[100px] flex-col overflow-hidden rounded-[18px] bg-[#F1F7FF] sm:flex-row">
          <div className="flex flex-1 flex-col p-[20px] lg:p-[28px]">
            <h2 className="font-display text-[22px] leading-tight font-bold text-ink lg:text-[26px]">{p.title}</h2>
            <p className="mt-[6px] text-[14px] text-muted">{p.sub}</p>
            <ul className="mt-[16px] space-y-[9px] text-[14px] text-ink">
              {p.points.map((t) => (
                <li key={t} className="flex items-center gap-[8px]">
                  <Check className="size-[16px] shrink-0 text-brand-600" strokeWidth={2.6} /> {t}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-[20px]">
              <Link href={p.href} className="btn-primary inline-flex h-[44px] items-center rounded-[11px] px-[20px] text-[14px] font-semibold">{p.cta}</Link>
            </div>
          </div>
          <div className="relative min-h-[210px] sm:w-[46%] lg:min-h-[320px]">
            <Image src={p.img} alt={p.alt} fill sizes="(min-width: 1024px) 320px, 100vw" className={`object-cover ${p.pos}`} />
          </div>
        </div>
      ))}
    </section>
  );
}
