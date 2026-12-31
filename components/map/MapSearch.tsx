"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronRight, ChevronUp, Hand, PencilLine, X } from "lucide-react";
import { Suspense, startTransition, useCallback, useMemo, useState } from "react";
import { AREAS } from "@/lib/areas";
import { areaBox, boxOf, inside, outlineOf, readRing, spotOf, tidy, writeRing, type Box, type Pt, type Ring } from "@/lib/geo";
import { formatPKR, type Listing, type Purpose } from "@/lib/listings";
import { familyWith, shortName } from "@/lib/makers";
import { useLocations } from "@/lib/locations";
import { EMPTY, SEARCH_CITIES, active, carry, closestTo, countBy, hasHomes, phasesOf, placeAt, readQuery, search, titleOf, writeQuery, type Query } from "@/lib/search";
import { TOWNS, townOf } from "@/lib/towns";
import { FilterButtons, FiltersButton } from "../search/Filters";
import { LocationBox } from "../search/LocationBox";
import { BuyOrRent } from "../search/SearchResults";
import { MapCard } from "./MapCard";
import { StreetMap, type Mark } from "./StreetMap";

/** Cities in north Punjab sit too close for their labels at country size. */
const SHIFT: Record<string, [number, number]> = { peshawar: [-50, -4], murree: [52, -20], islamabad: [68, 6], rawalpindi: [-62, 14], jhelum: [50, 10], sialkot: [52, 14], gujranwala: [-60, 10], lahore: [48, 18], faisalabad: [-60, 10], okara: [40, 22], multan: [-20, 8] };

/** Past this zoom the streets are readable, so homes show even before a society is picked. */
const STREETS = 13.4;
const MOST_PINS = 140;
const LIST_PAGE = 30;

const COUNTRY: Box = [[60.9, 23.6], [79.4, 37.1]];
const around = (at: { lat: number; lng: number }, d: number): Box => [[at.lng - d, at.lat - d], [at.lng + d, at.lat + d]];
const cityBox = (city: string): Box => (hasHomes(city) ? boxOf(AREAS.filter((a) => a.city === city).map((a) => [a.lng, a.lat] as Pt)) : around(townOf(city)!, 0.06));
const middle = ([[w, s], [e, n]]: Box): Pt => [(w + e) / 2, (s + n) / 2];
/** Cities with homes carry a label with a number; every other town is a dot with its name. */
const OTHER_TOWNS = TOWNS.filter((t) => !hasHomes(t.slug));
const hrefOf = (purpose: Purpose, q: Partial<Query>, ring: Ring | null) => {
  const base = writeQuery({ ...q, sort: "" });
  const more = [purpose === "rent" && "for=rent", ring && `draw=${writeRing(ring)}`].filter(Boolean).join("&");
  return `/search-on-maps${base}${more ? `${base ? "&" : "?"}${more}` : ""}`;
};

/** Find a society, draw round the streets you like, and see what is for sale or rent inside. */
export function MapSearch() {
  return (
    <Suspense fallback={<Screen purpose="buy" q={EMPTY} ring={null} pencil={false} />}>
      <FromUrl />
    </Suspense>
  );
}

function FromUrl() {
  const p = useSearchParams();
  const ring = useMemo(() => readRing(p.get("draw")), [p]);
  const q = useMemo(() => readQuery(p), [p]);
  return <Screen purpose={p.get("for") === "rent" ? "rent" : "buy"} q={q} ring={ring} pencil={p.get("pencil") === "1"} />;
}

