import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, MessageCircle, MessagesSquare, Search, ShieldCheck, Star, Users } from "lucide-react";
import { HelpBand, Icon, PageHero, SectionHead, Steps, TrustStrip, Wrap } from "@/components/site/kit";
import { BusinessCard } from "@/components/site/Market";
import { DirectorySearch, type Dest } from "@/components/site/DirectoryParts";
import { MotionRoot } from "@/components/Motion";
import { delay } from "@/components/motion-utils";
import { BIZ_META, BUSINESSES, PRODUCT_CATS, PRODUCTS, PROVIDERS, SERVICE_CATS, type BizKind } from "@/lib/market";

export const metadata: Metadata = {
  title: "Business directory: hotels, hostels, halls and property services",
  description: "Find hotels, hostels, marriage halls, builders, banks and home suppliers near the societies you’re considering.",
  alternates: { canonical: "/business-directory" },
};

const MORE = [
  ["Property services", "/services", "Wrench", "Banks, builders, insurers, maintenance", PROVIDERS.filter((p) => SERVICE_CATS.some((c) => c.slug === p.cat)).length],
  ["Home & construction products", "/products", "Hammer", "Materials, furniture, appliances, solar", PRODUCTS.length],
  ["Partner network", "/networks", "ShieldCheck", "Member pricing from trusted partners", PRODUCTS.length + PROVIDERS.length],
] as const;

const TRUST = [
  [BadgeCheck, "Verified", "Every business checked by us"],
  [Star, "4.6 average", "From Zamulk user reviews"],
  [MessageCircle, "Free to contact", "Straight to WhatsApp"],
  [ShieldCheck, "Member pricing", "On many partner offers"],
] as const;

const STEPS = [
  [Search, "Tell us what you need", "Search or pick a category. Every business is verified before it’s listed."],
  [Users, "Compare verified options", "Ratings from Zamulk users, prices and locations, side by side."],
  [MessagesSquare, "Book on WhatsApp", "Talk to the business directly. We step in if anything goes wrong."],
] as const;

export default function Page() {
  const kinds = Object.keys(BIZ_META) as BizKind[];
  const dests: Dest[] = [
    ...kinds.map((k) => ({ label: BIZ_META[k].title, href: `/${k}`, words: `${BIZ_META[k].sub} ${k === "marriage-halls" ? "wedding banquet marquee hall venue" : k === "hotels" ? "hotel stay room night" : "hostel student"}` })),
    ...SERVICE_CATS.map((c) => ({ label: c.label, href: `/services/${c.slug}`, words: `${c.blurb} ${PROVIDERS.filter((p) => p.cat === c.slug).map((p) => `${p.name} ${p.tagline}`).join(" ")}` })),
    ...PRODUCT_CATS.map((c) => ({ label: c.label, href: `/products/${c.slug}`, words: `${c.blurb} ${PRODUCTS.filter((p) => p.cat === c.slug).map((p) => p.name).join(" ")}` })),
  ];
  const tiles = [...kinds.map((k) => [BIZ_META[k].title, `/${k}`, BIZ_META[k].icon, BIZ_META[k].sub, BUSINESSES.filter((b) => b.kind === k).length] as const), ...MORE];

  return (
    <main className="pb-[30px]">
      <PageHero compact photo="/img/locality-lahore.jpg" crumbs={[["Business directory"]]} eyebrow="Directory" title="Everything around" accent="your next home" sub="Stay, celebrate and get things done: verified businesses near the societies you’re visiting.">
        <DirectorySearch dests={dests} placeholder="Search hotels, halls, builders, solar…" popular={["Marriage hall", "Hotel", "Contractor", "Solar"]} />
      </PageHero>
      <Wrap className="relative z-10 mt-[22px]">
        <TrustStrip items={TRUST} />
      </Wrap>
      <Wrap className="mt-[40px]">
        <SectionHead title="Browse the directory" />
        <div className="mt-[14px] grid grid-cols-1 gap-[12px] sm:grid-cols-2 lg:grid-cols-3">
          {tiles.map(([t, h, ic, d, n], i) => (
            <Link key={h} href={h} className="card hover-lift group flex items-center gap-[14px] p-[16px]" data-reveal style={delay(i * 50)}>
              <span className="grid size-[52px] shrink-0 place-items-center rounded-[15px] bg-[linear-gradient(135deg,#e8f2ff,#cfe4ff)] text-brand-600 shadow-[inset_0_-6px_14px_rgb(24_117_229/0.1)] transition group-hover:scale-105">
                <Icon name={ic} className="size-[24px]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-bold text-ink group-hover:text-brand-700">{t}</span>
                <span className="mt-[1px] block text-[13px] leading-snug text-muted">{d}</span>
                <span className="mt-[4px] block text-[12.5px] font-semibold text-brand-700">{n} verified</span>
              </span>
              <span className="grid size-[32px] shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white">
                <ArrowRight className="size-[15px]" />
              </span>
            </Link>
          ))}
        </div>
      </Wrap>
      <Wrap className="mt-[40px]">
        <SectionHead title="Popular this month" />
        <div className="mt-[14px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-3">
          {BUSINESSES.slice(0, 6).map((b, i) => (
            <BusinessCard key={b.id} b={b} i={i} />
          ))}
        </div>
      </Wrap>
      <Wrap className="mt-[40px]">
        <SectionHead title="How it works" />
        <div className="mt-[14px]">
          <Steps steps={STEPS} />
        </div>
      </Wrap>
      <HelpBand title="List your business on Zamulk" sub="Free listing, WhatsApp enquiries and a verified badge after a quick check." />
      <MotionRoot />
    </main>
  );
}
