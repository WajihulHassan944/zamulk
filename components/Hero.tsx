import Image from "next/image";
import { CalendarDays, ShieldCheck, Trash2 } from "lucide-react";
import { MosqueLineArt } from "./icons";
import { SearchPanel } from "./SearchPanel";

export function Hero() {
  return (
    <>
      <section className="relative h-[690px] overflow-hidden bg-[#f3f6fb]">
        <div className="absolute inset-y-0 right-0 w-[74%]">
          <Image
            src="/img/hero.jpg"
            alt="Modern luxury villa at dusk"
            fill
            priority
            sizes="70vw"
            className="object-cover object-[62%_70%]"
          />
          {/* soft left wash so the image melts into the page */}
          <div className="absolute inset-0 bg-[linear-gradient(90deg,#f3f6fb_0%,rgba(243,246,251,0.85)_14%,rgba(243,246,251,0.35)_30%,rgba(243,246,251,0)_44%)]" />
          <div className="absolute inset-x-0 top-0 h-[120px] bg-[linear-gradient(180deg,rgba(243,246,251,0.6),rgba(243,246,251,0))]" />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-[180px] bg-[linear-gradient(0deg,rgba(236,243,252,0.85),rgba(236,243,252,0))]" />

        <MosqueLineArt className="absolute bottom-[10px] left-[-6px] w-[190px] text-[#9db7da] opacity-80" />

        <div className="relative mx-auto h-full max-w-[1440px] px-[75px]">
          <h1 className="hero-rise font-display pt-[104px] text-[70px] leading-[1.03] font-extrabold tracking-[-0.045em] text-ink">
            Find a home that’s
            <br />
            <span className="relative inline-block">
              actually
              <svg
                viewBox="0 0 220 18"
                className="absolute -bottom-[16px] left-[6px] w-[218px] text-brand-600"
                aria-hidden="true"
              >
                <path d="M3 13C52 4 128 2 216 6" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
              </svg>
            </span>{" "}
            available.
          </h1>
          <p className="hero-rise [animation-delay:120ms] mt-[26px] text-[21px] text-[#45556c]">
            Fresh, verified listings. Real brokers. Fast responses.
          </p>

          <div className="hero-rise [animation-delay:220ms] absolute top-[358px] left-[167px] w-[1162px]">
            <SearchPanel />
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <div className="border-y border-[#dbe8f8] bg-[#e9f2fd]">
        <div className="mx-auto flex h-[90px] max-w-[1440px] items-center justify-center">
          {[
            { icon: ShieldCheck, label: "Broker verified" },
            { icon: CalendarDays, label: "Reconfirmed every 30 days" },
            { icon: Trash2, label: "Expired listings removed" },
          ].map(({ icon: Icon, label }, i) => (
            <div key={label} className="flex items-center">
              {i > 0 && <span className="mx-[66px] h-[36px] w-px bg-[#b9cde6]" />}
              <Icon className="size-[40px] text-brand-600" strokeWidth={1.7} />
              <span className="ml-[22px] text-[22px] font-medium text-ink">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
