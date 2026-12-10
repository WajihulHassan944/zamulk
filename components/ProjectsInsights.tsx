import Image from "next/image";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { delay } from "./motion-utils";
import { PriceChart } from "./PriceChart";

const projects = [
  {
    img: "/img/project-1.jpg",
    status: "Launching",
    statusClass: "bg-brand-600",
    name: "Park View Enclave",
    location: "Bahria Town, Islamabad",
    price: "PKR 85 Lakh",
    dev: (
      <div className="text-center leading-none text-[#3b2f1e]">
        <svg viewBox="0 0 40 22" className="mx-auto h-[20px] w-[36px]" aria-hidden="true">
          <path d="M4 16C12 4 26 2 36 8 26 6 16 9 10 18" fill="#c9962c" />
          <path d="M8 19c8-6 18-8 26-6-9 0-15 3-21 8" fill="#e0b453" />
        </svg>
        <div className="mt-[3px] font-serif text-[14px] tracking-wide">PARK VIEW</div>
        <div className="mt-[2px] text-[8.5px] tracking-[0.18em]">DEVELOPERS</div>
      </div>
    ),
  },
  {
    img: "/img/project-2.jpg",
    status: "Under construction",
    statusClass: "bg-brand-500",
    name: "Faisal Hills Residences",
    location: "Faisal Hills, Islamabad",
    price: "PKR 1.25 Crore",
    dev: (
      <div className="text-center leading-none text-[#1e2a3a]">
        <svg viewBox="0 0 32 22" className="mx-auto h-[22px] w-[30px]" aria-hidden="true">
          <path d="M3 21V9h3v12M9 21V4h3v17M15 21V1h3v20M21 21V6h3v15M27 21V11h3v10" fill="#1e2a3a" />
        </svg>
        <div className="mt-[3px] text-[14px] font-bold tracking-[0.08em]">ZARAR</div>
        <div className="mt-[2px] text-[8px] tracking-[0.18em]">DEVELOPERS</div>
      </div>
    ),
  },
  {
    img: "/img/project-3.jpg",
    status: "Ready",
    statusClass: "bg-[#169c46]",
    name: "DHA Valley Homes",
    location: "DHA Phase 5, Lahore",
    price: "PKR 2.10 Crore",
    dev: (
      <div className="text-center leading-none text-ink">
        <div className="font-display text-[17px] font-extrabold tracking-[-0.02em]">DHA</div>
        <div className="mt-[3px] text-[11px] font-semibold tracking-[0.04em]">DEVELOPERS</div>
      </div>
    ),
  },
];

const articles = [
  { img: "/img/article-1.jpg", title: "Bahria Town Phase 8: Investment Guide 2026", meta: "Area Guide", read: "5 min read" },
  { img: "/img/locality-islamabad.jpg", title: "Islamabad Real Estate: Trends & Outlook", meta: "Market Update", read: "6 min read" },
  { img: "/img/article-2.jpg", title: "DHA Lahore: Prices, Sectors & Next Moves", meta: "Area Guide", read: "4 min read" },
];

