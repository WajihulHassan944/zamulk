import Image from "next/image";
import Link from "next/link";
import { CONTACT } from "@/lib/site";
import {
  ArrowRight,
  ChevronDown,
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
        <Link href="/properties/buy" className="col-start-2 justify-self-start xl:ml-auto inline-flex h-[36px] shrink-0 items-center rounded-[8px] bg-white px-[18px] transition hover:bg-brand-50 active:scale-[0.98] text-[14px] font-bold whitespace-nowrap text-brand-600">
          Subscribe Now
        </Link>
      </div>
    </section>
  );
}

const footerCols: { title: string; links: [string, string][] }[] = [
  {
    title: "Property",
    links: [["Buy Property", "/properties/buy"], ["Rent Property", "/properties/rent"], ["New Projects", "/projects"], ["Wanted Requests", "/wanted"]],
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
