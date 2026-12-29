import type { Metadata } from "next";
import Link from "next/link";
import { Assessment } from "@/components/site/Assessment";
import { Wrap } from "@/components/site/kit";
import { MotionRoot } from "@/components/Motion";
import { RATED_LISTINGS } from "@/lib/rates";

export const metadata: Metadata = {
  title: "Free property price check",
  description: "Find out what your house or plot is worth in Islamabad, Rawalpindi, Lahore, Karachi or Faisalabad. An instant answer from Zamulk listings, with similar properties on sale now.",
  alternates: { canonical: "/property-assessment" },
};

const STEPS = [
  ["We read our listings", `${RATED_LISTINGS.toLocaleString("en-US")} asking prices, sorted by city, society and type.`],
  ["We take the middle price", "One very high or very low listing can’t change the answer."],
  ["We adjust for yours", "Each answer adds or takes off a few percent, and you see how much."],
];
const TOOLS = [["Area calculator", "/calculate-area"], ["Measure a plot on the map", "/calculate-area-on-maps"], ["Property words explained", "/glossary"]];

export default function Page() {
  return (
    <main className="pb-[30px]">
      <Wrap className="pt-[24px] lg:pt-[40px]">
        <h1 className="font-display text-[28px] leading-tight font-bold text-ink lg:text-[40px]">What is your property worth?</h1>
        <p className="mt-[8px] mb-[20px] text-[15px] text-muted lg:mb-[28px]">Answer one question at a time and watch the price change. Free, no sign-up.</p>
        <Assessment />

        <section className="mt-[40px] border-t border-line pt-[28px] lg:mt-[60px] lg:pt-[36px]" aria-label="How we work it out">
          <h2 className="font-display text-[21px] font-bold text-ink lg:text-[25px]">How we work it out</h2>
          <ol className="mt-[14px] grid gap-[14px] sm:grid-cols-3 sm:gap-[36px]">
            {STEPS.map(([t, sub]) => (
              <li key={t} className="text-[14px] leading-relaxed text-muted">
                <b className="block text-[15px] font-semibold text-ink">{t}</b>
                {sub}
              </li>
            ))}
          </ol>
          <p className="mt-[26px] flex flex-wrap gap-x-[24px] gap-y-[8px] text-[14px] text-muted">
            You may also need
            {TOOLS.map(([t, href]) => (
              <Link key={href} href={href} className="font-medium text-brand-600 hover:underline">
                {t}
              </Link>
            ))}
          </p>
        </section>
      </Wrap>
      <MotionRoot />
    </main>
  );
}
