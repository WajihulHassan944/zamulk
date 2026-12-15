import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, BadgeCheck, Camera, ChevronRight, ClipboardCheck, Gauge, Home, KeyRound, LayoutDashboard, PlusCircle, Send } from "lucide-react";
import { delay } from "../motion-utils";
import { CITIES } from "@/lib/places";
import { BUY, RENT } from "@/lib/routes";

/** Homepage section title: eyebrow, one title size, optional link. */
export function HomeHead({ eyebrow, title, sub, href, cta = "View all", id }: { eyebrow?: string; title: ReactNode; sub?: string; href?: string; cta?: string; id?: string }) {
  return (
    <div id={id} data-reveal className="flex scroll-mt-[100px] items-end justify-between gap-[12px]">
      <div className="min-w-0">
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h2 className="font-display mt-[6px] text-[22px] leading-[1.12] font-extrabold text-ink lg:mt-[8px] lg:text-[28px]">{title}</h2>
        {sub && <p className="mt-[6px] max-w-[620px] text-[13.5px] leading-relaxed text-muted lg:text-[14px]">{sub}</p>}
      </div>
      {href && (
        <Link href={href} className="flex shrink-0 items-center gap-[6px] text-[13px] font-semibold whitespace-nowrap text-brand-600 hover:underline lg:text-[14px]">
          {cta} <ArrowRight className="size-[17px]" strokeWidth={2.4} />
        </Link>
      )}
    </div>
  );
}

export const SEC = "mx-auto max-w-[1440px] px-[16px] sm:px-[24px] lg:px-[30px]";

/** The four services people come to Zamulk for, straight under the search. */
export function ServiceTiles() {
  const items = [
    { icon: Gauge, title: "Free price assessment", sub: "Know what your property is worth in 2 minutes.", href: "/property-assessment", tone: "bg-[#eaf3fe] text-brand-600" },
    { icon: ClipboardCheck, title: "Overseas inspections", sub: "We visit and send a dated photo report.", href: "/overseas", tone: "bg-[#e9f8ef] text-verified-dark" },
    { icon: Camera, title: "Vision360 media", sub: "360° tours, drone shoots and floor plans.", href: "/vision360", tone: "bg-[#fff4e5] text-[#b45309]" },
    { icon: LayoutDashboard, title: "Broker Desk CRM", sub: "Run your agency from your phone.", href: "/broker-desk", tone: "bg-[#efeafe] text-[#6d28d9]" },
  ];
  return (
    <section className={`${SEC} pt-[26px] lg:pt-[34px]`} aria-label="Zamulk services">
      <div className="grid grid-cols-2 gap-[10px] lg:grid-cols-4 lg:gap-[18px]">
        {items.map(({ icon: Icon, title, sub, href, tone }, i) => (
          <Link key={title} href={href} data-reveal="soft" style={delay(i * 60)} className="card hover-lift group flex flex-col gap-[10px] p-[14px] lg:flex-row lg:items-center lg:gap-[14px] lg:p-[18px]">
            <span className={`grid size-[44px] shrink-0 place-items-center rounded-[13px] lg:size-[50px] ${tone}`}>
              <Icon className="size-[22px]" strokeWidth={1.8} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[14.5px] leading-tight font-bold text-ink lg:text-[15.5px]">{title}</span>
              <span className="mt-[3px] block text-[12.5px] leading-snug text-muted lg:text-[13px]">{sub}</span>
            </span>
            <ChevronRight className="hidden size-[18px] shrink-0 text-ink/50 transition-transform group-hover:translate-x-[3px] lg:block" />
          </Link>
        ))}
      </div>
    </section>
  );
}

