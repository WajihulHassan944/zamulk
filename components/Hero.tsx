import Image from "next/image";
import { BadgeCheck, ShieldCheck, Trash2, Zap } from "lucide-react";
import { SmartSearch } from "./SmartSearch";

export function Hero() {
  return (
    <>
      <section className="relative flex flex-col overflow-x-clip bg-[#f3f6fb] pb-[22px] lg:block lg:h-[640px] lg:pb-0">
        {/* full villa photo: roof to driveway visible, like the design */}
        <div className="relative order-2 mt-[18px] h-[230px] w-full overflow-hidden sm:h-[320px] lg:absolute lg:top-[-30px] lg:right-0 lg:bottom-0 lg:order-none lg:mt-0 lg:h-auto lg:w-[67%]">
          <Image
            src="/img/hero-villa.jpg"
            alt="Modern luxury villa at golden hour"
            fill
            priority
            sizes="(min-width: 1024px) 67vw, 100vw"
            className="hero-settle object-cover object-[60%_35%] lg:object-[60%_0%]"
          />
          {/* soft left wash so the photo melts into the page */}
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#f3f6fb_0%,rgba(243,246,251,0)_28%,rgba(243,246,251,0)_70%,#f3f6fb_100%)] lg:bg-[linear-gradient(90deg,#f3f6fb_0%,rgba(243,246,251,0.7)_10%,rgba(243,246,251,0)_30%)]" />
        </div>
        <div className="absolute inset-x-0 bottom-0 hidden h-[150px] lg:block bg-[linear-gradient(0deg,rgba(236,243,252,0.9),rgba(236,243,252,0))]" />
        <Image
          src="/img/mosque-lineart.png"
          alt=""
          width={640}
          height={578}
          className="hero-rise pointer-events-none absolute bottom-[6px] left-[-18px] hidden w-[340px] lg:block opacity-90 [animation-delay:700ms] [mask-image:linear-gradient(to_top,black_72%,transparent),linear-gradient(to_right,transparent,black_12%)] [mask-composite:intersect]"
        />

        <div className="relative order-1 px-[18px] pt-[26px] sm:px-[32px] lg:mx-auto lg:h-full lg:max-w-[1440px] lg:px-[48px] lg:pt-0 xl:px-[75px]">
          <h1 className="font-display text-[34px] leading-[1.06] sm:text-[44px] lg:pt-[92px] lg:text-[52px] lg:leading-[1.04] font-extrabold tracking-[-0.02em] text-ink">
            <span className="mask-line">
              <span>Find a home that’s</span>
            </span>
            <span className="mask-line pb-[26px]! mb-[-26px]!">
              <span style={{ animationDelay: "110ms" }}>
            <span className="relative inline-block">
              actually
              <svg
                viewBox="0 0 200 22"
                className="draw-brush pointer-events-none absolute -bottom-[0.21em] left-[-0.06em] w-[2.88em]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="brush" x1="0" x2="1" y1="0" y2="0">
                    <stop offset="0%" stopColor="#1b6fe2" />
                    <stop offset="100%" stopColor="#3d9bf8" />
                  </linearGradient>
                </defs>
                {/* tapered marker stroke: round and heavy on the left, fine point on the right */}
                <path
                  fill="url(#brush)"
                  d="M7 12.6C60 5.4 128 2.6 196.6 4.4c1.6.1 1.7 1.6.1 1.8C130 9.2 66 12.6 9.4 19.6c-4 .5-6.6-1.6-6.3-3.8.2-1.8 1.6-3 3.9-3.2Z"
                />
              </svg>
            </span>{" "}
            available.
              </span>
            </span>
          </h1>
          <p className="hero-rise mt-[16px] text-[15px] text-[#45556c] [animation-delay:380ms] lg:mt-[22px] lg:text-[16.5px]">
            Verified houses, plots and flats for sale and rent in Lahore, Islamabad, Rawalpindi and Karachi.
          </p>

        </div>

        <div className="hero-rise relative order-3 z-10 -mt-[56px] px-[12px] [animation-delay:520ms] sm:px-[32px] lg:absolute lg:inset-x-0 lg:top-[322px] lg:mt-0 lg:px-0">
          <div className="mx-auto max-w-[1440px] lg:px-[48px] xl:px-[75px] min-[1440px]:pr-0 min-[1440px]:pl-[167px]">
            <div className="min-[1440px]:w-[1140px]">
              <SmartSearch />
            </div>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <div className="border-y border-[#dbe8f8] bg-[#e9f2fd]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-4 px-[6px] py-[12px] lg:flex lg:h-[76px] lg:items-center lg:justify-center lg:p-0">
          {[
            { icon: ShieldCheck, label: "Verified properties" },
            { icon: BadgeCheck, label: "Broker verified" },
            { icon: Zap, label: "Fastest response" },
            { icon: Trash2, label: "Expired listings removed" },
          ].map(({ icon: Icon, label }, i) => (
            <div key={label} className="hero-rise flex flex-col items-center gap-[6px] text-center lg:flex-row lg:gap-0 lg:text-left" style={{ animationDelay: `${900 + i * 100}ms` }}>
              {i > 0 && <span className="mx-[44px] hidden h-[30px] w-px bg-[#b9cde6] lg:block" />}
              <Icon className="size-[24px] text-brand-600 lg:size-[32px]" strokeWidth={1.7} />
              <span className="text-[12px] leading-tight font-medium text-ink lg:ml-[16px] lg:text-[16px]">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
