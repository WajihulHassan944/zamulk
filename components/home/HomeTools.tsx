import Link from "next/link";
import { HomeHead, SEC } from "./Discover";
import { IconAssessment, IconCalculator, IconConverter, IconCost, IconMaps, IconPlot, IconRent, IconReports } from "./ToolIcons";
import { TONE } from "./tones";
import { CITIES, SOCIETIES, societyPath } from "@/lib/places";

const TOOLS = [
  { title: "Price check", sub: "What a property is worth", href: "/property-assessment", icon: IconAssessment, tone: TONE.sky },
  { title: "Area converter", sub: "Marla, kanal, sq ft, sq yd", href: "/calculate-area", icon: IconConverter, tone: TONE.mint },
  { title: "Home finance", sub: "Monthly payment on a loan", href: "/home-finance", icon: IconCalculator, tone: TONE.sand },
  { title: "Search on map", sub: "Homes street by street", href: "/search-on-maps", icon: IconMaps, tone: TONE.lilac },
  { title: "Measure a plot", sub: "Tap its corners on the map", href: "/calculate-area-on-maps", icon: IconPlot, tone: TONE.teal },
  { title: "Construction cost", sub: "What building will take", href: "/construction-cost", icon: IconCost, tone: TONE.sand },
  { title: "Rental yield", sub: "What a property earns", href: "/rental-yield", icon: IconRent, tone: TONE.sky },
  { title: "True cost of buying", sub: "Taxes and fees included", href: "/true-cost-of-buying", icon: IconReports, tone: TONE.mint },
];

export function HomeTools() {
  return (
    <section id="tools" className={`${SEC} sec-gap`}>
      <HomeHead title="Free tools" href="/site-map" cta="All tools" />
      <ul className="mt-[16px] grid grid-cols-2 gap-[10px] lg:mt-[20px] lg:grid-cols-4 lg:gap-[18px]">
        {TOOLS.map(({ title, sub, href, icon: Icon, tone }) => (
          <li key={title}>
            <Link href={href} className="tool-tile group flex h-full flex-col gap-[10px] rounded-[16px] p-[12px] ring-1 ring-line transition hover:ring-brand-400 sm:flex-row sm:items-center sm:gap-[14px]">
              <span className={`tool-ico grid size-[56px] shrink-0 place-items-center rounded-[14px] ${tone.bg}`}>
                <span className="block size-[32px]">
                  <Icon dark={tone.dark} light={tone.light} />
                </span>
              </span>
              <span className="min-w-0">
                <span className="block text-[14.5px] font-semibold text-ink group-hover:text-brand-600">{title}</span>
                <span className="block text-[12.5px] leading-snug text-muted">{sub}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Popular locations: plain links to every city and society page, for people and for search engines. */
export function SeoLinks() {
  return (
    <section className={`${SEC} sec-gap pb-[44px] lg:pb-[64px]`}>
      <HomeHead title="Popular locations" href="/all-cities" cta="All cities" />
      <div className="mt-[16px] grid grid-cols-2 gap-x-[20px] gap-y-[24px] lg:grid-cols-4">
        {CITIES.slice(0, 4).map((c) => (
          <div key={c.slug}>
            <Link href={`/${c.slug}`} className="text-[15px] font-semibold text-ink hover:text-brand-600">{c.name}</Link>
            <ul className="mt-[8px] space-y-[7px] text-[13.5px] text-muted">
              {([["house-for-sale", "Houses for sale"], ["plot-for-sale", "Plots for sale"], ["flat-for-sale", "Flats for sale"], ["house-for-rent", "Houses for rent"], ["flat-for-rent", "Flats for rent"]] as const).map(([h, l]) => (
                <li key={h}>
                  <Link href={`/${c.slug}/${h}`} className="hover:text-brand-600 hover:underline">{l}</Link>
                </li>
              ))}
              {SOCIETIES.filter((s) => s.city === c.slug).map((s) => (
                <li key={s.slug}>
                  <Link href={societyPath(s)} className="hover:text-brand-600 hover:underline">{s.name}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
