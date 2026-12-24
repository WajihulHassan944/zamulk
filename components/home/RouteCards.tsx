import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HomeHead, SEC } from "./Discover";
import { delay } from "../motion-utils";
import { BUY, RENT } from "@/lib/routes";

const ROUTES = [
  { title: "Buy", sub: "Find a home or plot that fits your budget.", href: BUY, img: "/img/px/house-1.webp", alt: "A modern house with a paved driveway" },
  { title: "Sell", sub: "List your property for free.", href: "/add-property", img: "/img/px/sell.webp", alt: "House keys being handed over" },
  { title: "Rent", sub: "Houses, flats and portions ready to move in.", href: RENT, img: "/img/px/room-1.webp", alt: "A bright living room" },
  { title: "Wanted", sub: "Tell us what you need. Agents call you.", href: "/wanted#post", img: "/img/px/wanted.webp", alt: "An agent on the phone in an office" },
];

export function RouteCards() {
  return (
    <section className={`${SEC} sec-gap`}>
      <HomeHead title="What would you like to do?" />
      <div className="mt-[16px] grid grid-cols-2 gap-[10px] lg:mt-[20px] lg:grid-cols-4 lg:gap-[18px]">
        {ROUTES.map((r, i) => (
          <Link key={r.title} href={r.href} data-reveal="soft" style={delay(i * 60)} className="img-zoom group flex flex-col overflow-hidden rounded-[16px] bg-white ring-1 ring-line transition hover:ring-brand-400">
            <span className="relative block aspect-[16/10] overflow-hidden">
              <Image src={r.img} alt={r.alt} fill sizes="(min-width: 1024px) 330px, 50vw" className="object-cover" />
            </span>
            <span className="flex flex-1 items-start justify-between gap-[10px] p-[12px] lg:p-[16px]">
              <span>
                <span className="block text-[16px] font-semibold text-ink group-hover:text-brand-600 lg:text-[17px]">{r.title}</span>
                <span className="mt-[3px] block text-[12.5px] leading-snug text-muted lg:text-[13.5px]">{r.sub}</span>
              </span>
              <ArrowRight className="mt-[3px] hidden size-[18px] shrink-0 text-brand-600 transition-transform group-hover:translate-x-[3px] sm:block" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
