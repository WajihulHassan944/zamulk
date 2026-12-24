import type { Metadata } from "next";
import { InvestmentPlanner } from "@/components/projects/InvestmentPlanner";
import { Wrap } from "@/components/site/kit";
import { MotionRoot } from "@/components/Motion";

export const metadata: Metadata = {
  title: "Plan your investment: projects that fit your budget and installments",
  description: "Tell us your budget, down payment and monthly installment. Zamulk shows approved projects in Islamabad, Rawalpindi and Lahore that you can afford.",
  alternates: { canonical: "/projects/plan-your-investment" },
};

export default function Page() {
  return (
    <main className="pb-[56px] lg:pb-[80px]">
      <Wrap className="pt-[24px] lg:pt-[40px]">
        <h1 className="font-display text-[28px] leading-tight font-bold text-ink lg:text-[40px]">Plan your investment</h1>
        <p className="mt-[8px] mb-[20px] text-[15px] text-muted lg:mb-[28px]">Tell us what you can pay. We show the approved projects it covers.</p>
        <InvestmentPlanner />
      </Wrap>
      <MotionRoot />
    </main>
  );
}
