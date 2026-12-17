import Image from "next/image";
import Link from "next/link";
import { CitySlider } from "./home/CitySlider";
import { HomeHead, SEC } from "./home/Discover";
import { TONE } from "./home/tones";
import { delay } from "./motion-utils";

const types = [
  { img: "house", label: "Houses", count: "2,340 listings", href: "/properties/buy/residential/house", tone: TONE.sky },
  { img: "plot", label: "Plots", count: "3,920 listings", href: "/properties/buy/residential/plot", tone: TONE.mint },
  { img: "flats", label: "Flats", count: "1,180 listings", href: "/properties/buy/residential/flat", tone: TONE.rose },
  { img: "shop", label: "Commercial", count: "840 listings", href: "/properties/buy/commercial", tone: TONE.sand },
  { img: "farmhouse", label: "Farmhouses", count: "260 listings", href: "/properties/buy/agricultural/farmhouse", tone: TONE.lilac },
  { img: "file", label: "Plot Files", count: "1,420 listings", href: "/properties/buy/residential/plot", tone: TONE.teal },
];

/** Browse by property type, then by city, in one section. */
export function TypesAndCities() {
  return (
    <section className={`${SEC} sec-gap`}>
      <HomeHead eyebrow="Browse by type or city" title="Find the right property for you" href="/all-cities" cta="All cities" />
      <div className="mt-[18px] grid grid-cols-2 gap-[10px] sm:grid-cols-3 lg:mt-[22px] lg:gap-[14px] xl:grid-cols-6">
        {types.map(({ img, label, count, href, tone }, i) => (
          <Link
            key={label}
            href={href}
            data-reveal="soft"
            style={delay(i * 50)}
            className={`type-tile group flex h-[84px] items-center gap-[7px] rounded-[16px] pr-[4px] pl-[7px] sm:gap-[12px] sm:pl-[14px] lg:h-[100px] xl:gap-[10px] xl:pl-[10px] ${tone.bg}`}
          >
            <span className="relative block h-[60px] w-[54px] shrink-0 sm:h-[64px] sm:w-[66px] lg:h-[82px] lg:w-[86px]">
              <Image src={`/img/mini/type-${img}.webp`} alt="" fill sizes="180px" className="type-mini object-contain" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[13.5px] leading-tight sm:text-[14px] font-semibold text-ink lg:text-[15px]">{label}</span>
              <span className="mt-[3px] block truncate text-[11.5px] text-muted sm:text-[12px] lg:text-[12.5px]">{count}</span>
            </span>
          </Link>
        ))}
      </div>
      <CitySlider />
    </section>
  );
}