export function Projects() {
  return (
    <section id="projects" className="mx-auto max-w-[1440px] px-[16px] sm:px-[24px] lg:px-[30px] pt-[30px]">
      <div data-reveal className="flex items-end justify-between gap-[12px]">
        <h2 className="font-display text-[22px] leading-[1.15] lg:text-[26px] leading-none font-extrabold text-ink">New projects by developers</h2>
        <a href="/projects" className="flex shrink-0 items-center gap-[6px] text-[13px] font-semibold whitespace-nowrap text-brand-600 hover:underline lg:gap-2 lg:text-[14.5px]">
          <span className="hidden sm:inline">View all projects</span><span className="sm:hidden">View all</span> <ArrowRight className="size-[19px]" strokeWidth={2.4} />
        </a>
      </div>
      <div className="swipe-row -mx-[16px] mt-[18px] flex gap-[14px] overflow-x-auto px-[16px] pb-[14px] sm:-mx-[24px] sm:px-[24px] lg:mx-0 lg:mt-[22px] lg:grid lg:grid-cols-3 lg:gap-[23px] lg:overflow-visible lg:p-0">
        {projects.map((p, i) => (
          <article key={p.name} data-reveal style={delay(i * 90)} className="card hover-lift img-zoom w-[84%] max-w-[380px] shrink-0 overflow-hidden lg:w-auto lg:max-w-none">
            <div className="relative h-[160px] overflow-hidden lg:h-[176px]">
              <Image src={p.img} alt={p.name} fill sizes="(min-width: 1024px) 450px, 85vw" className="object-cover" />
              <span className={`absolute top-[12px] left-[16px] rounded-[8px] px-[12px] py-[5px] text-[14px] font-semibold text-white ${p.statusClass}`}>
                {p.status}
              </span>
            </div>
            <div className="px-[16px] pt-[12px] pb-[14px]">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-[16px] font-bold text-ink">{p.name}</div>
                  <div className="mt-[4px] flex items-center gap-[6px] text-[14px] text-muted">
                    <MapPin className="size-[16px]" /> {p.location}
                  </div>
                </div>
                <div className="pr-[10px]">{p.dev}</div>
              </div>
              <div className="mt-[12px] flex flex-wrap items-center justify-between gap-x-[10px] gap-y-[6px] border-t border-line pt-[12px]">
                <div className="text-[14px] whitespace-nowrap text-muted">
                  Starting <span className="ml-1 text-[15px] font-bold text-brand-600">{p.price}</span>
                </div>
                <div className="flex items-center gap-[7px] text-[12.5px] whitespace-nowrap text-ink/80 lg:text-[13.5px]">
                  <CalendarDays className="size-[16px]" /> 3-year plan
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function MarketInsights() {
  return (
    <section className="mx-auto max-w-[1440px] px-[16px] sm:px-[24px] lg:px-[30px] pt-[34px]">
      <h2 data-reveal className="font-display text-[22px] leading-none lg:text-[26px] font-extrabold text-ink">Market insights</h2>
      <div className="mt-[16px] grid grid-cols-1 gap-[30px] lg:grid-cols-[minmax(0,560px)_minmax(0,1fr)] xl:grid-cols-[640px_minmax(0,1fr)]">
        <div data-reveal style={delay(80)} className="min-w-0">
          <div className="text-[13px] text-ink/85 lg:text-[14.5px]">
            <span className="font-bold text-ink">Bahria Town Phase 8</span>
            <span className="mx-2">·</span>10 Marla plot avg. price<span className="mx-2">·</span>last 12 months
          </div>
          <div className="mt-[14px]">
            <PriceChart />
          </div>
        </div>
        <div>
          <div data-reveal style={delay(120)} className="flex items-center justify-between gap-[10px]">
            <div className="text-[16px] font-bold lg:text-[17px] text-ink">Area guides &amp; market updates</div>
            <a href="#" className="flex shrink-0 items-center gap-[6px] text-[13px] font-semibold whitespace-nowrap text-brand-600 hover:underline lg:gap-2 lg:text-[14px]">
              View all <ArrowRight className="size-[18px]" strokeWidth={2.4} />
            </a>
          </div>
          <div className="swipe-row -mx-[16px] mt-[14px] flex gap-[12px] overflow-x-auto px-[16px] pb-[14px] sm:-mx-[24px] sm:px-[24px] lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-[18px] lg:overflow-visible lg:p-0">
            {articles.map((a, i) => (
              <a key={a.title} href="#" data-reveal style={delay(160 + i * 70)} className="card hover-lift img-zoom block w-[230px] shrink-0 overflow-hidden lg:w-auto">
                <div className="relative h-[128px] overflow-hidden">
                  <Image src={a.img} alt="" fill sizes="230px" className="object-cover" />
                </div>
                <div className="px-[16px] pt-[12px] pb-[16px]">
                  <div className="text-[14.5px] leading-[1.25] font-bold text-ink">{a.title}</div>
                  <div className="mt-[10px] text-[13.5px] text-muted">
                    {a.meta} <span className="mx-1">·</span> {a.read}
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
