import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, ClipboardList, FileSearch, Send, Users } from "lucide-react";
import { Assessment } from "@/components/site/Assessment";
import { HelpBand, PageHero, RelatedTools, SectionHead, Wrap } from "@/components/site/kit";
import { MotionRoot } from "@/components/Motion";
import { delay } from "@/components/motion-utils";
import { byPurpose, formatPKR } from "@/lib/listings";

export const metadata: Metadata = {
  title: "Free property price assessment",
  description: "Find out what your property is worth. Instant estimate online, and a detailed market-based assessment with comparable deals within 24 working hours.",
  alternates: { canonical: "/property-assessment" },
};

const STEPS = [
  [ClipboardList, "Describe the property", "City, society, type, size and condition. It takes under a minute."],
  [FileSearch, "We pull comparable deals", "Recent sales and asking prices for the same size, block and condition."],
  [Send, "Get your report", "An analyst sends a detailed assessment within 24 working hours, free."],
] as const;

export default function Page() {
  // recent comparable deals our analysts track (sale listings, newest first)
  const comps = byPurpose("buy")
    .filter((l) => l.marla)
    .sort((a, b) => a.confirmedHours - b.confirmedHours)
    .slice(0, 6);

  return (
    <main className="pb-[30px]">
      <PageHero compact photo="/img/hero-villa.jpg" crumbs={[["Tools", "/site-map"], ["Price assessment"]]} eyebrow="Free tool" title="What is your property" accent="really worth?" sub="An instant estimate from recent deals in the same society, then a detailed assessment from our analysts within 24 working hours.">
        <div className="flex flex-wrap gap-x-[18px] gap-y-[8px] text-[13px] font-semibold text-ink/80">
          {["Market-based", "No sign-up", "Works from abroad"].map((t) => (
            <span key={t} className="flex items-center gap-[6px]">
              <BadgeCheck className="size-[16px] text-verified" /> {t}
            </span>
          ))}
        </div>
      </PageHero>

      <Wrap className="relative z-10 mt-[22px]">
        <Assessment />
      </Wrap>

      <Wrap className="mt-[40px]">
        <SectionHead title="Recent comparable deals" sub="A sample of the deals our analysts compare against. Your report lists the ones closest to your property." />
        <div className="card mt-[14px] overflow-x-auto" data-reveal>
          <table className="w-full min-w-[720px] text-left text-[14px] tabular-nums">
            <thead>
              <tr className="bg-[#f1f6fd] text-[13px] text-muted">
                <th className="px-[16px] py-[10px] font-semibold">Property</th>
                <th className="px-[16px] py-[10px] font-semibold">Location</th>
                <th className="px-[16px] py-[10px] font-semibold">Size</th>
                <th className="px-[16px] py-[10px] text-right font-semibold">Price</th>
                <th className="px-[16px] py-[10px] text-right font-semibold">Per Marla</th>
              </tr>
            </thead>
            <tbody>
              {comps.map((l) => (
                <tr key={l.id} className="border-t border-line transition hover:bg-[#f8fbff]">
                  <td className="px-[16px] py-[10px]">
                    <Link href={`/property/${l.id}`} className="flex items-center gap-[12px] font-semibold text-ink hover:text-brand-700">
                      <Image src={l.img} alt="" width={56} height={40} className="h-[40px] w-[56px] shrink-0 rounded-[8px] object-cover" />
                      <span className="line-clamp-1">{l.title}</span>
                    </Link>
                  </td>
                  <td className="px-[16px] py-[10px] text-[13.5px] whitespace-nowrap text-muted">
                    {l.block}, {l.society}
                  </td>
                  <td className="px-[16px] py-[10px] whitespace-nowrap text-ink">{l.area}</td>
                  <td className="px-[16px] py-[10px] text-right font-bold whitespace-nowrap text-ink">{formatPKR(l.price, { short: true })}</td>
                  <td className="px-[16px] py-[10px] text-right whitespace-nowrap text-ink">{formatPKR(l.price / (l.marla || 1), { short: true })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Wrap>

      <Wrap className="mt-[40px]">
        <SectionHead title="How the assessment works" />
        <ol className="mt-[14px] grid grid-cols-1 gap-[12px] md:grid-cols-3">
          {STEPS.map(([I, t, d], i) => (
            <li key={t} className="card relative flex gap-[14px] p-[18px]" data-reveal style={delay(i * 70)}>
              <span className="relative grid size-[46px] shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600">
                <I className="size-[21px]" strokeWidth={1.8} />
                <span className="absolute -top-[4px] -right-[4px] grid size-[20px] place-items-center rounded-full bg-brand-600 text-[11px] font-bold text-white ring-2 ring-white">{i + 1}</span>
              </span>
              <span>
                <span className="block text-[15px] font-bold text-ink">{t}</span>
                <span className="mt-[3px] block text-[13.5px] leading-relaxed text-muted">{d}</span>
              </span>
            </li>
          ))}
        </ol>
        <div className="mt-[12px] flex flex-wrap items-center gap-[10px] rounded-[14px] bg-white px-[16px] py-[12px] text-[13.5px] text-muted ring-1 ring-line" data-reveal>
          <Users className="size-[17px] text-brand-600" /> Your report also lists verified local agents you can visit or call. Your details are never shared without your permission.
        </div>
      </Wrap>

      <RelatedTools current="/property-assessment" />
      <HelpBand title="Want a second opinion?" sub="Talk to an analyst on WhatsApp about your property’s value, before you list or make an offer." />
      <MotionRoot />
    </main>
  );
}
