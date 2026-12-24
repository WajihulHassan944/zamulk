import Image from "next/image";
import Link from "next/link";
import { HomeHead, SEC } from "./Discover";
import { TONE } from "./tones";
import { delay } from "../motion-utils";
import { CITIES } from "@/lib/places";
import { searchHref } from "@/lib/search";

const TYPES = [
  { img: "house", label: "Houses", type: "house", tone: TONE.sky },
  { img: "plot", label: "Plots", type: "plot", tone: TONE.mint },
  { img: "flats", label: "Flats", type: "flat", tone: TONE.rose },
  { img: "shop", label: "Shops", type: "shop", tone: TONE.sand },
  { img: "farmhouse", label: "Farmhouses", type: "farmhouse", tone: TONE.lilac },
];

/** Browse by type, then by city. */
export function Browse() {
  return (
    <section className={`${SEC} sec-gap`}>
      <HomeHead title="Browse by type and city" href="/all-cities" cta="All cities" />
      <div className="mt-[16px] grid grid-cols-2 gap-[10px] sm:grid-cols-3 lg:mt-[20px] lg:grid-cols-5 lg:gap-[14px]">
        {TYPES.map(({ img, label, type, tone }) => (
          <Link key={type} href={searchHref("buy", { type })} className={`type-tile group max-sm:last:col-span-2 flex h-[76px] items-center gap-[12px] rounded-[14px] px-[14px] lg:h-[88px] ${tone.bg}`}>
            <span className="relative block h-[58px] w-[62px] shrink-0 lg:h-[70px] lg:w-[76px]">
              <Image src={`/img/mini/type-${img}.webp`} alt="" fill sizes="160px" className="type-mini object-contain" />
            </span>
            <span className="truncate text-[14px] font-semibold text-ink lg:text-[15.5px]">{label}</span>
          </Link>
        ))}
      </div>
      <div className="mt-[10px] grid grid-cols-3 gap-[8px] sm:gap-[10px] lg:mt-[14px] lg:grid-cols-6 lg:gap-[14px]">
        {CITIES.filter((c) => c.img.startsWith("/img/px/")).slice(0, 6).map((c, i) => (
          <Link key={c.slug} href={`/${c.slug}`} data-reveal="soft" style={delay(i * 50)} className="img-zoom group relative block aspect-[4/3] overflow-hidden rounded-[14px] bg-page lg:aspect-square">
            <Image src={c.img} alt={c.name} fill sizes="(min-width: 1024px) 220px, 50vw" className="object-cover" />
            <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgb(14_23_38/0)_50%,rgb(14_23_38/0.75)_100%)]" />
            <span className="absolute bottom-[8px] left-[10px] text-[13px] sm:bottom-[12px] sm:left-[14px] sm:text-[16px] font-semibold text-white">{c.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
