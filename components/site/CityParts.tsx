import Link from "next/link";
import { Building2, Home, MapPinned } from "lucide-react";
import { SectionHead, Wrap } from "./kit";
import { CITIES, PROPERTY_TYPES, societiesIn, type City, type PropType, type Purpose, societyPath } from "@/lib/places";

export function PopularSearches({ c, type, purpose = "sale" }: { c: City; type?: PropType; purpose?: Purpose }) {
  const t = type ?? PROPERTY_TYPES[0];
  const links: [string, string, "home" | "city" | "society"][] = [
    ...societiesIn(c.slug).map((s) => [`${t.plural} for ${purpose} in ${s.name}`, societyPath(s), "society"] as [string, string, "society"]),
    ...PROPERTY_TYPES.filter((x) => x.slug !== t.slug && (purpose === "sale" || x.rent))
      .slice(0, 6)
      .map((x) => [`${x.plural} for ${purpose} in ${c.name}`, `/${c.slug}/${x.slug}-for-${purpose}`, "home"] as [string, string, "home"]),
    ...CITIES.filter((x) => x.slug !== c.slug)
      .slice(0, 6)
      .map((x) => [`${t.plural} for ${purpose} in ${x.name}`, `/${x.slug}/${t.slug}-for-${purpose}`, "city"] as [string, string, "city"]),
  ].slice(0, 12);
  const ICON = { home: Home, city: Building2, society: MapPinned };
  return (
    <Wrap className="mt-[50px]">
      <SectionHead dash title={`Popular searches in ${c.name}`} />
      <div className="mt-[16px] grid grid-cols-1 gap-[10px] sm:grid-cols-2 lg:grid-cols-4">
        {links.map(([l, h, k]) => {
          const I = ICON[k];
          return (
            <Link key={h + l} href={h} className="group flex items-center gap-[10px] rounded-[12px] border border-line bg-white px-[14px] py-[11px] text-[13.5px] text-ink shadow-[0_2px_10px_-8px_rgb(15_42_82/0.4)] transition hover:border-brand-300 hover:text-brand-700">
              <I className="size-[16px] shrink-0 text-brand-600" strokeWidth={1.7} />
              <span className="truncate">{l}</span>
            </Link>
          );
        })}
      </div>
    </Wrap>
  );
}
