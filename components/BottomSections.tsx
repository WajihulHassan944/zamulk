import Image from "next/image";
import {
  ArrowRight,
  ArrowRightLeft,
  BadgeCheck,
  Calculator,
  ChevronDown,
  ChevronRight,
  Home,
  Layers,
  Send,
  Star,
  Target,
} from "lucide-react";
import {
  AppleIcon,
  FacebookIcon,
  GooglePlayIcon,
  InstagramIcon,
  LinkedInIcon,
  MarkApex,
  MarkBahria,
  MarkCapital,
  MarkPermium,
  MarkZenith,
  WhatsAppIcon,
  YouTubeIcon,
} from "./icons";
import { delay } from "./motion-utils";

const agencies = [
  { name: "Premium Estate", rating: "4.9", reviews: "312", mark: <MarkPermium className="size-[48px]" />, bg: "bg-[#eef1f6]" },
  { name: "Apex Properties", rating: "4.8", reviews: "268", mark: <MarkApex className="size-[48px]" />, bg: "bg-[#eef1f6]" },
  { name: "Zenith Links", rating: "4.8", reviews: "190", mark: <MarkZenith className="size-[80px]" />, bg: "bg-transparent" },
  { name: "Bahria Associates", rating: "4.7", reviews: "176", mark: <MarkBahria className="size-[52px]" />, bg: "bg-[#eef1f6]" },
  { name: "Capital Realtors", rating: "4.9", reviews: "301", mark: <MarkCapital className="size-[50px]" />, bg: "bg-[#eef1f6]" },
];

const testimonials = [
  {
    img: "/img/avatar-1.jpg",
    quote: "“Found my dream home in Bahria Town. The listing was accurate and the response was super fast.”",
    name: "Adeel Khan",
    role: "Home Buyer",
    city: "Rawalpindi",
  },
  {
    img: "/img/avatar-2.jpg",
    quote: "“As an agency, Zamulk gives us real, serious leads. The Broker Desk has made our work easier.”",
    name: "Sarah Ali",
    role: "Agency Owner",
    city: "Islamabad",
  },
  {
    img: "/img/avatar-3.jpg",
    quote: "“Living in Dubai, it’s great to have a trusted local team for property visits and updates.”",
    name: "Usman Baig",
    role: "Overseas Pakistani",
    city: "Dubai",
  },
];

const tools = [
  { fx: "fx-grow", icon: <Calculator className="size-[30px] text-brand-600" strokeWidth={1.8} />, title: "Affordability calculator", sub: "See how much you can buy or rent." },
  { fx: "fx-swap", icon: <ArrowRightLeft className="size-[28px] text-brand-600" strokeWidth={2} />, title: "Marla ↔ Kanal converter", sub: "Quickly convert property area." },
  { fx: "fx-lift", icon: <Layers className="size-[30px] text-brand-600" strokeWidth={1.8} />, title: "Compare properties", sub: "Analyse listings side by side." },
  { fx: "fx-tilt", icon: <WhatsAppIcon className="size-[32px] text-[#1faa53]" />, title: "WhatsApp price alerts", sub: "Get new listings in your desired area." },
];

