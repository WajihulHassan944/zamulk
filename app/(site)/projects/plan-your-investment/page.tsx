import type { Metadata } from "next";
import { InvestmentPlanner } from "@/components/projects/InvestmentPlanner";
import { HelpBand, PageHero } from "@/components/site/kit";
import { MotionRoot } from "@/components/Motion";

export const metadata: Metadata = {
  title: "Plan your investment: projects that fit your budget and installments",
  description: "Tell us your budget, down payment and monthly installment. Zamulk shows approved projects in Islamabad, Rawalpindi and Lahore that match, or takes your offer to the developer within 24 hours.",
  alternates: { canonical: "/projects/plan-your-investment" },
};

export default function Page() {
  return (
    <main className="pb-[30px]">
      <PageHero
        compact
        crumbs={[["Projects", "/projects"], ["Plan your investment"]]}
        eyebrow="Investment advisor"
        title="Plan your investment,"
        accent="the honest way."
        sub="Start from what you can pay, not from a brochure. We match you with approved projects that fit at least 70% of your plan."
      />
      <div className="relative z-10 -mt-[8px]">
        <InvestmentPlanner />
      </div>
      <HelpBand title="Rather talk it through?" sub="Ayesha and the advisory team reply on WhatsApp within 15 minutes, 9am to 9pm." />
      <MotionRoot />
    </main>
  );
}
