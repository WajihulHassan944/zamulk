import type { Metadata } from "next";
import { InvestmentPlanner } from "@/components/projects/InvestmentPlanner";
import { Wrap } from "@/components/site/kit";
import { MotionRoot } from "@/components/Motion";

export const metadata: Metadata = {
  title: "Plan your investment: by city, society and instalments",
  description: "Choose a city and society, say what you can pay now and each month, and see the plots, homes and new projects it covers.",
  alternates: { canonical: "/projects/plan-your-investment" },
};

export default function Page() {
  return (
    <main className="pb-[56px] lg:pb-[80px]">
      <Wrap className="pt-[24px] lg:pt-[40px]">
        <h1 className="font-display text-[28px] leading-tight font-bold text-ink lg:text-[40px]">Plan your investment</h1>
        <p className="mt-[8px] mb-[20px] text-[15px] text-muted lg:mb-[28px]">Choose the city and society, then what you can pay. We show what it covers.</p>
        <InvestmentPlanner />
      </Wrap>
      <MotionRoot />
    </main>
  );
}