function Screen({ purpose, q, ring, pencil }: { purpose: Purpose; q: Query; ring: Ring | null; /** arrived to draw */ pencil: boolean }) {
  const [drawing, setDrawing] = useState(pencil);
  const [hover, setHover] = useState<string | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const [seen, setSeen] = useState<{ zoom: number; box: Box } | null>(null);
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState({ key: "", n: LIST_PAGE });
  const place = placeAt(q.city, q.area);
  const area = place?.area;
  const nothing = !!q.city && !hasHomes(q.city);

  const go = (nextQ: Query, nextRing: Ring | null) => window.history.replaceState(null, "", hrefOf(purpose, nextQ, nextRing));
  const set = (next: Partial<Query>) => {
    const moved = "city" in next || "area" in next;
    setChosen(null);
    // Choosing a place while the pencil is out only brings that place closer
    go({ ...q, ...(moved ? { street: "" } : {}), ...next }, moved ? null : ring);
  };
  const filters = { purpose, q, set };

  const places = useLocations();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- what the admin hid changes the search
  const found = useMemo(() => search(purpose, q), [purpose, q, places]);
  const list = useMemo(() => (ring ? found.filter((l) => inside(spotOf(l), ring)) : found), [found, ring]);
  const close = !!seen && seen.zoom >= STREETS;

  /* What the map shows: homes in a drawn shape or a society, otherwise societies, otherwise cities. */
  const marks = useMemo<Mark[]>(() => {
    const homes = (ls: Listing[]) =>
      ls.map((l): Mark => ({
        id: l.id,
        at: spotOf(l),
        text: formatPKR(l.price, { short: true }),
        look: l.verified ? "verified" : "unverified",
        title: `${formatPKR(l.price)}, ${l.title}, ${l.society}${l.verified ? "" : ", not verified"}`,
      }));
    if ((ring || area) && list.length <= MOST_PINS) return homes(list);
    if (!ring && close && seen) {
      const [[w, s], [e, n]] = seen.box;
      const here = list.filter((l) => { const [x, y] = spotOf(l); return x > w && x < e && y > s && y < n; });
      if (here.length) return homes(here.slice(0, MOST_PINS));
    }
    if (nothing) {
      const t = townOf(q.city);
      // A city the admin added is only known in the browser, not while the server draws the page
      if (!t) return [];
      return [{ id: `city:${t.slug}`, at: [t.lng, t.lat], text: t.name, look: "place", title: `${t.name}, no homes yet` }];
    }
    if (ring || q.city || place) {
      const n = new Map<string, number>();
      for (const l of list) n.set(`${l.city}/${l.society}`, (n.get(`${l.city}/${l.society}`) ?? 0) + 1);
      const here = (place?.areas ?? AREAS.filter((a) => !q.city || a.city === q.city)).filter((a) => n.has(`${a.cityName}/${a.name}`));
      const homesIn = (a: (typeof AREAS)[number]) => n.get(`${a.cityName}/${a.name}`)!;
      const single = (a: (typeof AREAS)[number]): Mark => ({ id: `area:${a.city}/${a.slug}`, at: [a.lng, a.lat], text: shortName(a, place?.family), n: homesIn(a), look: "place", title: `${a.name}: ${homesIn(a)} homes` });
      // In a city, the phases of Bahria Town or DHA start as one label; tapping it opens them.
      if (ring || place) return here.map(single);
      const families = [...new Set(here.map((a) => familyWith(a)).filter((f) => !!f))];
      return [
        ...here.filter((a) => !familyWith(a)).map(single),
        ...families.map((f): Mark => {
          const mine = here.filter((a) => familyWith(a) === f);
          if (mine.length === 1) return single(mine[0]);
          const total = mine.reduce((sum, a) => sum + homesIn(a), 0);
          return { id: `area:${f.city}/${f.slug}`, at: middle(boxOf(mine.map((a) => [a.lng, a.lat] as Pt))), text: f.name, n: total, look: "place", title: `${f.name}: ${total} homes in ${phasesOf(f)}` };
        }),
      ];
    }
    const n = new Map<string, number>();
    for (const l of list) n.set(l.city, (n.get(l.city) ?? 0) + 1);
    return SEARCH_CITIES.filter((c) => n.has(c.name)).map((c) => {
      return { id: `city:${c.slug}`, at: middle(cityBox(c.slug)), shift: SHIFT[c.slug], text: c.name, n: n.get(c.name), look: "place" as const, title: `${c.name}: ${n.get(c.name)} homes` };
    });
  }, [list, ring, area, place, nothing, q.city, close, seen]);

  const view = useMemo(() => {
    if (area) return { key: `${area.city}/${area.slug}`, box: areaBox(area), maxZoom: 16 };
    if (place) return { key: `${q.city}/${q.area}`, box: boxOf(place.areas.flatMap((a) => areaBox(a))), maxZoom: 14 };
    if (q.city && townOf(q.city)) return { key: q.city, box: cityBox(q.city), maxZoom: 13 };
    if (ring) return { key: "", box: boxOf(ring), maxZoom: 16 };
    return { key: "", box: COUNTRY };
    // The camera answers to the place, not to every new shape.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [area, q.city, q.area]);

  const onMark = (id: string) => {
    if (id.startsWith("city:")) return set({ city: id.slice(5), area: "", block: "" });
    if (id.startsWith("area:")) {
      const [city, slug] = id.slice(5).split("/");
      return set({ city, area: slug, block: "" });
    }
    setChosen(id);
    document.getElementById(`near-${id}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };
  // Far out, nothing on the page depends on where exactly the map is
  const onMove = useCallback((zoom: number, box: Box) => startTransition(() => setSeen((was) => (zoom < STREETS && (!was || was.zoom < STREETS) ? was : { zoom, box }))), []);

  const key = `${purpose}${JSON.stringify(q)}${ring ? writeRing(ring) : ""}`;
  const shown = more.key === key ? more.n : LIST_PAGE;
  const picked = chosen ? list.find((l) => l.id === chosen) : undefined;
  const ordered = picked && list.indexOf(picked) >= shown ? [picked, ...list.filter((l) => l !== picked)] : list;
  const status = useMemo(() => countBy(purpose, q, "status"), [purpose, q]);
  const count = `${list.length.toLocaleString("en-US")} ${list.length === 1 ? "property" : "properties"}`;
  const hint = drawing ? (q.city || place ? "Draw around the streets you want, then let go." : "Draw around any part of Pakistan, then let go.") : nothing ? null : !q.city && !place ? "Tap any city, or search for one above." : !area && place ? `Tap a ${place.family?.slug === "cda" ? "sector" : "phase"}, or draw around the streets you like.` : !area && !ring ? "Tap a society to open it, or draw around the streets you like." : null;
  const edges = useMemo(() => (area ? (outlineOf(area) ?? null) : place ? place.areas.map((a) => outlineOf(a)).filter((r) => !!r) : null), [area, place]);
  /* Pakistan › Rawalpindi › Bahria Town › Phase 8 */
  const trail: [string, Partial<Query>][] = [["Pakistan", { city: "", area: "", block: "" }]];
  if (townOf(q.city)) trail.push([townOf(q.city)!.name, { area: "", block: "" }]);
  if (area && place?.family) trail.push([place.family.name, { area: place.family.slug, block: "" }]);
  if (place) trail.push([area ? shortName(area, place.family) : place.name, { block: "" }]);

  const drawButton = (
    <div className="flex flex-wrap items-center gap-[8px]">
      {drawing ? (
        <button type="button" onClick={() => setDrawing(false)} className="flex h-[44px] items-center gap-[8px] rounded-full bg-[#0b1f44] px-[18px] text-[14px] font-semibold text-white shadow-float">
          <X className="size-[17px]" /> Stop drawing
        </button>
      ) : (
        <button type="button" onClick={() => (setDrawing(true), setChosen(null), setOpen(false))} className="btn-primary flex h-[44px] items-center gap-[8px] rounded-full px-[18px] text-[14px] font-semibold shadow-float">
          <PencilLine className="size-[17px]" strokeWidth={2} /> {ring ? "Draw again" : "Draw on map"}
        </button>
      )}
      {ring && !drawing && (
        <button type="button" onClick={() => (go(q, null), setChosen(null))} className="flex h-[44px] items-center gap-[7px] rounded-full border border-line bg-white px-[16px] text-[14px] font-medium text-ink shadow-soft transition hover:border-brand-400">
          <X className="size-[16px]" /> Clear drawing
        </button>
      )}
    </div>
  );

  return (
    <main className="map-page flex h-[calc(100dvh-63px)] min-h-[480px] flex-col lg:h-[calc(100dvh-77px)] xl:h-[calc(100dvh-89px)]">
      <h1 className="sr-only">{titleOf(purpose, q)}, on the map</h1>
      <section aria-label="Filters" className="relative z-20 grid grid-cols-[1fr_auto] gap-[8px] border-b border-line bg-white px-[12px] py-[10px] sm:px-[24px] lg:flex lg:flex-wrap xl:px-[44px]">
        <BuyOrRent rent={purpose === "rent"} buyHref={hrefOf("buy", carry("buy", q), ring)} rentHref={hrefOf("rent", carry("rent", q), ring)} className="lg:w-[132px]" />
        <LocationBox {...filters} className="max-lg:order-first max-lg:col-span-2 lg:max-xl:flex-1 xl:min-w-[260px] xl:flex-1" />
        <div className="hidden gap-[8px] lg:flex lg:max-xl:w-full">
          <FilterButtons {...filters} className="lg:max-xl:flex-1 xl:w-[160px]" />
        </div>
        <FiltersButton {...filters} className="lg:hidden" />
      </section>

      <div className="relative min-h-0 flex-1 lg:grid lg:grid-cols-[minmax(0,1fr)_400px] xl:grid-cols-[minmax(0,1fr)_430px]">
        <div className="absolute inset-0 lg:relative">
          <StreetMap
            label={`Map: ${titleOf(purpose, q)}`}
            view={view}
            marks={marks}
            on={hover ?? chosen}
            onMark={onMark}
            outline={edges}
            towns={OTHER_TOWNS}
            onTown={(city) => set({ city, area: "", block: "" })}
            drawn={ring}
            drawing={drawing}
            onDrawn={(line) => {
              const next = tidy(line);
              if (next.length < 3) return;
              setDrawing(false);
              go(q, next);
            }}
            onTap={() => setChosen(null)}
            onMove={onMove}
            pad={area ? { top: 84, bottom: 90 } : q.city || place || ring ? { top: 136, bottom: 96, left: 72, right: 88 } : { top: 30, bottom: 34, left: 24, right: 24 }}
            className="size-full"
          />
          <div className="pointer-events-none absolute inset-x-[12px] top-[12px] z-[6] flex flex-col items-start gap-[8px] pr-[56px] lg:inset-x-[18px] lg:top-[18px] [&>*]:pointer-events-auto">
            {trail.length > 1 && !drawing && (
              <nav aria-label="Where you are" className="flex max-w-full flex-wrap items-center gap-[4px] rounded-[10px] bg-white/95 px-[12px] py-[7px] text-[13px] shadow-soft">
                {trail.map(([label, to], i) => (
                  <span key={label} className="flex items-center gap-[4px]">
                    {i > 0 && <ChevronRight aria-hidden className="size-[13px] text-ink/50" />}
                    {i === trail.length - 1 ? (
                      <span aria-current="page" className="font-semibold text-ink">{label}</span>
                    ) : (
                      <button type="button" onClick={() => set(to)} className="text-brand-600 hover:underline">{label}</button>
                    )}
                  </span>
                ))}
              </nav>
            )}
            {!nothing && drawButton}
            {hint && (
              <p role="status" className="pointer-events-none flex items-center gap-[8px] rounded-[10px] bg-white/95 px-[13px] py-[9px] text-[13.5px] text-ink shadow-soft">
                <Hand aria-hidden className="size-[16px] shrink-0 text-brand-600" strokeWidth={1.9} /> {hint}
              </p>
            )}
          </div>
          <ul aria-label="What the colours mean" className="absolute bottom-[14px] left-[18px] z-[4] hidden gap-[14px] rounded-[10px] bg-white/95 px-[13px] py-[8px] text-[12.5px] text-ink shadow-soft lg:flex">
            <li className="flex items-center gap-[7px]"><span aria-hidden className="h-[12px] w-[20px] rounded-full bg-brand-600" /> Verified</li>
            <li className="flex items-center gap-[7px]"><span aria-hidden className="h-[12px] w-[20px] rounded-full border border-[#dfa655] bg-[#FFF6EA]" /> Not verified</li>
          </ul>
        </div>

        {picked && !open && (
          <div className="pop-in absolute inset-x-[10px] bottom-[76px] z-[7] lg:hidden">
            <MapCard l={picked} on far={!q.city} />
          </div>
        )}

        <aside aria-label="Properties on the map" className={`z-[8] flex flex-col bg-white max-lg:absolute max-lg:inset-x-0 max-lg:bottom-0 max-lg:rounded-t-[18px] max-lg:shadow-[0_-8px_28px_-12px_rgb(11_31_68/0.35)] max-lg:transition-[height] max-lg:duration-300 max-lg:ease-[cubic-bezier(0.22,1,0.36,1)] lg:min-h-0 lg:border-l lg:border-line ${open ? "max-lg:h-[76%]" : "max-lg:h-[66px]"}`}>
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex h-[66px] shrink-0 items-center justify-between gap-[12px] px-[18px] text-left lg:hidden">
            <span className="min-w-0">
              <span className="block text-[15.5px] font-semibold text-ink" aria-live="polite">{count}</span>
              <span className="block truncate text-[12.5px] text-muted">{ring ? "Inside your drawing" : titleOf(purpose, q)}</span>
            </span>
            <span className="flex shrink-0 items-center gap-[6px] text-[14px] font-semibold text-brand-600">
              {open ? "Map" : "List"} <ChevronUp className={`size-[17px] transition-transform ${open ? "rotate-180" : ""}`} />
            </span>
          </button>

          <div className="hidden border-b border-line px-[18px] pt-[15px] pb-[13px] lg:block">
            <h2 className="font-display text-[19px] leading-[1.25] font-bold text-ink">{titleOf(purpose, q)}</h2>
            <p className="mt-[3px] text-[13.5px] text-muted" aria-live="polite">
              {count}{ring ? " inside your drawing" : ""}
            </p>
          </div>
          <div role="group" aria-label="Verified or not" className={`flex shrink-0 gap-[7px] border-b border-line px-[18px] py-[10px] ${open ? "" : "max-lg:hidden"}`}>
            {([["", "All"], ["verified", "Verified"], ["unverified", "Not verified"]] as const).map(([v, label]) => (
              <button key={v} type="button" aria-pressed={q.status === v} disabled={!!v && !status.get(v)} onClick={() => set({ status: v })} className={`h-[34px] rounded-full border px-[14px] text-[13px] transition disabled:opacity-45 ${q.status === v ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-line text-ink hover:border-brand-400"}`}>
                {label}
              </button>
            ))}
            {active(q, { city: q.city, area: q.area }).length > 0 && (
              <button type="button" onClick={() => go({ ...EMPTY, city: q.city, area: q.area }, ring)} className="ml-auto text-[13px] font-medium text-brand-600 hover:underline">
                Clear filters
              </button>
            )}
          </div>

          <div className={`min-h-0 flex-1 space-y-[10px] overflow-y-auto overscroll-contain px-[14px] py-[14px] ${open ? "" : "max-lg:hidden"}`}>
            {ordered.slice(0, shown).map((l) => (
              <MapCard key={l.id} id={`near-${l.id}`} far={!q.city} l={l} on={chosen === l.id} onHover={setHover} />
            ))}
            {list.length > shown && (
              <button type="button" onClick={() => setMore({ key, n: shown + LIST_PAGE })} className="h-[44px] w-full rounded-[11px] border border-brand-600 text-[14px] font-semibold text-brand-600 transition hover:bg-brand-600 hover:text-white">
                Show more
              </button>
            )}
            {!list.length && nothing && (
              <div className="px-[12px] py-[30px] text-center">
                <p className="text-[15.5px] font-semibold text-ink">No homes in {townOf(q.city)?.name} yet</p>
                <p className="mt-[5px] text-[13.5px] text-muted">Tell agents what you need, or open the closest city that has homes.</p>
                <div className="mt-[14px] flex flex-wrap justify-center gap-[7px]">
                  {closestTo(q.city).map((c) => (
                    <button key={c.slug} type="button" onClick={() => set({ city: c.slug, area: "", block: "" })} className="h-[36px] rounded-full border border-line px-[14px] text-[13.5px] text-ink transition hover:border-brand-400">
                      {c.name} <span className="text-[12px] text-muted">{c.km} km</span>
                    </button>
                  ))}
                </div>
                <Link href="/wanted#post" className="mt-[16px] inline-block text-[14px] font-semibold text-brand-600 hover:underline">
                  Post what you need
                </Link>
              </div>
            )}
            {!list.length && !nothing && (
              <div className="px-[12px] py-[34px] text-center">
                <p className="text-[15.5px] font-semibold text-ink">{ring ? "Nothing inside this drawing" : "Nothing matches yet"}</p>
                <p className="mt-[5px] text-[13.5px] text-muted">{ring ? "Draw a bigger area, or take a filter off." : "Take a filter off, or tell agents what you need."}</p>
                <Link href="/wanted#post" className="mt-[14px] inline-block text-[14px] font-semibold text-brand-600 hover:underline">
                  Post what you need
                </Link>
              </div>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