/** Buy · Sell · Rent · Wanted: the four journeys, each to its own page. */
export function RouteCards() {
  const items = [
    { icon: Home, k: "Buy", title: "Buy a property", sub: "Fresh, verified homes and plots, re-confirmed by agencies.", href: BUY, cta: "Browse for sale", img: "/img/listing-1.jpg" },
    { icon: PlusCircle, k: "Sell", title: "Sell or list free", sub: "Post in minutes. Reach serious buyers on WhatsApp.", href: "/add-property", cta: "Add your property", img: "/img/inspection-house.jpg" },
    { icon: KeyRound, k: "Rent", title: "Rent a home", sub: "Portions, flats and houses with real availability.", href: RENT, cta: "Browse rentals", img: "/img/interior-1.jpg" },
    { icon: Send, k: "Wanted", title: "Post what you want", sub: "Tell us your budget. Verified agents come to you.", href: "/wanted", cta: "Post a Wanted", img: "/img/listing-3.jpg" },
  ];
  return (
    <section className={`${SEC} pt-[40px] lg:pt-[54px]`}>
      <HomeHead eyebrow="Start here" title="What would you like to do?" />
      <div className="mt-[16px] grid grid-cols-2 gap-[10px] lg:mt-[22px] lg:grid-cols-4 lg:gap-[18px]">
        {items.map(({ icon: Icon, k, title, sub, href, cta, img }, i) => (
          <Link key={k} href={href} data-reveal style={delay(i * 70)} className="card hover-lift img-zoom group flex flex-col overflow-hidden">
            <span className="relative block h-[96px] overflow-hidden lg:h-[132px]">
              <Image src={img} alt="" fill sizes="(min-width:1024px) 340px, 50vw" className="object-cover" />
              <span className="absolute inset-0 bg-[linear-gradient(180deg,transparent_40%,rgba(11,31,68,0.55))]" />
              <span className="absolute bottom-[10px] left-[12px] flex items-center gap-[6px] rounded-full bg-white/95 px-[10px] py-[4px] text-[12px] font-bold text-ink">
                <Icon className="size-[13px] text-brand-600" strokeWidth={2.4} /> {k}
              </span>
            </span>
            <span className="flex flex-1 flex-col p-[12px] lg:p-[16px]">
              <span className="text-[15px] font-bold text-ink lg:text-[16.5px]">{title}</span>
              <span className="mt-[4px] text-[12.5px] leading-snug text-muted lg:text-[13.5px]">{sub}</span>
              <span className="mt-auto flex items-center gap-[6px] pt-[10px] text-[13px] font-semibold text-brand-600">
                {cta} <ArrowRight className="size-[15px] transition-transform group-hover:translate-x-[3px]" />
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

/** Major cities with a landmark photo and live counts (two rows, swipe on phones). */
export function MajorCities() {
  const cities = CITIES.slice(0, 8);
  return (
    <section className={`${SEC} pt-[40px] lg:pt-[54px]`}>
      <HomeHead eyebrow="Top cities" title="Explore real estate in Pakistan’s top cities" href="/all-cities" cta="All cities" />
      <div className="swipe-row -mx-[16px] mt-[16px] grid auto-cols-[78%] grid-flow-col grid-rows-2 gap-[10px] overflow-x-auto px-[16px] pb-[8px] sm:-mx-[24px] sm:auto-cols-[44%] sm:px-[24px] lg:mx-0 lg:mt-[22px] lg:grid-flow-row lg:grid-cols-4 lg:gap-x-[24px] lg:gap-y-[16px] lg:overflow-visible lg:p-0">
        {cities.map((c, i) => (
          <Link key={c.slug} href={`/${c.slug}`} data-reveal="soft" style={delay(i * 40)} className="group flex items-center gap-[14px] rounded-[14px] p-[4px] transition hover:bg-white hover:shadow-soft">
            <span className="img-zoom relative size-[74px] shrink-0 overflow-hidden rounded-[12px] lg:size-[92px]">
              <Image src={c.img} alt={`${c.name} property`} fill sizes="92px" className="object-cover" />
            </span>
            <span className="min-w-0">
              <span className="block text-[15.5px] font-bold text-ink group-hover:text-brand-600 lg:text-[17px]">{c.name}</span>
              <span className="mt-[3px] block text-[13px] text-muted lg:text-[14px]">{c.listings.toLocaleString("en-US")}+ properties</span>
              <span className="mt-[2px] flex items-center gap-[4px] text-[12px] font-semibold text-verified-dark">
                <BadgeCheck className="size-[13px]" /> +{c.trend}% this year
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
