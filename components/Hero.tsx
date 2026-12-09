import Image from "next/image";
import { CalendarDays, ShieldCheck, Trash2 } from "lucide-react";
import { SearchPanel } from "./SearchPanel";

export function Hero() {
  return (
    <>
      <section className="relative h-[640px] overflow-hidden bg-[#f3f6fb]">
        {/* full villa photo: roof to driveway visible, like the design */}
        <div className="absolute top-[-30px] bottom-0 right-0 w-[67%] overflow-hidden">
          <Image
            src="/img/hero-villa.jpg"
            alt="Modern luxury villa at golden hour"
            fill
            priority
            sizes="67vw"
            className="hero-settle object-cover object-[60%_0%]"
          />
          {/* soft left wash so the photo melts into the page */}
          <div className="absolute inset-0 bg-[linear-gradient(90deg,#f3f6fb_0%,rgba(243,246,251,0.7)_10%,rgba(243,246,251,0)_30%)]" />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-[150px] bg-[linear-gradient(0deg,rgba(236,243,252,0.9),rgba(236,243,252,0))]" />
        <Image
          src="/img/mosque-lineart.png"
          alt=""
          width={640}
          height={578}
          className="hero-rise pointer-events-none absolute bottom-[6px] left-[-18px] w-[340px] opacity-90 [animation-delay:700ms] [mask-image:linear-gradient(to_top,black_72%,transparent),linear-gradient(to_right,transparent,black_12%)] [mask-composite:intersect]"
        />

        <div className="relative mx-auto h-full max-w-[1440px] px-[75px]">
          <h1 className="font-display pt-[92px] text-[52px] leading-[1.04] font-extrabold tracking-[-0.02em] text-ink">
            <span className="mask-line">
              <span>Find a home that’s</span>
            </span>
            <span className="mask-line pb-[26px]! mb-[-26px]!">
              <span style={{ animationDelay: "110ms" }}>
            <span className="relative inline-block">
              actually
              <svg
                viewBox="0 0 200 22"
                className="draw-brush pointer-events-none absolute -bottom-[11px] left-[-3px] w-[150px]"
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
          <p className="hero-rise [animation-delay:380ms] mt-[22px] text-[16.5px] text-[#45556c]">
            Fresh, verified listings. Real brokers. Fast responses.
          </p>

          <div className="hero-rise [animation-delay:520ms] absolute top-[322px] left-[167px] w-[1140px]">
            <SearchPanel />
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <div className="border-y border-[#dbe8f8] bg-[#e9f2fd]">
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-center">
          {[
            { icon: ShieldCheck, label: "Broker verified" },
            { icon: CalendarDays, label: "Reconfirmed every 30 days" },
            { icon: Trash2, label: "Expired listings removed" },
          ].map(({ icon: Icon, label }, i) => (
            <div key={label} className="hero-rise flex items-center" style={{ animationDelay: `${900 + i * 100}ms` }}>
              {i > 0 && <span className="mx-[58px] h-[30px] w-px bg-[#b9cde6]" />}
              <Icon className="size-[32px] text-brand-600" strokeWidth={1.7} />
              <span className="ml-[16px] text-[16px] font-medium text-ink">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
