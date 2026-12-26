import { CalendarCheck, ShieldCheck, Users, Zap } from "lucide-react";
import { getImageProps } from "next/image";
import { SmartSearch } from "./SmartSearch";

const PROMISES = [
  { label: "Verified properties", icon: ShieldCheck },
  { label: "Verified brokers", icon: Users },
  { label: "Fast replies", icon: Zap },
  { label: "No expired listings", icon: CalendarCheck },
];

const ALT = "Pen sketch of an Islamabad street: a family home with Faisal Mosque and the Margalla Hills behind it";
/** Phones get their own drawing, composed for a narrow screen; wider screens show the whole street. */
const { srcSet: WIDE } = getImageProps({ src: "/img/islamabad-street.webp", alt: ALT, width: 3344, height: 800, quality: 90, sizes: "(min-width: 2000px) 2000px, 100vw" }).props;
const PHONE = getImageProps({ src: "/img/islamabad-street-phone.webp", alt: ALT, width: 1536, height: 736, quality: 90, sizes: "100vw", loading: "eager", fetchPriority: "high" }).props;

export function Hero() {
  return (
    <section className="relative overflow-x-clip bg-white">
      <div className="relative z-20 mx-auto max-w-[860px] px-[16px] pt-[30px] text-center sm:px-[24px] lg:pt-[60px]">
        <h1 className="font-display text-[37px] leading-[1.08] font-extrabold tracking-[-0.02em] text-navy-900 sm:text-[44px] lg:text-[54px]">
          <span className="mask-line">
            <span>
              Find <span className="text-brand-600">your place</span> <br className="sm:hidden" />
              in Pakistan.
            </span>
          </span>
        </h1>
        <p className="hero-rise mt-[10px] text-[15px] text-muted [animation-delay:160ms] sm:text-[17px] lg:mt-[12px] lg:text-[19px]">Real homes. Verified listings. No wasted time.</p>
        <div className="hero-rise mt-[18px] [animation-delay:260ms] sm:mt-[22px] lg:mt-[26px]">
          <SmartSearch />
        </div>
      </div>

      <div className="pointer-events-none relative mx-auto mt-[14px] aspect-[1536/736] w-full max-w-[2000px] overflow-hidden sm:mt-[-20px] sm:aspect-[1672/400] lg:mt-[clamp(-230px,calc(170px-20vw),-40px)] min-[2000px]:[mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]">
        <picture>
          <source media="(min-width: 640px)" srcSet={WIDE} sizes="(min-width: 2000px) 2000px, 100vw" />
          {/* A plain img because next/image can’t swap drawings; the optimised sizes come from getImageProps above */}
          <img {...PHONE} alt={ALT} className="hero-settle absolute inset-0 size-full object-cover object-left" />
        </picture>
      </div>

      <ul className="relative z-10 mx-auto grid max-w-[860px] grid-cols-2 gap-y-[14px] gap-x-[12px] px-[20px] pt-[18px] pb-[30px] text-[13.5px] text-navy-900/85 sm:flex sm:gap-x-0 sm:px-[16px] sm:pt-[8px] sm:pb-[24px] sm:text-center sm:text-[13px] sm:justify-center sm:divide-x sm:divide-brand-200 lg:pt-[4px] xl:-mt-[22px] xl:pt-0 lg:text-[14px]">
        {PROMISES.map(({ label, icon: I }) => (
          <li key={label} className="flex items-center gap-[9px] leading-[1.2] sm:px-[18px] lg:px-[26px]">
            <I aria-hidden className="size-[19px] shrink-0 text-brand-600 sm:hidden" strokeWidth={1.6} />
            {label}
          </li>
        ))}
      </ul>
    </section>
  );
}
