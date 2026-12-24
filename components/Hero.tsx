import Image from "next/image";
import { BadgeCheck, CalendarCheck2, MessageCircle, ShieldCheck } from "lucide-react";
import { SmartSearch } from "./SmartSearch";

const PROMISES = [
  [ShieldCheck, "Verified properties"],
  [BadgeCheck, "Verified brokers"],
  [MessageCircle, "Fast replies"],
  [CalendarCheck2, "No expired listings"],
] as const;

export function Hero() {
  return (
    <section className="relative overflow-x-clip bg-white">
      <div className="mx-auto max-w-[1440px] px-[16px] sm:px-[24px] lg:px-[30px] xl:px-[44px]">
        <div className="relative lg:h-[352px]">
          <div className="relative z-[1] pt-[26px] lg:max-w-[600px] lg:pt-[62px]">
            <h1 className="font-display text-[34px] leading-[1.08] font-extrabold tracking-[-0.02em] text-ink sm:text-[44px] lg:text-[52px]">
              <span className="mask-line">
                <span>Find a home that’s</span>
              </span>
              <span className="mask-line">
                <span style={{ animationDelay: "110ms" }}>
                  <span className="text-brand-600">actually</span> available.
                </span>
              </span>
            </h1>
            <p className="hero-rise mt-[12px] max-w-[460px] text-[15px] leading-relaxed text-muted [animation-delay:300ms] lg:mt-[16px] lg:text-[16.5px]">Houses, plots and flats across Pakistan, checked with the owner every week.</p>
          </div>
          {/* The street: drawn in ink and watercolour, white behind so it melts into the page */}
          <div className="relative -mx-[16px] mt-[4px] aspect-[1306/760] overflow-hidden sm:mx-auto sm:max-w-[560px] lg:absolute lg:top-0 lg:right-0 lg:mt-0 lg:h-[400px] lg:w-[640px] lg:max-w-none">
            <Image src="/img/hero-sketch.webp" alt="A family walking up to their home on an Islamabad street, with Faisal Mosque and the Margalla Hills behind" fill priority sizes="(min-width: 1024px) 640px, 100vw" className="hero-settle object-cover object-top [mask-image:linear-gradient(90deg,#000_90%,transparent)]" />
          </div>
        </div>

        <div className="hero-rise relative z-10 -mt-[26px] [animation-delay:380ms] sm:-mt-[40px] lg:mt-0">
          <SmartSearch />
        </div>

        <ul className="grid grid-cols-2 gap-x-[10px] gap-y-[10px] py-[20px] sm:flex sm:justify-center sm:gap-x-[40px] lg:py-[24px]">
          {PROMISES.map(([I, t]) => (
            <li key={t} className="flex items-center gap-[8px] text-[13px] text-ink/80 lg:text-[14px]">
              <I className="size-[18px] shrink-0 text-brand-600" strokeWidth={1.8} /> {t}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
