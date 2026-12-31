"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { PencilLine } from "lucide-react";
import { useMemo, useState } from "react";
import type { Area } from "@/lib/areas";
import { areaBox, outlineOf, spotOf } from "@/lib/geo";
import { formatPKR, type Listing, type Purpose } from "@/lib/listings";
import { EMPTY, mapHref, search } from "@/lib/search";
import { MapCard } from "./MapCard";
import { StreetMap, type Mark } from "./StreetMap";

/** One society on the street map with what is for sale or rent in it. The full map search is a tap away. */
export function SocietyMap({ area }: { area: Area }) {
  const router = useRouter();
  const [purpose, setPurpose] = useState<Purpose>("buy");
  const [on, setOn] = useState<string | null>(null);
  const place = { city: area.city, area: area.slug };
  const list = useMemo(() => search(purpose, { ...EMPTY, city: area.city, area: area.slug }), [purpose, area]);
  const marks = useMemo(
    () => list.map((l: Listing): Mark => ({ id: l.id, at: spotOf(l), text: formatPKR(l.price, { short: true }), look: l.verified ? "verified" : "unverified", title: `${formatPKR(l.price)}, ${l.title}${l.verified ? "" : ", not verified"}` })),
    [list],
  );
  const view = useMemo(() => ({ key: area.slug, box: areaBox(area), maxZoom: 16 }), [area]);
  const picked = list.find((l) => l.id === on);
  const cards = picked ? [picked, ...list.filter((l) => l !== picked)] : list;

  return (
    <div className="grid grid-cols-1 gap-[14px] lg:h-[540px] lg:grid-cols-[minmax(0,1fr)_390px]">
      <div className="relative">
        <StreetMap label={`Map of ${area.name}`} view={view} marks={marks} on={on} onMark={setOn} outline={outlineOf(area)} polite pad={{ top: 74 }} className="h-[420px] w-full rounded-[18px] border border-line lg:h-full" />
        <Link href={mapHref(purpose, place, true)} className="btn-primary absolute top-[14px] left-[14px] z-[4] flex h-[42px] items-center gap-[8px] rounded-full px-[17px] text-[14px] font-semibold shadow-float">
          <PencilLine className="size-[16px]" /> Draw on map
        </Link>
      </div>
      <div className="flex min-h-0 flex-col">
        <div role="group" aria-label="Buy or rent" className="flex shrink-0 gap-[8px]">
          {(["buy", "rent"] as const).map((p) => (
            <button key={p} type="button" aria-pressed={purpose === p} onClick={() => (setPurpose(p), setOn(null))} className={`h-[38px] rounded-full border px-[17px] text-[13.5px] transition ${purpose === p ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-line text-ink hover:border-brand-400"}`}>
              {p === "buy" ? "For sale" : "For rent"}
            </button>
          ))}
        </div>
        <div className="mt-[12px] space-y-[10px] lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:pr-[6px]">
          {cards.slice(0, 12).map((l, i) => (
            <div key={l.id} className={i > 2 ? "max-lg:hidden" : ""}>
              <MapCard l={l} on={l.id === on} onHover={setOn} />
            </div>
          ))}
        </div>
        <button type="button" onClick={() => router.push(mapHref(purpose, place))} className="mt-[12px] h-[44px] shrink-0 rounded-[11px] border border-brand-600 text-[14px] font-semibold text-brand-600 transition hover:bg-brand-600 hover:text-white">
          See all {list.length} on the map
        </button>
      </div>
    </div>
  );
}
