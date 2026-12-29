import Image from "next/image";
import Link from "next/link";
import { CONTACT } from "@/lib/site";
import {
  Home,
  Send,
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

const ASKS = [
  { icon: <Home className="size-[34px] shrink-0" strokeWidth={1.8} />, title: "List your property free", sub: "Reach serious buyers and tenants across Pakistan.", cta: "Add Property", href: "/add-property" },
  { icon: <Target className="size-[34px] shrink-0" strokeWidth={1.8} />, title: "Can’t find it? Post Wanted", sub: "Say what you need. Verified agents contact you.", cta: "Post Wanted", href: "/wanted#post" },
  { icon: <WhatsAppIcon className="size-[38px] shrink-0 rounded-full bg-[#25d366] p-[6px]" />, title: "Get WhatsApp alerts", sub: "Hear first about new listings in your area.", cta: "Subscribe", href: "/properties/buy" },
];

/** Closing band: list a property, post a Wanted request, or get alerts. */
export function CtaBand() {
  return (
    <section className="mx-auto max-w-[1440px] px-[16px] sec-gap pb-[44px] sm:px-[24px] lg:px-[30px] lg:pb-[64px] xl:px-[44px]">
      <div data-reveal="soft" className="cta-band relative grid overflow-hidden rounded-[18px] bg-[linear-gradient(90deg,#1670e2_0%,#2f8ff0_55%,#57b6f7_100%)] px-[18px] text-white shadow-[0_18px_40px_-18px_rgba(24,117,229,0.7)] lg:grid-cols-3 lg:px-[8px] lg:py-[22px]">
        <span aria-hidden="true" className="cta-sweep pointer-events-none absolute inset-0 bg-[linear-gradient(100deg,transparent_30%,rgba(255,255,255,0.22)_50%,transparent_70%)]" />
        {ASKS.map((a) => (
          <div key={a.title} className="relative flex items-center gap-[14px] border-white/25 py-[18px] not-last:border-b lg:px-[20px] lg:py-[4px] lg:not-last:border-b-0 lg:not-last:border-r">
            {a.icon}
            <div className="min-w-0 flex-1">
              <div className="text-[15px] leading-tight font-semibold">{a.title}</div>
              <div className="mt-[4px] text-[13px] leading-snug text-white/90">{a.sub}</div>
            </div>
            <Link href={a.href} className="inline-flex h-[36px] shrink-0 items-center rounded-[9px] bg-white px-[14px] text-[13px] font-semibold whitespace-nowrap text-brand-600 transition hover:bg-brand-50 active:scale-[0.98]">
              {a.cta}
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}

const footerCols: { title: string; links: [string, string][] }[] = [
  {
    title: "Property",
    links: [["Buy Property", "/properties/buy"], ["Rent Property", "/properties/rent"], ["New Projects", "/projects"], ["Wanted Requests", "/wanted"], ["Auction Room", "/auction-room"], ["Search on the Map", "/search-on-maps"], ["Find an Agent", "/agents"]],
  },
  {
    title: "For Professionals",
    links: [["Broker Desk", "/broker-desk"], ["List a Property", "/add-property"], ["Agency Sign Up", "/sign-up?type=agent"], ["Pricing", "/broker-desk#pricing"], ["360° Tours", "/vision360"], ["Developers", "/developers"]],
  },
  { title: "Resources", links: [["Area Guides", "/all-cities"], ["Societies", "/societies"], ["Market Insights", "/real-estate-reports"], ["News & Updates", "/news"], ["Forum", "/forum"], ["Area Calculator", "/calculate-area"], ["Price Assessment", "/property-assessment"]] },
  {
    title: "Company",
    links: [["About Zamulk", "/about-us"], ["Contact Us", "/contact-us"], ["Careers", "/careers"], ["Advertise", "/advertise-with-us"], ["Privacy Policy", "/privacy-policy"], ["Terms & Conditions", "/terms-conditions"], ["Photo Credits", "/photo-credits"], ["Site Map", "/site-map"]],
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
            <span className="flex h-[46px] w-[150px] items-center gap-[8px] rounded-[8px] border border-white/25 px-[10px] text-white/75 xl:w-auto">
              <AppleIcon className="size-[22px]" />
              <span className="leading-none">
                <span className="block text-[8px]">Coming soon to the</span>
                <span className="text-[14.5px] font-semibold">App Store</span>
              </span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
