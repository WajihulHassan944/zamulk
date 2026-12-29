import Link from "next/link";
import { HelpBand, PageHead, SectionHead, Wrap } from "./kit";
import { SocietyCard } from "./SocietyCard";
import { SocietyList } from "./SocietyList";
import { MotionRoot } from "../Motion";
import { dotsOf, societyRows } from "@/lib/browse";
import { getCity, societiesIn } from "@/lib/places";
import { SEARCH_CITIES } from "@/lib/search";

/** Pick a city, pick a society, pick a phase. */
export function SocietiesPage({ city, index }: { city: string; index?: boolean }) {
  const c = getCity(city)!;
  const socs = societiesIn(city);
  return (
    <main className="pb-[30px]">
      <PageHead crumbs={index ? [["Societies"]] : [["Societies", "/societies"], [c.name]]} title={index ? "Societies, city by city" : `Societies in ${c.name}`} sub="See where each society is, who made it, and what it costs to buy or rent there today." />
      <Wrap className="mt-[22px]">
        <SocietyList key={city} rows={societyRows(city)} dots={dotsOf(city)} city={{ slug: city, name: c.name }} cities={SEARCH_CITIES.map((x) => x.slug)} />
      </Wrap>
      {socs.length > 0 && (
        <Wrap className="mt-[48px]">
          <SectionHead title="Societies with a full guide" sub="Approval, plot sizes, prices and a map you can search." />
          <div className="mt-[18px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-3">
            {socs.map((s, i) => (
              <SocietyCard key={s.slug} s={s} i={i} />
            ))}
          </div>
        </Wrap>
      )}
      <Wrap className="mt-[48px]">
        <h2 className="text-[16px] font-semibold text-ink">Societies in other cities</h2>
        <nav aria-label="Cities" className="mt-[10px] flex flex-wrap gap-x-[22px] gap-y-[8px]">
          {SEARCH_CITIES.filter((x) => x.slug !== city).map((x) => (
            <Link key={x.slug} href={`/societies/${x.slug}`} className="text-[14px] text-brand-600 hover:underline">
              {x.name}
            </Link>
          ))}
        </nav>
      </Wrap>
      <HelpBand title="Is a society genuine?" sub="Ask us before you pay a token. We’ll check its approval status and the plot’s documents for you." />
      <MotionRoot />
    </main>
  );
}
