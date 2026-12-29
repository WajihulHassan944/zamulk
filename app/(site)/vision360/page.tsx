import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { MotionRoot } from "@/components/Motion";
import { TourForm } from "@/components/site/TourForm";
import { Tours } from "@/components/site/Tours";
import { Icon, PageHead, SectionHead, Wrap } from "@/components/site/kit";
import { VISION360 } from "@/lib/market";

export const metadata: Metadata = {
  title: "360° tours of societies, homes and places in Pakistan",
  description: "Walk through Park View City, Citi Housing Gujranwala, farmhouses, museums and more in 360°, and ask Zamulk to film your own place.",
  alternates: { canonical: "/vision360" },
};

const STEPS = [
  ["Tell us about the place", "Fill in the short form. We reply with a price and a day."],
  ["We film it", "One visit for most homes. A society takes longer."],
  ["Share one link", "Your tour opens on any phone, and sits on your Zamulk listing."],
];

export default function Page() {
  return (
    <main className="pb-[44px] lg:pb-[64px]">
      <PageHead crumbs={[["360° tours"]]} title="Walk around before you visit" sub="Tours made by Zamulk. Press play, then drag to look around." />
      <Wrap className="mt-[20px]">
        <Tours />
      </Wrap>

      <Wrap className="sec-gap">
        <div id="make" className="grid scroll-mt-[100px] items-start gap-[26px] rounded-[20px] border border-line p-[18px] sm:p-[28px] lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-[52px] lg:p-[40px]">
          <div>
            <h2 className="font-display text-[24px] leading-tight font-bold text-ink lg:text-[30px]">Want a 360° tour of your place?</h2>
            <ol className="mt-[20px] space-y-[16px]">
              {STEPS.map(([t, s], i) => (
                <li key={t} className="flex gap-[13px]">
                  <span className="grid size-[32px] shrink-0 place-items-center rounded-full bg-brand-50 text-[14px] font-semibold text-brand-700">{i + 1}</span>
                  <span>
                    <span className="block text-[15px] font-semibold text-ink">{t}</span>
                    <span className="mt-[2px] block text-[14px] leading-relaxed text-muted">{s}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <TourForm />
        </div>
      </Wrap>

      <Wrap className="sec-gap">
        <SectionHead title="We also make" />
        <ul className="mt-[16px] grid grid-cols-1 gap-[10px] sm:grid-cols-2 lg:grid-cols-3">
          {VISION360.map((v) => (
            <li key={v.slug}>
              <Link href={`/vision360/${v.slug}`} className="group flex items-center gap-[13px] rounded-[14px] border border-line px-[15px] py-[13px] transition hover:border-brand-400">
                <Icon name={v.icon} className="size-[21px] shrink-0 text-brand-600" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14.5px] font-semibold text-ink group-hover:text-brand-700">{v.title}</span>
                  <span className="block truncate text-[13px] text-muted">{v.tagline}</span>
                </span>
                <ChevronRight className="size-[16px] shrink-0 text-ink/45" />
              </Link>
            </li>
          ))}
        </ul>
      </Wrap>
      <MotionRoot />
    </main>
  );
}
