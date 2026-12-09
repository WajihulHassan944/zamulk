import Image from "next/image";
import { ArrowRight, CalendarDays, MapPin, TrendingUp } from "lucide-react";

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
        <div className="mt-[3px] font-serif text-[15px] tracking-wide">PARK VIEW</div>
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
        <div className="mt-[3px] text-[15px] font-bold tracking-[0.08em]">ZARAR</div>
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
        <div className="font-display text-[22px] font-extrabold tracking-[-0.02em]">DHA</div>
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

const points = [1.62, 1.72, 1.77, 1.79, 1.84, 1.92, 1.9, 2.0, 2.09, 2.11, 2.17, 2.24];
const months = ["Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];

function PriceChart() {
  const W = 560;
  const H = 118;
  const x = (i: number) => (i / (points.length - 1)) * W;
  const y = (v: number) => H - ((v - 1.6) / 0.8) * H;
  const line = points.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const area = `${line} L${W},${H} L0,${H} Z`;
  const last = points.length - 1;

  return (
    <div className="card relative h-[262px] px-[24px] pt-[18px]">
      <div className="flex items-start gap-[12px]">
        <TrendingUp className="mt-[2px] size-[28px] text-[#169c46]" strokeWidth={2.4} />
        <div>
          <div className="text-[28px] leading-none font-extrabold text-[#169c46]">+12.2%</div>
          <div className="mt-[4px] text-[14px] text-muted">vs. previous 12 months</div>
        </div>
      </div>

      <div className="mt-[14px] flex pr-[14px]">
        <div className="flex w-[58px] shrink-0 flex-col justify-between text-[13px] leading-none text-ink/80" style={{ height: H + 6, marginTop: -3 }}>
          {["2.40 Cr", "2.20 Cr", "2.00 Cr", "1.80 Cr", "1.60 Cr"].map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <div className="relative flex-1">
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="w-full overflow-visible" style={{ height: H }}>
            <defs>
              <linearGradient id="area" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#50a3fb" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#50a3fb" stopOpacity="0.04" />
              </linearGradient>
            </defs>
            {[0, 0.25, 0.5, 0.75].map((g) => (
              <line key={g} x1="0" x2={W} y1={g * H} y2={g * H} stroke="#e8eef6" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
            ))}
            <path d={area} fill="url(#area)" />
            <path d={line} fill="none" stroke="#2d8cf0" strokeWidth="2.6" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            <line x1={x(last)} x2={x(last)} y1={y(points[last])} y2={-34} stroke="#1875e5" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          </svg>
          {points.map((v, i) => (
            <span
              key={i}
              className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#2d8cf0] ${
                i === last ? "size-[14px] bg-[#2d8cf0] ring-4 ring-[#2d8cf0]/20" : "size-[10px] bg-white"
              }`}
              style={{ left: `${(i / last) * 100}%`, top: y(v) }}
            />
          ))}
          <span className="absolute top-[-66px] right-[-30px] rounded-[8px] bg-brand-600 px-[12px] py-[6px] text-[15px] font-bold whitespace-nowrap text-white shadow-soft">
            PKR 2.24 Cr
          </span>
          <div className="mt-[8px] flex justify-between text-[13px] text-ink/80">
            {months.map((m) => (
              <span key={m} className="flex w-0 justify-center whitespace-nowrap">
                {m}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function Projects() {
  return (
    <section id="projects" className="mx-auto max-w-[1440px] px-[30px] pt-[30px]">
      <div className="flex items-end justify-between">
        <h2 className="font-display text-[36px] leading-none font-extrabold text-ink">New projects by developers</h2>
        <a href="#" className="flex items-center gap-2 text-[17px] font-semibold text-brand-600 hover:underline">
          View all projects <ArrowRight className="size-[19px]" strokeWidth={2.4} />
        </a>
      </div>
      <div className="mt-[22px] grid grid-cols-3 gap-[23px]">
        {projects.map((p) => (
          <article key={p.name} className="card hover-lift img-zoom overflow-hidden">
            <div className="relative h-[176px] overflow-hidden">
              <Image src={p.img} alt={p.name} fill sizes="450px" className="object-cover" />
              <span className={`absolute top-[12px] left-[16px] rounded-[8px] px-[12px] py-[5px] text-[15px] font-semibold text-white ${p.statusClass}`}>
                {p.status}
              </span>
            </div>
            <div className="px-[16px] pt-[12px] pb-[14px]">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-[20px] font-bold text-ink">{p.name}</div>
                  <div className="mt-[4px] flex items-center gap-[6px] text-[15.5px] text-muted">
                    <MapPin className="size-[16px]" /> {p.location}
                  </div>
                </div>
                <div className="pr-[10px]">{p.dev}</div>
              </div>
              <div className="mt-[12px] flex items-center justify-between border-t border-line pt-[12px]">
                <div className="text-[15px] whitespace-nowrap text-muted">
                  Starting <span className="ml-1 text-[19px] font-bold text-brand-600">{p.price}</span>
                </div>
                <div className="flex items-center gap-[7px] text-[14px] whitespace-nowrap text-ink/80">
                  <CalendarDays className="size-[16px]" /> 3-year installment plan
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
    <section className="mx-auto max-w-[1440px] px-[30px] pt-[34px]">
      <h2 className="font-display text-[36px] leading-none font-extrabold text-ink">Market insights</h2>
      <div className="mt-[16px] grid grid-cols-[640px_1fr] gap-[30px]">
        <div>
          <div className="text-[17px] text-ink/85">
            <span className="font-bold text-ink">Bahria Town Phase 8</span>
            <span className="mx-2">·</span>10 Marla plot avg. price<span className="mx-2">·</span>last 12 months
          </div>
          <div className="mt-[14px]">
            <PriceChart />
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between">
            <div className="text-[22px] font-bold text-ink">Area guides &amp; market updates</div>
            <a href="#" className="flex items-center gap-2 text-[16px] font-semibold text-brand-600 hover:underline">
              View all articles <ArrowRight className="size-[18px]" strokeWidth={2.4} />
            </a>
          </div>
          <div className="mt-[14px] grid grid-cols-3 gap-[18px]">
            {articles.map((a) => (
              <a key={a.title} href="#" className="card hover-lift img-zoom block overflow-hidden">
                <div className="relative h-[128px] overflow-hidden">
                  <Image src={a.img} alt="" fill sizes="230px" className="object-cover" />
                </div>
                <div className="px-[16px] pt-[12px] pb-[16px]">
                  <div className="text-[17px] leading-[1.25] font-bold text-ink">{a.title}</div>
                  <div className="mt-[10px] text-[14px] text-muted">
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
