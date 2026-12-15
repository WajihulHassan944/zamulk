import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calculator, Compass, Eye, Gavel, Map, MessagesSquare, Rotate3d, ShoppingBag, Target } from "lucide-react";
import { HelpBand, PageHero, SectionHead, Wrap } from "@/components/site/kit";
import { MotionRoot } from "@/components/Motion";
import { delay } from "@/components/motion-utils";
import { CONTACT } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Zamulk",
  description: "Zamulk is Pakistan’s enterprise real estate portal: verified listings, real agents, society maps, Vision360 tours and tools that make property deals simple.",
  alternates: { canonical: "/about-us" },
};

const PILLARS = [
  { icon: Compass, title: "Our principles", points: ["Build real expertise in every city we serve", "Make property technology simple enough for everyone", "Turn every weakness into a strength", "Put the customer first, always"] },
  { icon: Target, title: "Our mission", points: ["Bring honesty and speed to Pakistan’s property market", "Make it easy to close deals online", "Help customers virtually and in person", "Offer everything a buyer or seller needs in one place"] },
  { icon: Eye, title: "Our vision", points: ["Paperless documentation and digital deals", "Virtual reality as a first-class way to view property", "The same quality of service for Pakistanis everywhere"] },
];

const FEATURES = [
  { icon: MessagesSquare, title: "Talk to agents for free", text: "Chat, call or video-call verified agents about any property at no cost, from anywhere in the world.", href: "/agents" },
  { icon: Map, title: "Society maps", text: "Draw an area on a society map and see every available property inside it, block by block.", href: "/societies/rawalpindi" },
  { icon: Rotate3d, title: "Vision360", text: "360° virtual tours and street views, so you can understand a property without travelling.", href: "/vision360" },
  { icon: Gavel, title: "Auction room", text: "Transparent, timed online auctions with a reserve price and a live bid ladder.", href: "/auction-room" },
  { icon: ShoppingBag, title: "Industry marketplace", text: "Construction, furniture, solar and home services from verified suppliers in one place.", href: "/products" },
  { icon: Calculator, title: "Price assessment", text: "A market-based valuation of your property, with nearby agents and recent comparable deals.", href: "/property-assessment" },
];

const JOURNEY = [
  ["2020", "Zamulk launches as an enterprise real estate portal in Rawalpindi."],
  ["2021", "Society maps and area search arrive for the twin cities."],
  ["2022", "Vision360 brings virtual tours and street views to listings."],
  ["2023", "Auction room, business directory and industry marketplace go live."],
  ["2025", "Broker Desk gives agencies a modern CRM and property register."],
  ["2026", "Re-confirmed listings and overseas inspections set a new standard for trust."],
];

