import Image from "next/image";
import { CalendarDays, ShieldCheck, Trash2 } from "lucide-react";
import { SearchPanel } from "./SearchPanel";

export function Hero() {
  return (
    <>
      <section className="relative h-[620px] overflow-hidden bg-[#f3f6fb]">
        <div className="absolute inset-y-0 right-0 w-[74%] overflow-hidden">
          <Image
            src="/img/hero.jpg"
            alt="Modern luxury villa at dusk"
            fill
            priority
            sizes="70vw"
            className="hero-settle object-cover object-[62%_70%]"
          />
          {/* soft left wash so the image melts into the page */}
          <div className="absolute inset-0 bg-[linear-gradient(90deg,#f3f6fb_0%,rgba(243,246,251,0.85)_14%,rgba(243,246,251,0.35)_30%,rgba(243,246,251,0)_44%)]" />
          <div className="absolute inset-x-0 top-0 h-[120px] bg-[linear-gradient(180deg,rgba(243,246,251,0.6),rgba(243,246,251,0))]" />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-[180px] bg-[linear-gradient(0deg,rgba(236,243,252,0.85),rgba(236,243,252,0))]" />
        <Image
          src="/img/mosque-lineart.png"
          alt=""
          width={640}
          height={578}
          className="hero-rise pointer-events-none absolute bottom-[6px] left-[-18px] w-[340px] opacity-90 [animation-delay:700ms] [mask-image:linear-gradient(to_top,black_72%,transparent),linear-gradient(to_right,transparent,black_12%)] [mask-composite:intersect]"
        />

        <div className="relative mx-auto h-full max-w-[1440px] px-[75px]">
          <h1 className="font-display pt-[92px] text-[56px] leading-[1.03] font-extrabold tracking-[-0.045em] text-ink">
            <span className="mask-line">
              <span>Find a home that’s</span>
            </span>
            <span className="mask-line pb-[26px]! mb-[-26px]!">
              <span style={{ animationDelay: "110ms" }}>
            <span className="relative inline-block">
              actually
              <svg
                viewBox="0 0 220 18"
                className="absolute -bottom-[13px] left-[5px] w-[176px] text-brand-600"
                aria-hidden="true"
              >
                <path className="draw-path" pathLength={1} d="M3 13C52 4 128 2 216 6" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
              </svg>
            </span>{" "}
            available.
              </span>
            </span>
          </h1>
          <p className="hero-rise [animation-delay:380ms] mt-[22px] text-[18.5px] text-[#45556c]">
            Fresh, verified listings. Real brokers. Fast responses.
          </p>

          <div className="hero-rise [animation-delay:520ms] absolute top-[298px] left-[167px] w-[1140px]">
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
              <span className="ml-[16px] text-[17.5px] font-medium text-ink">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