export function Agencies() {
  return (
    <section id="agents" className="mx-auto max-w-[1440px] px-[30px] pt-[34px]">
      <div data-reveal className="flex items-end justify-between">
        <h2 className="font-display text-[30.5px] leading-none font-extrabold text-ink">Top verified agencies</h2>
        <a href="#" className="flex items-center gap-2 text-[14.5px] font-semibold text-brand-600 hover:underline">
          View all agencies <ArrowRight className="size-[18px]" strokeWidth={2.4} />
        </a>
      </div>
      <div className="mt-[18px] grid grid-cols-5 gap-[15px]">
        {agencies.map((a, i) => (
          <a key={a.name} href="#" data-reveal="soft" style={delay(i * 50)} className="card hover-lift flex h-[112px] items-center gap-[14px] px-[14px]">
            <div className={`grid size-[80px] shrink-0 place-items-center rounded-full ${a.bg}`}>{a.mark}</div>
            <div className="min-w-0">
              <div className="flex items-center gap-[5px] text-[16px] font-bold whitespace-nowrap text-ink">
                {a.name}
                <BadgeCheck className="size-[19px] shrink-0 fill-brand-500 text-white" strokeWidth={2} />
              </div>
              <div className="mt-[4px] flex items-center gap-[6px] text-[14.5px] text-ink">
                <Star className="size-[16px] fill-[#f5a623] text-[#f5a623]" />
                <span className="font-semibold">{a.rating}</span>
                <span className="text-muted">({a.reviews})</span>
              </div>
              <div className="mt-[3px] text-[14px] text-muted">120 active listings</div>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

export function Testimonials() {
  return (
    <section className="mx-auto max-w-[1440px] px-[30px] pt-[34px]">
      <h2 data-reveal className="font-display text-[27px] leading-none font-extrabold text-ink">What our users say</h2>
      <div className="mt-[20px] grid grid-cols-[1.05fr_1fr_1.05fr] gap-[20px]">
        {testimonials.map((t, i) => (
          <figure key={t.name} data-reveal style={delay(i * 100)} className="card flex h-[174px] items-start gap-[16px] px-[16px] pt-[18px]">
            <div className="child-scale relative size-[110px] shrink-0 overflow-hidden rounded-full" style={delay(i * 100 + 120)}>
              <Image src={t.img} alt={t.name} fill sizes="110px" className="scale-[1.35] object-cover object-[50%_28%]" />
            </div>
            <div>
              <svg viewBox="0 0 24 18" className="h-[18px] w-[24px] text-brand-500" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M0 18V10.5C0 4.7 3 1.2 8.6 0l1 2.4C6.6 3.4 5.1 5.4 5 8.2h4.4V18H0Zm13.6 0V10.5C13.6 4.7 16.6 1.2 22.2 0l1 2.4c-3 1-4.5 3-4.6 5.8H23V18h-9.4Z"
                />
              </svg>
              <blockquote className="mt-[6px] text-[15px] leading-[1.38] text-ink">{t.quote}</blockquote>
              <figcaption className="mt-[8px]">
                <div className="text-[15.5px] font-bold text-ink">{t.name}</div>
                <div className="text-[14px] text-muted">
                  {t.role} <span className="mx-1">·</span> {t.city}
                </div>
              </figcaption>
            </div>
          </figure>
        ))}
      </div>
    </section>
  );
}

export function WantedBar() {
  return (
    <section id="wanted" className="mx-auto max-w-[1440px] px-[30px] pt-[26px]">
      <div data-reveal="soft" className="flex h-[86px] items-center rounded-[16px] border border-[#d6e6fa] bg-[#e8f1fd] px-[24px]">
        <Target className="size-[40px] text-brand-600" strokeWidth={2} />
        <div className="ml-[20px]">
          <div className="font-display text-[21px] leading-none font-extrabold text-ink">
            Can’t find it? Post a Wanted request.
          </div>
          <div className="mt-[6px] text-[14.5px] text-ink/80">Tell us what you need and let verified agents contact you.</div>
        </div>
        <div className="ml-auto flex items-center gap-[12px]">
          {[
            ["Property Type", "w-[162px]"],
            ["Location", "w-[162px]"],
            ["Budget (PKR)", "w-[162px]"],
            ["Area (Marla)", "w-[148px]"],
          ].map(([label, w]) => (
            <button
              key={label}
              className={`flex h-[42px] items-center justify-between rounded-[8px] border border-[#d9e1ec] bg-white px-[14px] text-[14px] text-ink/85 transition duration-200 hover:border-brand-400 focus-visible:ring-4 focus-visible:ring-brand-400/20 focus-visible:outline-none ${w}`}
            >
              {label} <ChevronDown className="size-[17px]" />
            </button>
          ))}
          <button className="btn-primary h-[44px] rounded-[9px] px-[24px] text-[14.5px] font-semibold">Post Wanted</button>
        </div>
      </div>
    </section>
  );
}

export function SmartTools() {
  return (
    <section className="mx-auto max-w-[1440px] px-[30px] pt-[30px]">
      <h2 data-reveal className="font-display text-[24px] leading-none font-extrabold text-ink">Smart tools for smarter decisions</h2>
      <div className="mt-[18px] grid grid-cols-4 gap-[14px]">
        {tools.map((t, i) => (
          <a key={t.title} href="#" data-reveal="soft" style={delay(i * 60)} className="card hover-lift group flex h-[82px] items-center px-[16px]">
            <div className="grid size-[62px] shrink-0 place-items-center rounded-full bg-[#eaf2fd] transition-colors duration-200 group-hover:bg-brand-100">
              <span className={`grid place-items-center ${t.fx}`}>{t.icon}</span>
            </div>
            <div className="ml-[14px] flex-1">
              <div className="text-[15.5px] font-bold whitespace-nowrap text-ink">{t.title}</div>
              <div className="mt-[2px] text-[13px] whitespace-nowrap text-muted">{t.sub}</div>
            </div>
            {i > 0 && <ChevronRight className="size-[18px] text-ink/70 transition-transform duration-200 group-hover:translate-x-[3px]" />}
          </a>
        ))}
      </div>
    </section>
  );
}

export function CtaBand() {
  return (
    <section className="mx-auto max-w-[1440px] px-[24px] pt-[26px] pb-[16px]">
      <div data-reveal="soft" className="relative flex h-[98px] items-center overflow-hidden rounded-[16px] bg-[linear-gradient(90deg,#1670e2_0%,#2f8ff0_55%,#57b6f7_100%)] px-[34px] text-white shadow-[0_18px_40px_-18px_rgba(24,117,229,0.7)]">
        <span aria-hidden="true" className="cta-sweep pointer-events-none absolute inset-0 bg-[linear-gradient(100deg,transparent_30%,rgba(255,255,255,0.22)_50%,transparent_70%)]" />
        <Home className="size-[42px] shrink-0" strokeWidth={2} />
        <span className="mx-[22px] h-[46px] w-px bg-white/40" />
        <div>
          <div className="font-display text-[20px] leading-none font-bold whitespace-nowrap">List your property free</div>
          <div className="mt-[6px] text-[14px] whitespace-nowrap text-white/90">Reach serious buyers and tenants across Pakistan.</div>
        </div>
        <a href="#add-property" className="ml-[22px] inline-flex h-[36px] shrink-0 items-center gap-2 rounded-[8px] bg-white px-[18px] transition hover:bg-brand-50 active:scale-[0.98] text-[14.5px] font-bold whitespace-nowrap text-brand-600">
          Add Property <ArrowRight className="size-[17px]" strokeWidth={2.6} />
        </a>
        <span className="mx-[24px] h-[46px] w-px shrink-0 bg-white/40" />
        <WhatsAppIcon className="size-[50px] shrink-0 rounded-full bg-[#25d366] p-[7px] text-white" />
        <div className="ml-[18px]">
          <div className="font-display text-[20px] leading-none font-bold whitespace-nowrap">Get WhatsApp alerts for new listings</div>
          <div className="mt-[6px] text-[14px] whitespace-nowrap text-white/90">Be the first to know about properties in your area.</div>
        </div>
        <a href="#" className="ml-auto inline-flex h-[36px] shrink-0 items-center rounded-[8px] bg-white px-[18px] transition hover:bg-brand-50 active:scale-[0.98] text-[14.5px] font-bold whitespace-nowrap text-brand-600">
          Subscribe Now
        </a>
      </div>
    </section>
  );
}

const footerCols = [
  { title: "Property", links: ["Buy Property", "Rent Property", "New Projects", "Wanted Requests"] },
  { title: "For Professionals", links: ["Broker Desk", "List a Property", "Agency Sign Up", "Pricing"] },
  { title: "Resources", links: ["Area Guides", "Market Insights", "News & Updates"] },
  { title: "Company", links: ["About Zamulk", "Contact Us", "Careers", "Privacy Policy", "Terms & Conditions"] },
];

export function Footer() {
  return (
    <footer className="bg-[linear-gradient(180deg,#0f2a5a_0%,#0b1f44_100%)] text-white">
      <div className="mx-auto flex max-w-[1440px] px-[44px] pt-[30px] pb-[26px]">
        <div className="w-[250px] shrink-0">
          <Image src="/brand/zamulk-logo-white.png" alt="Zamulk" width={151} height={138} className="h-[100px] w-auto" />
          <p className="mt-[12px] text-[14px] text-white/90">Pakistan’s trusted property portal.</p>
          <p className="mt-[16px] text-[12.5px] text-white/75">© 2026 Zamulk. All rights reserved.</p>
        </div>

        <div className="ml-[10px] flex gap-[38px]">
          {footerCols.map((c) => (
            <div key={c.title}>
              <div className="text-[15px] font-semibold whitespace-nowrap">{c.title}</div>
              <ul className="mt-[12px] space-y-[6px]">
                {c.links.map((l) => (
                  <li key={l}>
                    <a href="#" className="text-[14px] whitespace-nowrap text-white/85 underline-offset-4 transition-colors hover:text-white hover:underline">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="ml-auto w-[262px] shrink-0">
          <div className="text-[15px] font-semibold">Subscribe to our newsletter</div>
          <form className="mt-[12px] flex h-[38px] overflow-hidden rounded-[8px] bg-white ring-brand-400/50 transition focus-within:ring-4">
            <input
              type="email"
              placeholder="Enter your email address"
              className="min-w-0 flex-1 px-[12px] text-[13.5px] text-ink placeholder:text-muted focus:outline-none"
            />
            <button type="button" aria-label="Subscribe" className="grid w-[44px] place-items-center bg-brand-600">
              <Send className="size-[18px]" />
            </button>
          </form>
          <div className="mt-[14px] text-[15px] font-semibold">Follow us</div>
          <div className="mt-[10px] flex gap-[12px]">
            {[FacebookIcon, InstagramIcon, LinkedInIcon, YouTubeIcon].map((I, i) => (
              <a key={i} href="#" className="grid size-[38px] place-items-center rounded-full bg-white/12 transition duration-200 hover:-translate-y-[2px] hover:bg-white/22">
                <I className="size-[18px]" />
              </a>
            ))}
          </div>
        </div>

        <div className="ml-[36px] w-[160px]">
          <div className="text-[15px] font-semibold whitespace-nowrap">Get the Zamulk app</div>
          <div className="mt-[12px] space-y-[10px]">
            <a href="#" className="flex h-[46px] items-center gap-[8px] rounded-[8px] border border-white/40 bg-black px-[10px] transition duration-200 hover:border-white/80">
              <GooglePlayIcon className="size-[22px]" />
              <span className="leading-none">
                <span className="block text-[8px] uppercase">Get it on</span>
                <span className="text-[14.5px] font-semibold">Google Play</span>
              </span>
            </a>
            <a href="#" className="flex h-[46px] items-center gap-[8px] rounded-[8px] border border-white/40 bg-black px-[10px] transition duration-200 hover:border-white/80">
              <AppleIcon className="size-[22px]" />
              <span className="leading-none">
                <span className="block text-[8px]">Download on the</span>
                <span className="text-[15.5px] font-semibold">App Store</span>
              </span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
