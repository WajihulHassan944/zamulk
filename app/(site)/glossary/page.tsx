import type { Metadata } from "next";
import { Glossary } from "@/components/site/Glossary";
import { HelpBand, PageHero, Wrap } from "@/components/site/kit";
import { MotionRoot } from "@/components/Motion";
import { GLOSSARY } from "@/lib/content";

export const metadata: Metadata = {
  title: "Real estate glossary: property terms in Pakistan",
  description: "Plain-English meanings of Pakistani property terms: Marla, Kanal, NOC, allotment, file, fard, intiqal, token money and more.",
  alternates: { canonical: "/glossary" },
};

export default function Page() {
  return (
    <main className="pb-[30px]">
      <PageHero compact crumbs={[["Glossary"]]} eyebrow="Learn the language" title="Real estate glossary" sub="The words you’ll hear from agents, societies and lawyers, explained in plain English." />
      <Wrap narrow className="mt-[30px]">
        <Glossary items={GLOSSARY} />
      </Wrap>
      <HelpBand />
      <MotionRoot />
    </main>
  );
}
