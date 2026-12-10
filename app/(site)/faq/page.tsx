import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Calculator, MessagesSquare } from "lucide-react";
import { HelpCentre } from "@/components/site/HelpCentre";
import { HelpBand, PageHero, Wrap } from "@/components/site/kit";
import { MotionRoot } from "@/components/Motion";
import { FAQS } from "@/lib/content";

export const metadata: Metadata = {
  title: "Frequently asked questions",
  description: "Answers about searching, verified listings, agents, price assessment, listing your property and your Zamulk account.",
  alternates: { canonical: "/faq" },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

export default function FaqPage() {
  return (
    <main className="pb-[30px]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c") }} />
      <PageHero
        compact
        crumbs={[["FAQ"]]}
        eyebrow="Help centre"
        title="Questions," accent="answered"
        sub="Everything people usually ask about finding, checking and listing property on Zamulk. Can’t find yours? We’re one message away."
        aside={
          <div className="grid grid-cols-1 gap-[10px] sm:grid-cols-3 lg:grid-cols-1">
            {[
              [BookOpen, "Real estate glossary", "Marla, NOC, fard and more", "/glossary"],
              [Calculator, "Area calculator", "Marla, Kanal, sq ft and acres", "/calculate-area"],
              [MessagesSquare, "Community forum", "Ask people who’ve done it", "/forum"],
            ].map(([I, t, s, h]) => {
              const Ico = I as typeof BookOpen;
              return (
                <Link key={t as string} href={h as string} className="card hover-lift flex items-center gap-[12px] p-[14px]">
                  <span className="grid size-[42px] shrink-0 place-items-center rounded-[12px] bg-brand-50 text-brand-600">
                    <Ico className="size-[20px]" strokeWidth={1.8} />
                  </span>
                  <span>
                    <span className="block text-[14.5px] font-bold text-ink">{t as string}</span>
                    <span className="block text-[12.5px] text-muted">{s as string}</span>
                  </span>
                </Link>
              );
            })}
          </div>
        }
      />
      <Wrap className="mt-[30px]">
        <HelpCentre items={FAQS} />
      </Wrap>
      <HelpBand title="Still have a question?" />
      <MotionRoot />
    </main>
  );
}
