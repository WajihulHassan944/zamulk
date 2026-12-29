import type { Metadata } from "next";
import { Assessment } from "@/components/site/Assessment";
import { RelatedTools, Wrap } from "@/components/site/kit";
import { MotionRoot } from "@/components/Motion";
import { RATED_LISTINGS } from "@/lib/rates";

export const metadata: Metadata = {
  title: "Free property price check",
  description: "Find out what your house or plot is worth in Islamabad, Rawalpindi, Lahore, Karachi or Faisalabad. An instant answer from Zamulk listings, with similar properties on sale now.",
  alternates: { canonical: "/property-assessment" },
};

const STEPS = [
  ["We read our listings", `${RATED_LISTINGS.toLocaleString("en-US")} asking prices from Zamulk, sorted by city, society and type.`],
  ["We take the middle price", "Very high and very low prices don’t count, so one odd listing can’t change the answer."],
  ["We adjust for yours", "Size, possession, balloting, age, road and more. You see how much each one adds or takes off."],
];

export default function Page() {
  return (
    <main className="pb-[30px]">
      <Wrap className="pt-[24px] lg:pt-[40px]">
        <h1 className="font-display text-[28px] leading-tight font-bold text-ink lg:text-[40px]">What is your property worth?</h1>
        <p className="mt-[8px] mb-[20px] text-[15px] text-muted lg:mb-[28px]">Tell us about possession, age, road and more, and see the price change as you go. Free, no sign-up.</p>
        <Assessment />

        <h2 className="font-display mt-[40px] text-[21px] font-bold text-ink lg:mt-[56px] lg:text-[25px]">How it works</h2>
        <ol className="mt-[14px] grid gap-[18px] sm:grid-cols-3 lg:gap-[36px]">
          {STEPS.map(([t, sub], i) => (
            <li key={t} className="flex gap-[14px]">
              <span className="grid size-[34px] shrink-0 place-items-center rounded-full bg-brand-50 text-[14px] font-semibold text-brand-700">{i + 1}</span>
              <span>
                <span className="block text-[15.5px] font-semibold text-ink">{t}</span>
                <span className="mt-[3px] block text-[14px] leading-relaxed text-muted">{sub}</span>
              </span>
            </li>
          ))}
        </ol>
      </Wrap>
      <RelatedTools current="/property-assessment" />
      <MotionRoot />
    </main>
  );
}
