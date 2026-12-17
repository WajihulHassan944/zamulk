import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Calculator } from "@/components/home/Calculators";
import { TONE } from "@/components/home/tones";
import { MotionRoot } from "@/components/Motion";
import { HelpBand, PageHero, SectionHead, Wrap } from "@/components/site/kit";
import { CALCULATORS, getCalculator, type CalcId } from "@/lib/calculators";

export function calculatorMetadata(id: CalcId): Metadata {
  const c = getCalculator(id);
  return { title: c.metaTitle, description: c.metaDescription, alternates: { canonical: c.href } };
}

/** One layout for all four calculators: the calculator, what it is based on, then the other three. */
export function CalculatorPage({ id }: { id: CalcId }) {
  const c = getCalculator(id);
  return (
    <main className="pb-[30px]">
      <PageHero compact photo={c.photo} crumbs={[["Tools", "/#tools"], [c.title]]} eyebrow="Free calculator" title={c.heading[0]} accent={c.heading[1]} sub={c.intro} />

      <Wrap className="relative z-10 mt-[22px]">
        <div className="overflow-hidden rounded-[22px] bg-white ring-1 ring-line" data-reveal>
          <Calculator id={id} />
        </div>
        <p className="mt-[12px] text-[12.5px] leading-snug text-muted">{c.note}</p>
      </Wrap>

      <Wrap className="mt-[40px]">
        <SectionHead title="How it’s worked out" />
        <dl className="mt-[14px] border-t border-line" data-reveal>
          {c.basis.map(([label, detail]) => (
            <div key={label} className="grid gap-[3px] border-b border-line py-[14px] md:grid-cols-[280px_1fr] md:gap-[24px]">
              <dt className="text-[14px] font-medium text-ink">{label}</dt>
              <dd className="text-[14px] leading-relaxed text-muted">{detail}</dd>
            </div>
          ))}
        </dl>
      </Wrap>

      <Wrap className="mt-[40px]">
        <SectionHead title="Other calculators" />
        <div className="mt-[14px] grid grid-cols-1 gap-[12px] md:grid-cols-3">
          {CALCULATORS.filter((o) => o.id !== id).map(({ href, title, sub, icon: Icon, tone }, i) => (
            <Link key={href} href={href} className="card hover-lift group flex items-center gap-[14px] p-[16px]" data-reveal style={{ transitionDelay: `${i * 60}ms` }}>
              <span className={`grid size-[60px] shrink-0 place-items-center rounded-[16px] ${TONE[tone].bg}`}>
                <span className="block size-[34px]">
                  <Icon dark={TONE[tone].dark} light={TONE[tone].light} />
                </span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-medium text-ink group-hover:text-brand-700">{title}</span>
                <span className="mt-[2px] block text-[13px] leading-snug text-muted">{sub}</span>
              </span>
              <ArrowRight className="size-[17px] shrink-0 text-brand-600" />
            </Link>
          ))}
        </div>
      </Wrap>

      <HelpBand title="Want someone to check the numbers?" sub="Send us the property on WhatsApp and our team will go through the costs with you." />
      <MotionRoot />
    </main>
  );
}
