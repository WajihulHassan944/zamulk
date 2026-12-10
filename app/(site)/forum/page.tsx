import type { Metadata } from "next";
import { ForumBoard } from "@/components/site/Forum";
import { HelpBand, PageHero, Wrap } from "@/components/site/kit";
import { MotionRoot } from "@/components/Motion";

export const metadata: Metadata = {
  title: "Property forum: ask agents, lawyers and owners",
  description: "Ask questions about buying, renting, documents, construction and investing in Pakistan. Answers from verified agents, lawyers and owners.",
  alternates: { canonical: "/forum" },
};

export default function Page() {
  return (
    <main className="pb-[30px]">
      <PageHero compact crumbs={[["Forum"]]} eyebrow="Community" title="Ask people who’ve" accent="done it before." sub="Real questions answered by verified agents, property lawyers and owners. Free, friendly and focused on property in Pakistan." />
      <Wrap className="mt-[30px]">
        <ForumBoard />
      </Wrap>
      <HelpBand />
      <MotionRoot />
    </main>
  );
}
