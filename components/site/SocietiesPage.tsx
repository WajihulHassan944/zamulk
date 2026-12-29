import Link from "next/link";
import { HelpBand, PageHead, SectionHead, Wrap } from "./kit";
import { SocietyCard } from "./SocietyCard";
import { SocietyList } from "./SocietyList";
import { MotionRoot } from "../Motion";
import { societyRows } from "@/lib/browse";
import { getCity, societiesIn } from "@/lib/places";
import { SEARCH_CITIES } from "@/lib/search";

/** Pick a city, pick a society, pick a phase. */
export function SocietiesPage({ city, index }: { city: string; index?: boolean }) {
  const c = getCity(city)!;
  const socs = societiesIn(city);
  return (
    <main className="pb-[30px]">
      <PageHead crumbs={index ? [["Societies"]] : [["Societies", "/societies"], [c.name]]} title={index ? "Societies, city by city" : `Societies in ${c.name}`} sub="Tap a society to open its phases. Each one shows who made it and how many homes it has today." />
      <Wrap className="mt-[22px]">
        <nav aria-label="Cities" className="swipe-row -mx-[18px] flex gap-[22px] overflow-x-auto border-b border-line px-[18px] sm:mx-0 sm:px-0">
          {SEARCH_CITIES.map((x) => (
            <Link key={x.slug} href={`/societies/${x.slug}`} scroll={false} aria-current={x.slug === city ? "page" : undefined} className={`-mb-px shrink-0 border-b-2 pb-[11px] text-[14.5px] whitespace-nowrap ${x.slug === city ? "border-brand-600 font-semibold text-ink" : "border-transparent text-muted hover:text-ink"}`}>
              {x.name}
            </Link>
          ))}
        </nav>
        {index && <h2 className="font-display mt-[24px] text-[21px] font-bold text-ink lg:text-[25px]">{c.name}</h2>}
        <div className="mt-[18px]">
          <SocietyList key={city} rows={societyRows(city)} city={c.name} />
        </div>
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
      <HelpBand title="Is a society genuine?" sub="Ask us before you pay a token. We’ll check its approval status and the plot’s documents for you." />
      <MotionRoot />
    </main>
  );
}
