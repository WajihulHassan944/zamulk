import type { Metadata } from "next";
import { Developers } from "@/components/site/Developers";
import { MotionRoot } from "@/components/Motion";
import { HelpBand, PageHead, Wrap } from "@/components/site/kit";
import { slugify } from "@/lib/areas";
import { BUILDERS, type Builder } from "@/lib/builders";
import { cityShots, makerShots, type Shot } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Property developers in Pakistan: societies and projects",
  description: "Who made each housing society and who is building new projects: Bahria Town, DHA, CDA, Citi Housing and more, with their phases and payment plans.",
  alternates: { canonical: "/developers" },
};

/** Two photos: places it made, or its projects with the city they are in. */
function shotsOf(b: Builder): [Shot, Shot] {
  const own = makerShots(b.slug);
  if (own) return [own[0], own[1]];
  const mine = b.projects.map((p): Shot => ({ src: p.img }));
  const near = cityShots(slugify(b.cities[0]));
  return [mine[0], mine[1] ?? near[b.name.length % near.length]];
}

export default function Page() {
  const cards = BUILDERS.map((b) => ({ slug: b.slug, name: b.name, full: b.full, kind: b.kind, cities: b.cities, societies: b.societies.length, projects: b.projects.length, shots: shotsOf(b) }));
  return (
    <main className="pb-[30px]">
      <PageHead crumbs={[["Developers"]]} title="Developers" sub="See who made a society, every phase they have, and what they are building now." />
      <Wrap className="mt-[22px]">
        <Developers cards={cards} />
      </Wrap>
      <HelpBand title="Are you a developer?" sub="List your societies and projects, share payment plans and get enquiries in one place." />
      <MotionRoot />
    </main>
  );
}
