import Image from "next/image";
import Link from "next/link";
import { CONTACT } from "@/lib/site";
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
  WhatsAppIcon,
  YouTubeIcon,
} from "./icons";
import { delay } from "./motion-utils";

const agencies = [
  { name: "Premium Estate", rating: "4.9", reviews: "312", logo: "premium-estate", w: 38, bg: "bg-[#eef1f6]" },
  { name: "Apex Properties", rating: "4.8", reviews: "268", logo: "apex-properties", w: 40, bg: "bg-[#eef1f6]" },
  { name: "Zenith Links", rating: "4.8", reviews: "190", logo: "zenith-links", w: 64, bg: "bg-transparent" },
  { name: "Bahria Associates", rating: "4.7", reviews: "176", logo: "bahria-associates", w: 44, bg: "bg-[#eef1f6]" },
  { name: "Capital Realtors", rating: "4.9", reviews: "301", logo: "capital-realtors", w: 40, bg: "bg-[#eef1f6]" },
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
  { fx: "fx-grow", icon: <Calculator className="size-[24px] text-brand-600" strokeWidth={1.8} />, title: "Affordability calculator", sub: "See how much you can buy or rent." },
  { fx: "fx-swap", icon: <ArrowRightLeft className="size-[22px] text-brand-600" strokeWidth={2} />, title: "Marla ↔ Kanal converter", sub: "Quickly convert property area." },
  { fx: "fx-lift", icon: <Layers className="size-[24px] text-brand-600" strokeWidth={1.8} />, title: "Compare properties", sub: "Analyse listings side by side." },
  { fx: "fx-tilt", icon: <WhatsAppIcon className="size-[26px] text-[#1faa53]" />, title: "WhatsApp price alerts", sub: "Get new listings in your desired area." },
];