export default function AboutPage() {
  return (
    <main className="pb-[30px]">
      <PageHero
        crumbs={[["About us"]]}
        eyebrow="About Zamulk"
        title="Property in Pakistan,"
        accent="made honest and simple"
        sub="Zamulk is Pakistan’s enterprise real estate portal. We bring buyers, owners, agents and developers together with verified listings, real people and tools that go far beyond a list of ads."
        aside={
          <div className="relative mx-auto aspect-[5/4] w-full max-w-[560px] overflow-hidden rounded-[24px] shadow-[0_30px_60px_-30px_rgb(15_42_82/0.5)]">
            <Image src="/img/office-1.jpg" alt="The Zamulk team at work" fill sizes="(min-width:1024px) 560px, 100vw" className="object-cover" priority />
            <div className="absolute inset-x-[14px] bottom-[14px] grid grid-cols-3 gap-[8px] rounded-[16px] border border-white/60 bg-white/80 p-[12px] text-center backdrop-blur-md">
              {[
                ["14", "cities"],
                ["850+", "verified agencies"],
                ["24/7", "support on WhatsApp"],
              ].map(([n, l]) => (
                <div key={l}>
                  <div className="font-display text-[21px] font-extrabold text-ink">{n}</div>
                  <div className="text-[11.5px] leading-tight text-muted">{l}</div>
                </div>
              ))}
            </div>
          </div>
        }
      />

      <Wrap className="mt-[40px]">
        <div className="grid grid-cols-1 gap-[14px] md:grid-cols-3">
          {PILLARS.map((p, i) => (
            <div key={p.title} className="card p-[22px]" data-reveal style={delay(i * 80)}>
              <span className="grid size-[44px] place-items-center rounded-[12px] bg-brand-50 text-brand-600">
                <p.icon className="size-[22px]" strokeWidth={1.8} />
              </span>
              <h2 className="font-display mt-[14px] text-[19px] font-extrabold text-ink">{p.title}</h2>
              <ul className="mt-[10px] space-y-[8px] text-[14px] text-[#3d4b60]">
                {p.points.map((x) => (
                  <li key={x} className="flex gap-[8px]">
                    <span className="mt-[8px] size-[5px] shrink-0 rounded-full bg-brand-500" /> {x}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Wrap>

      <Wrap className="mt-[44px]">
        <SectionHead title="More than property listings" sub="Everything you need to find, check, finance and furnish a property, in one trusted place." />
        <div className="mt-[14px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-3">
          {FEATURES.map((f, i) => (
            <Link key={f.title} href={f.href} className="card hover-lift group flex gap-[14px] p-[18px]" data-reveal style={delay(i * 60)}>
              <span className="grid size-[46px] shrink-0 place-items-center rounded-[13px] bg-[linear-gradient(135deg,#e8f2ff,#d6e8ff)] text-brand-600">
                <f.icon className="size-[22px]" strokeWidth={1.8} />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-[6px] text-[15.5px] font-bold text-ink">
                  {f.title} <ArrowRight className="size-[15px] text-brand-600 opacity-0 transition group-hover:translate-x-[2px] group-hover:opacity-100" />
                </span>
                <span className="mt-[4px] block text-[13.5px] leading-relaxed text-muted">{f.text}</span>
              </span>
            </Link>
          ))}
        </div>
      </Wrap>

      <Wrap className="mt-[44px]">
        <SectionHead title="Six years of building trust" />
        <ol className="relative mt-[18px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 xl:gap-[10px]">
          <span aria-hidden className="absolute top-[9px] right-[8%] left-[8%] hidden h-[2px] bg-[linear-gradient(90deg,#cfe4ff,#1875e5,#cfe4ff)] xl:block" />
          {JOURNEY.map(([y, t], i) => (
            <li key={y} className="relative flex flex-col" data-reveal style={delay(i * 70)}>
              <span className="relative z-10 mx-auto hidden size-[20px] place-items-center rounded-full bg-white ring-2 ring-brand-500 xl:grid">
                <span className={`size-[8px] rounded-full ${i === JOURNEY.length - 1 ? "bg-verified" : "bg-brand-600"}`} />
              </span>
              <div className="card mt-0 flex-1 p-[16px] xl:mt-[14px] xl:text-center">
                <div className="font-display text-[21px] font-extrabold text-brand-600">{y}</div>
                <p className="mt-[4px] text-[13.5px] leading-relaxed text-[#3d4b60]">{t}</p>
              </div>
            </li>
          ))}
        </ol>
      </Wrap>

      <Wrap className="mt-[44px]">
        <div className="card grid grid-cols-1 overflow-hidden md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]" data-reveal>
          <div className="p-[22px] lg:p-[30px]">
            <div className="flex w-fit items-center gap-[7px] rounded-full bg-brand-100/70 px-[11px] py-[4px] text-[12.5px] font-semibold text-brand-700">
              <span className="size-[7px] rounded-full bg-brand-600" /> Visit us
            </div>
            <h2 className="font-display mt-[10px] text-[21px] leading-tight font-extrabold lg:text-[25px] text-ink">Our head office</h2>
            <p className="mt-[10px] text-[14.5px] leading-relaxed text-[#3d4b60]">{CONTACT.address.join(", ")}</p>
            <div className="mt-[14px] space-y-[4px] text-[14px] text-ink">
              {CONTACT.phones.map((p) => (
                <a key={p} href={`tel:${p.replace(/\s/g, "")}`} className="block font-semibold hover:text-brand-600">
                  {p}
                </a>
              ))}
              <a href={`mailto:${CONTACT.email}`} className="block font-semibold hover:text-brand-600">
                {CONTACT.email}
              </a>
            </div>
            <Link href="/contact-us" className="btn-primary mt-[18px] inline-flex h-[44px] items-center gap-[8px] rounded-[11px] px-[18px] text-[14px] font-semibold">
              Get in touch <ArrowRight className="size-[16px]" />
            </Link>
          </div>
          <div className="relative min-h-[220px]">
            <Image src="/img/office-2.jpg" alt="Zamulk office" fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover" />
          </div>
        </div>
      </Wrap>

      <HelpBand />
      <MotionRoot />
    </main>
  );
}