export function Agencies() {
  return (
    <section id="agents" className="mx-auto max-w-[1440px] px-[16px] sm:px-[24px] lg:px-[30px] pt-[34px]">
      <div data-reveal className="flex items-end justify-between gap-[12px]">
        <h2 className="font-display text-[22px] leading-[1.15] font-extrabold text-ink lg:text-[26px] lg:leading-none">Top verified agencies</h2>
        <Link href="/agents" className="flex shrink-0 items-center gap-[6px] text-[13px] font-semibold whitespace-nowrap text-brand-600 hover:underline lg:gap-2 lg:text-[14px]">
          View all<span className="hidden sm:inline"> agencies</span> <ArrowRight className="size-[18px]" strokeWidth={2.4} />
        </Link>
      </div>
      <div className="swipe-row -mx-[16px] mt-[16px] flex gap-[10px] overflow-x-auto px-[16px] pb-[12px] sm:-mx-[24px] sm:px-[24px] lg:mx-0 lg:mt-[18px] lg:grid lg:grid-cols-5 lg:gap-[15px] lg:overflow-visible lg:p-0">
        {agencies.map((a, i) => (
          <Link key={a.name} href="/agents" data-reveal="soft" style={delay(i * 50)} className="card hover-lift flex h-[88px] w-[250px] shrink-0 items-center gap-[12px] px-[14px] lg:h-[96px] lg:w-auto">
            <div className={`grid size-[56px] shrink-0 lg:size-[64px] place-items-center rounded-full ${a.bg}`}>
              <Image src={`/img/agencies/${a.logo}.png`} alt="" width={a.w} height={a.w} className="h-auto object-contain" style={{ width: a.w }} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-[5px] text-[16px] font-bold whitespace-nowrap text-ink">
                {a.name}
                <BadgeCheck className="size-[19px] shrink-0 fill-brand-500 text-white" strokeWidth={2} />
              </div>
              <div className="mt-[4px] flex items-center gap-[6px] text-[14px] text-ink">
                <Star className="size-[16px] fill-[#f5a623] text-[#f5a623]" />
                <span className="font-semibold">{a.rating}</span>
                <span className="text-muted">({a.reviews})</span>
              </div>
              <div className="mt-[3px] text-[14px] text-muted">120 active listings</div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function Testimonials() {
  return (
    <section className="mx-auto max-w-[1440px] px-[16px] sm:px-[24px] lg:px-[30px] pt-[34px]">
      <h2 data-reveal className="font-display text-[22px] leading-[1.15] font-extrabold text-ink lg:text-[26px] lg:leading-none">What our users say</h2>
      <div className="swipe-row -mx-[16px] mt-[16px] flex gap-[12px] overflow-x-auto px-[16px] pb-[12px] sm:-mx-[24px] sm:px-[24px] lg:mx-0 lg:mt-[20px] lg:grid lg:grid-cols-[1.05fr_1fr_1.05fr] lg:gap-[20px] lg:overflow-visible lg:p-0">
        {testimonials.map((t, i) => (
          <figure key={t.name} data-reveal style={delay(i * 100)} className="card flex w-[86%] max-w-[400px] shrink-0 items-start gap-[14px] px-[16px] pt-[18px] pb-[18px] lg:h-[150px] lg:w-auto lg:max-w-none lg:gap-[16px] lg:px-[18px] lg:pt-[20px] lg:pb-0">
            <div className="child-scale relative size-[60px] lg:size-[88px] shrink-0 overflow-hidden rounded-full" style={delay(i * 100 + 120)}>
              <Image src={t.img} alt={t.name} fill sizes="88px" className="scale-[1.35] object-cover object-[50%_28%]" />
            </div>
            <div>
              <svg viewBox="0 0 24 18" className="h-[18px] w-[24px] text-brand-500" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M0 18V10.5C0 4.7 3 1.2 8.6 0l1 2.4C6.6 3.4 5.1 5.4 5 8.2h4.4V18H0Zm13.6 0V10.5C13.6 4.7 16.6 1.2 22.2 0l1 2.4c-3 1-4.5 3-4.6 5.8H23V18h-9.4Z"
                />
              </svg>
              <blockquote className="mt-[6px] text-[13.5px] leading-[1.4] text-ink lg:text-[14px] lg:leading-[1.38]">{t.quote}</blockquote>
              <figcaption className="mt-[8px]">
                <div className="text-[14.5px] font-bold text-ink">{t.name}</div>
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
    <section id="wanted" className="mx-auto max-w-[1440px] px-[16px] sm:px-[24px] lg:px-[30px] pt-[26px]">
      <div data-reveal="soft" className="flex flex-wrap items-center gap-y-[14px] rounded-[16px] border border-[#d6e6fa] bg-[#e8f1fd] px-[16px] py-[16px] xl:h-[86px] xl:flex-nowrap xl:px-[24px] xl:py-0">
        <Target className="size-[28px] shrink-0 text-brand-600 xl:size-[34px]" strokeWidth={2} />
        <div className="ml-[12px] min-w-0 flex-1 xl:ml-[20px] xl:flex-none">
          <div className="font-display text-[17px] leading-[1.2] xl:text-[19px] xl:leading-none font-extrabold text-ink">
            Can’t find it? Post a Wanted request.
          </div>
          <div className="mt-[6px] text-[13px] text-ink/80 xl:text-[14px]">Tell us what you need and let verified agents contact you.</div>
        </div>
        <div className="grid w-full grid-cols-2 gap-[8px] sm:grid-cols-5 xl:ml-auto xl:flex xl:w-auto xl:items-center xl:gap-[12px]">
          {[
            ["Property Type", "xl:w-[162px]"],
            ["Location", "xl:w-[162px]"],
            ["Budget (PKR)", "xl:w-[162px]"],
            ["Area (Marla)", "xl:w-[148px]"],
          ].map(([label, w]) => (
            <button
              key={label}
              className={`flex h-[42px] items-center justify-between rounded-[8px] border border-[#d9e1ec] bg-white px-[12px] text-[13px] xl:px-[14px] xl:text-[14px] text-ink/85 transition duration-200 hover:border-brand-400 focus-visible:ring-4 focus-visible:ring-brand-400/20 focus-visible:outline-none ${w}`}
            >
              {label} <ChevronDown className="size-[17px]" />
            </button>
          ))}
          <Link href="/wanted#post" className="btn-primary col-span-2 inline-flex h-[44px] items-center justify-center rounded-[9px] px-[24px] text-[14px] font-semibold whitespace-nowrap sm:col-span-1">Post Wanted</Link>
        </div>
      </div>
    </section>
  );
}

export function SmartTools() {
  return (
    <section className="mx-auto max-w-[1440px] px-[16px] sm:px-[24px] lg:px-[30px] pt-[30px]">
      <h2 data-reveal className="font-display text-[22px] leading-[1.15] font-extrabold text-ink lg:text-[26px] lg:leading-none">Smart tools for smarter decisions</h2>
      <div className="mt-[16px] grid gap-[10px] sm:grid-cols-2 lg:mt-[18px] xl:grid-cols-4 xl:gap-[14px]">
        {tools.map((t, i) => (
          <a key={t.title} href={i === 3 ? "/buy" : "/property/bt8-10m-overseas-a#afford"} data-reveal="soft" style={delay(i * 60)} className="card hover-lift group flex h-[74px] items-center px-[14px]">
            <div className="grid size-[50px] shrink-0 place-items-center rounded-full bg-[#eaf2fd] transition-colors duration-200 group-hover:bg-brand-100">
              <span className={`grid place-items-center ${t.fx}`}>{t.icon}</span>
            </div>
            <div className="ml-[14px] min-w-0 flex-1">
              <div className="truncate text-[14.5px] font-bold text-ink">{t.title}</div>
              <div className="mt-[2px] truncate text-[13px] text-muted">{t.sub}</div>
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
    <section className="mx-auto max-w-[1440px] px-[16px] pt-[26px] pb-[16px] sm:px-[24px]">
      <div data-reveal="soft" className="cta-band relative grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-[14px] gap-y-[12px] overflow-hidden rounded-[16px] py-[18px] xl:flex xl:h-[98px] xl:gap-0 xl:py-0 bg-[linear-gradient(90deg,#1670e2_0%,#2f8ff0_55%,#57b6f7_100%)] px-[18px] text-white xl:px-[34px] shadow-[0_18px_40px_-18px_rgba(24,117,229,0.7)]">
        <span aria-hidden="true" className="cta-sweep pointer-events-none absolute inset-0 bg-[linear-gradient(100deg,transparent_30%,rgba(255,255,255,0.22)_50%,transparent_70%)]" />
        <Home className="size-[34px] shrink-0 xl:size-[42px]" strokeWidth={2} />
        <span className="mx-[22px] hidden h-[46px] w-px bg-white/40 xl:block" />
        <div>
          <div className="font-display text-[16px] leading-tight font-bold xl:text-[18px] xl:leading-none xl:whitespace-nowrap">List your property free</div>
          <div className="mt-[4px] text-[13px] text-white/90 xl:mt-[6px] xl:text-[14px] xl:whitespace-nowrap">Reach serious buyers and tenants across Pakistan.</div>
        </div>
        <Link href="/add-property" className="col-start-2 justify-self-start xl:ml-[22px] inline-flex h-[36px] shrink-0 items-center gap-2 rounded-[8px] bg-white px-[18px] transition hover:bg-brand-50 active:scale-[0.98] text-[14px] font-bold whitespace-nowrap text-brand-600">
          Add Property <ArrowRight className="size-[17px]" strokeWidth={2.6} />
        </Link>
        <span className="col-span-2 h-px w-full bg-white/30 xl:mx-[24px] xl:h-[46px] xl:w-px xl:shrink-0 xl:bg-white/40" />
        <WhatsAppIcon className="size-[40px] xl:size-[50px] shrink-0 rounded-full bg-[#25d366] p-[7px] text-white" />
        <div className="xl:ml-[18px]">
          <div className="font-display text-[16px] leading-tight font-bold xl:text-[18px] xl:leading-none xl:whitespace-nowrap">Get WhatsApp alerts for new listings</div>
          <div className="mt-[4px] text-[13px] text-white/90 xl:mt-[6px] xl:text-[14px] xl:whitespace-nowrap">Be the first to know about properties in your area.</div>
        </div>
        <a href="/buy" className="col-start-2 justify-self-start xl:ml-auto inline-flex h-[36px] shrink-0 items-center rounded-[8px] bg-white px-[18px] transition hover:bg-brand-50 active:scale-[0.98] text-[14px] font-bold whitespace-nowrap text-brand-600">
          Subscribe Now
        </a>
      </div>
    </section>
  );
}

const footerCols: { title: string; links: [string, string][] }[] = [
  {
    title: "Property",
    links: [["Buy Property", "/buy"], ["Rent Property", "/rent"], ["New Projects", "/projects"], ["Wanted Requests", "/wanted"]],
  },
  {
    title: "For Professionals",
    links: [["Broker Desk", "/broker-desk"], ["List a Property", "/add-property"], ["Agency Sign Up", "/sign-in"], ["Pricing", "/broker-desk#pricing"]],
  },
  { title: "Resources", links: [["Area Guides", "/all-cities"], ["Societies", "/societies"], ["Market Insights", "/real-estate-reports"], ["News & Updates", "/news"], ["Area Calculator", "/calculate-area"], ["Price Assessment", "/property-assessment"]] },
  {
    title: "Company",
    links: [["About Zamulk", "/about-us"], ["Contact Us", "/contact-us"], ["Careers", "/careers"], ["Advertise", "/advertise-with-us"], ["Privacy Policy", "/privacy-policy"], ["Terms & Conditions", "/terms-conditions"], ["Site Map", "/site-map"]],
  },
];

export function Footer() {
  return (
    <footer className="bg-[linear-gradient(180deg,#0f2a5a_0%,#0b1f44_100%)] text-white">
      <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-x-[20px] gap-y-[28px] px-[20px] pt-[34px] pb-[30px] sm:grid-cols-4 sm:px-[32px] xl:flex xl:gap-0 xl:px-[44px] xl:pt-[30px] xl:pb-[26px]">
        <div className="col-span-2 shrink-0 sm:col-span-4 xl:w-[250px]">
          <Image src="/brand/zamulk-logo-white.png" alt="Zamulk" width={151} height={138} className="h-[72px] w-auto xl:h-[100px]" />
          <p className="mt-[12px] text-[14px] text-white/90">Pakistan’s trusted property portal.</p>
          <p className="mt-[16px] text-[12.5px] text-white/75">© 2026 Zamulk. All rights reserved.</p>
        </div>

        <div className="col-span-2 grid grid-cols-2 gap-x-[20px] gap-y-[24px] sm:col-span-4 sm:grid-cols-4 xl:ml-[10px] xl:flex xl:gap-[38px]">
          {footerCols.map((c) => (
            <div key={c.title}>
              <div className="text-[14px] font-semibold whitespace-nowrap">{c.title}</div>
              <ul className="mt-[12px] space-y-[6px]">
                {c.links.map(([l, href]) => (
                  <li key={l}>
                    <Link href={href} className="text-[14px] whitespace-nowrap text-white/85 underline-offset-4 transition-colors hover:text-white hover:underline">
                      {l}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="col-span-2 shrink-0 sm:col-span-2 xl:ml-auto xl:w-[262px]">
          <div className="text-[14px] font-semibold">Subscribe to our newsletter</div>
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
          <div className="mt-[14px] text-[14px] font-semibold">Follow us</div>
          <div className="mt-[10px] flex gap-[12px]">
            {([[FacebookIcon, CONTACT.social.facebook, "Facebook"], [InstagramIcon, CONTACT.social.instagram, "Instagram"], [LinkedInIcon, CONTACT.social.linkedin, "LinkedIn"], [YouTubeIcon, CONTACT.social.youtube, "YouTube"]] as const).map(([I, href, label]) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={`Zamulk on ${label}`} className="grid size-[38px] place-items-center rounded-full bg-white/12 transition duration-200 hover:-translate-y-[2px] hover:bg-white/22">
                <I className="size-[18px]" />
              </a>
            ))}
          </div>
        </div>

        <div className="col-span-2 sm:col-span-2 xl:ml-[36px] xl:w-[160px]">
          <div className="text-[14px] font-semibold whitespace-nowrap">Get the Zamulk app</div>
          <div className="mt-[12px] flex gap-[10px] xl:block xl:space-y-[10px]">
            <a href={CONTACT.playStore} target="_blank" rel="noreferrer" className="flex h-[46px] w-[150px] xl:w-auto items-center gap-[8px] rounded-[8px] border border-white/40 bg-black px-[10px] transition duration-200 hover:border-white/80">
              <GooglePlayIcon className="size-[22px]" />
              <span className="leading-none">
                <span className="block text-[8px] uppercase">Get it on</span>
                <span className="text-[14px] font-semibold">Google Play</span>
              </span>
            </a>
            <a href="#" className="flex h-[46px] w-[150px] items-center gap-[8px] rounded-[8px] border border-white/40 bg-black px-[10px] transition duration-200 hover:border-white/80 xl:w-auto">
              <AppleIcon className="size-[22px]" />
              <span className="leading-none">
                <span className="block text-[8px]">Download on the</span>
                <span className="text-[14.5px] font-semibold">App Store</span>
              </span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
