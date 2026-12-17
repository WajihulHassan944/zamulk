"use client";

import Link from "next/link";
import { ArrowRight, Bell, BellRing, ChevronLeft, ChevronRight, List, Map as MapIcon, MapPin, Search, Send, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { byPurpose, type Purpose } from "@/lib/listings";
import { WhatsAppIcon } from "../icons";
import { Dropdown } from "../ui/Dropdown";
import { BudgetRange } from "./BudgetRange";
import { MapPanel, inPolygon, type Pt } from "./MapPanel";
import { ResultCard } from "./ResultCard";
import { MotionRoot } from "../Motion";
import { BLOCKS, ListingAside } from "./ListingAside";
import { PropertyStories } from "./PropertyStories";
import { CITIES, SOCIETIES, countFor, PROPERTY_TYPES, societyPath } from "@/lib/places";
import { BUY, RENT } from "@/lib/routes";

/** Market-wide counts for each "confirmed within" step: a day, 3 days, 7 days, any time */
const COUNTS: Record<Purpose, readonly number[]> = {
  buy: [96, 218, 684, 1248],
  rent: [54, 131, 402, 786],
};
const PER_PAGE = 24;

const BUDGET: Record<Purpose, readonly number[]> = {
  buy: [5_000_000, 7_500_000, 10_000_000, 15_000_000, 20_000_000, 30_000_000, 50_000_000, 100_000_000],
  rent: [25_000, 50_000, 75_000, 100_000, 150_000, 200_000, 300_000, 500_000],
};

const LOCATIONS = [
  { value: "bt8", label: "Bahria Town Phase 8, Rawalpindi" },
  { value: "dha2", label: "DHA Phase 2, Islamabad" },
  { value: "gulberg", label: "Gulberg, Islamabad" },
  { value: "dhal6", label: "DHA Phase 6, Lahore" },
  { value: "clifton", label: "Clifton, Karachi" },
] as const;

const TYPES = [
  { value: "any", label: "All types" },
  { value: "House", label: "Houses" },
  { value: "Apartment", label: "Apartments" },
  { value: "Plot", label: "Plots" },
  { value: "Commercial", label: "Commercial" },
] as const;

const SORTS = [
  { value: "fresh", label: "Newest first" },
  { value: "low", label: "Lowest price" },
  { value: "high", label: "Highest price" },
  { value: "big", label: "Largest" },
] as const;

/* Everything below sits behind the one Filters button. "any" means the group is off. */
const GROUPS = [
  { k: "area", label: "Size", options: [["any", "Any"], ["5", "Up to 5 Marla"], ["10", "Up to 10 Marla"], ["20", "Up to 1 Kanal"]] },
  { k: "beds", label: "Bedrooms", options: [["any", "Any"], ["3", "3+"], ["4", "4+"], ["5", "5+"]] },
  { k: "fresh", label: "Confirmed with the owner", options: [["any", "Any time"], ["168", "Last 7 days"], ["72", "Last 3 days"], ["24", "Last 24 hours"]] },
] as const;
type Picks = Record<(typeof GROUPS)[number]["k"], string>;
const NO_PICKS: Picks = { area: "any", beds: "any", fresh: "any" };
const EXTRAS = [
  ["tour", "360° tour"],
  ["Corner", "Corner"],
  ["Park facing", "Park facing"],
  ["Installments", "Installments"],
] as const;

export function SearchResults({ purpose, initialType = "any", heading }: { purpose: Purpose; initialType?: string; heading?: string }) {
  const all = useMemo(() => byPurpose(purpose), [purpose]);
  const rent = purpose === "rent";
  const steps = BUDGET[purpose];
  const top = steps.length - 1;

  const [loc, setLoc] = useState<(typeof LOCATIONS)[number]["value"]>("bt8");
  const [type, setType] = useState<(typeof TYPES)[number]["value"]>(TYPES.find((t) => t.value === initialType)?.value ?? "any");
  const [budget, setBudget] = useState<[number, number]>([0, top]);
  const [picks, setPicks] = useState<Picks>(NO_PICKS);
  const [extras, setExtras] = useState<string[]>([]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sort, setSort] = useState<(typeof SORTS)[number]["value"]>("fresh");
  const [saved, setSaved] = useState<string[]>([]);
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [polygon, setPolygon] = useState<Pt[] | null>(null);
  const [mapWide, setMapWide] = useState(false); // List view (trends + ad) or Map view
  const [alerts, setAlerts] = useState(false);
  const [page, setPage] = useState(1);

  const flip = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  const active = Object.values(picks).filter((v) => v !== "any").length + extras.length;
  const clearFilters = () => {
    setPicks(NO_PICKS);
    setExtras([]);
  };
  const resetAll = () => {
    clearFilters();
    setBudget([0, top]);
    setType("any");
    setPolygon(null);
  };

  const sorted = useMemo(() => {
    const s = [...all];
    if (sort === "fresh") s.sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || a.confirmedHours - b.confirmedHours);
    if (sort === "low") s.sort((a, b) => a.price - b.price);
    if (sort === "high") s.sort((a, b) => b.price - a.price);
    if (sort === "big") s.sort((a, b) => b.marla - a.marla);
    return s;
  }, [all, sort]);

  const hours = picks.fresh === "any" ? Infinity : +picks.fresh;
  const visible = useMemo(
    () =>
      new Set(
        all
          .filter((l) => l.confirmedHours <= hours)
          .filter((l) => (budget[0] === 0 || l.price >= steps[budget[0]]) && (budget[1] === top || l.price <= steps[budget[1]]))
          .filter((l) => type === "any" || l.type === type)
          .filter((l) => picks.area === "any" || l.marla <= +picks.area)
          .filter((l) => picks.beds === "any" || l.beds >= +picks.beds)
          .filter((l) => extras.every((x) => (x === "tour" ? l.tour : l.tags.includes(x))))
          .filter((l) => !polygon || inPolygon(l.pin, polygon))
          .map((l) => l.id),
      ),
    [all, hours, budget, steps, top, type, picks, extras, polygon],
  );

  // Scale the market-wide count by how much of the demo inventory survives the extra filters.
  const market = COUNTS[purpose][hours <= 24 ? 0 : hours <= 72 ? 1 : hours <= 168 ? 2 : 3];
  const fresh = all.filter((l) => l.confirmedHours <= hours).length;
  const total = fresh ? Math.round((market * visible.size) / fresh) : 0;
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const at = Math.min(page, pages);
  const locLabel = LOCATIONS.find((l) => l.value === loc)!.label.split(",")[0];

  const tab = (on: boolean) => `grid h-full place-items-center rounded-[7px] text-[13.5px] transition ${on ? "bg-white font-semibold text-ink shadow-soft" : "font-medium text-ink/60 hover:text-ink"}`;
  const pill = (on: boolean) => `h-[36px] rounded-full border px-[14px] text-[13.5px] transition ${on ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-line bg-white text-ink/80 hover:border-brand-300"}`;

  return (
    <main className="search-page mx-auto max-w-[1440px] px-[16px] pt-[18px] pb-[96px] sm:px-[24px] lg:px-[30px] lg:pt-[26px] xl:px-[44px]">
      <h1 className="font-display text-[22px] leading-tight font-bold text-ink lg:text-[28px]">{heading ?? `Property for ${rent ? "rent" : "sale"} in Pakistan`}</h1>

      {/* One row of filters. They apply straight away, so there is no Search button. */}
      <section aria-label="Filters" className="mt-[14px] lg:mt-[18px]">
        <div className="flex flex-wrap items-center gap-[8px] lg:flex-nowrap lg:gap-[10px]">
          <Dropdown label="Location" value={loc} options={LOCATIONS} onChange={setLoc} icon={<MapPin className="size-[16px]" />} className="order-1 min-w-0 flex-1 basis-[calc(100%-112px)] lg:order-2 lg:basis-0" />
          <button
            onClick={() => setFiltersOpen((o) => !o)}
            aria-expanded={filtersOpen}
            className={`order-2 flex h-[42px] w-[104px] shrink-0 items-center justify-center gap-[8px] rounded-[10px] border text-[13.5px] font-medium transition lg:order-5 lg:w-[124px] ${filtersOpen || active ? "border-brand-600 bg-brand-50 text-brand-700" : "border-[#d9e1ec] bg-white text-ink hover:border-brand-400"}`}
          >
            <SlidersHorizontal className="size-[16px]" /> Filters{active > 0 && ` (${active})`}
          </button>
          <nav aria-label="Buy or rent" className="order-3 grid h-[42px] w-[104px] shrink-0 grid-cols-2 rounded-[10px] bg-page p-[4px] lg:order-1 lg:w-[150px]">
            <Link href={BUY} aria-current={rent ? undefined : "page"} className={tab(!rent)}>
              Buy
            </Link>
            <Link href={RENT} aria-current={rent ? "page" : undefined} className={tab(rent)}>
              Rent
            </Link>
          </nav>
          <Dropdown label="Property type" value={type} options={TYPES} onChange={setType} className="order-4 min-w-0 flex-1 lg:order-3 lg:w-[180px] lg:flex-none" />
          <BudgetRange steps={steps} value={budget} onChange={setBudget} rent={rent} className="order-5 min-w-0 flex-1 lg:order-4 lg:w-[200px] lg:flex-none" />
        </div>

        {filtersOpen && (
          <div className="pop-in mt-[10px] rounded-[16px] bg-page p-[16px] lg:p-[22px]">
            <div className="grid gap-[18px] lg:grid-cols-2 lg:gap-x-[36px]">
              {GROUPS.map((g) => (
                <fieldset key={g.k}>
                  <legend className="mb-[8px] text-[13.5px] font-medium text-ink">{g.label}</legend>
                  <div className="flex flex-wrap gap-[8px]">
                    {g.options.map(([v, l]) => (
                      <button key={v} type="button" onClick={() => setPicks((p) => ({ ...p, [g.k]: v }))} aria-pressed={picks[g.k] === v} className={pill(picks[g.k] === v)}>
                        {l}
                      </button>
                    ))}
                  </div>
                </fieldset>
              ))}
              <fieldset>
                <legend className="mb-[8px] text-[13.5px] font-medium text-ink">Must have</legend>
                <div className="flex flex-wrap gap-[8px]">
                  {EXTRAS.map(([v, l]) => (
                    <button key={v} type="button" onClick={() => setExtras((x) => flip(x, v))} aria-pressed={extras.includes(v)} className={pill(extras.includes(v))}>
                      {l}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
            <div className="mt-[18px] flex items-center justify-between border-t border-line pt-[14px]">
              <button onClick={clearFilters} disabled={!active} className="text-[13.5px] font-medium text-muted hover:text-ink disabled:opacity-40">
                Clear filters
              </button>
              <button onClick={() => setFiltersOpen(false)} className="btn-primary h-[40px] rounded-[10px] px-[18px] text-[13.5px] font-semibold">
                Show {total.toLocaleString("en-US")} {total === 1 ? "result" : "results"}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Count, order, list or map */}
      <div className="mt-[18px] flex flex-wrap items-center gap-[10px] lg:mt-[22px]">
        <p className="w-full text-[14px] text-muted sm:w-auto sm:flex-1" aria-live="polite">
          <strong className="font-semibold text-ink tabular-nums">{total.toLocaleString("en-US")}</strong> verified {total === 1 ? "property" : "properties"} in {locLabel}
          {polygon && " · inside your drawn area"}
        </p>
        <Dropdown label="Order" value={sort} options={SORTS} onChange={setSort} className="w-[150px]" />
        <div className="ml-auto grid h-[42px] w-[164px] grid-cols-2 rounded-[10px] bg-page p-[4px] sm:ml-0" role="group" aria-label="List or map">
          {([[false, "List", List], [true, "Map", MapIcon]] as const).map(([v, l, Icon]) => (
            <button key={l} onClick={() => setMapWide(v)} aria-pressed={mapWide === v} className={tab(mapWide === v)}>
              <span className="flex items-center gap-[6px]">
                <Icon className="size-[15px]" /> {l}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className={`results-grid mt-[14px] grid items-start gap-[24px] ${mapWide ? "is-map-wide" : "is-list"}`}>
        <div className="results-main min-w-0">
          {sorted.map((l) => {
            const on = visible.has(l.id);
            return (
              <div key={l.id} className={`collapse-row ${on ? "is-open" : ""}`} inert={!on}>
                <div className="min-h-0">
                  <div className="pb-[14px]">
                    <ResultCard l={l} saved={saved.includes(l.id)} hot={hovered === l.id || selected === l.id} onSave={() => setSaved((s) => flip(s, l.id))} onHover={setHovered} />
                  </div>
                </div>
              </div>
            );
          })}
          {visible.size === 0 && (
            <div className="pop-in card grid place-items-center px-[24px] py-[42px] text-center">
              <Search className="size-[26px] text-brand-600" strokeWidth={1.8} />
              <h2 className="mt-[12px] text-[17px] font-semibold text-ink">Nothing matches yet</h2>
              <p className="mt-[6px] max-w-[360px] text-[14px] text-muted">Try a wider budget or fewer filters, or post a Wanted request and agents will come to you.</p>
              <button onClick={resetAll} className="mt-[14px] text-[14px] font-semibold text-brand-600 hover:underline">
                Clear everything
              </button>
            </div>
          )}

          {pages > 1 && (
            <nav className="flex items-center justify-center gap-[8px] pt-[8px]" aria-label="Pages">
              <button onClick={() => setPage(at - 1)} disabled={at === 1} aria-label="Previous page" className="page-btn disabled:opacity-40">
                <ChevronLeft className="size-[16px]" />
              </button>
              <span className="px-[8px] text-[13.5px] text-muted tabular-nums">
                Page <b className="font-semibold text-ink">{at}</b> of {pages}
              </span>
              <button onClick={() => setPage(at + 1)} disabled={at === pages} aria-label="Next page" className="page-btn disabled:opacity-40">
                <ChevronRight className="size-[16px]" />
              </button>
            </nav>
          )}
        </div>

        {mapWide ? (
          <aside className="map-col sticky top-[104px] h-[calc(100vh-124px)] min-h-[560px] max-lg:static max-lg:h-[calc(100svh-150px)] max-lg:min-h-[420px]" aria-label="Map">
            <MapPanel
              items={all}
              visible={visible}
              hovered={hovered}
              onHover={setHovered}
              selected={selected}
              onSelect={setSelected}
              polygon={polygon}
              onPolygon={setPolygon}
              expanded
              onToggleExpand={() => setMapWide(false)}
            />
          </aside>
        ) : (
          <aside className="ad-col self-stretch" aria-label="Price trends and offers">
            <ListingAside purpose={purpose} loc={locLabel} />
          </aside>
        )}
      </div>

      <div className="mt-[44px] lg:mt-[56px]">
        <PropertyStories purpose={purpose} />
      </div>

      {/* Two ways to let the homes come to you */}
      <section data-reveal="soft" className="card mt-[30px] grid lg:mt-[42px] lg:grid-cols-2" aria-label="Alerts and Wanted">
        <Nudge icon={<WhatsAppIcon className="size-[24px] text-[#1faa53]" />} title="New listings on WhatsApp" sub={`Property for ${rent ? "rent" : "sale"} in ${locLabel}.`}>
          <button
            onClick={() => setAlerts((a) => !a)}
            aria-pressed={alerts}
            className={`flex h-[40px] shrink-0 items-center gap-[7px] rounded-[10px] border px-[14px] text-[13.5px] font-semibold transition ${alerts ? "border-[#bfe6cd] bg-[#e9f8ef] text-[#147a3d]" : "border-line bg-white text-ink hover:border-brand-400"}`}
          >
            {alerts ? <BellRing key="on" className="heart-pop size-[15px]" /> : <Bell className="size-[15px]" />} {alerts ? "Alerts on" : "Get alerts"}
          </button>
        </Nudge>
        <Nudge icon={<Send className="size-[22px] text-brand-600" strokeWidth={1.8} />} title="Can’t find it? Post Wanted" sub="Say what you need. Verified agents contact you.">
          <Link href="/wanted#post" className="flex h-[40px] shrink-0 items-center rounded-[10px] border border-line bg-white px-[14px] text-[13.5px] font-semibold text-ink transition hover:border-brand-400">
            Post Wanted
          </Link>
        </Nudge>
      </section>

      <PopularPlaces purpose={purpose} type={type} />
      <MotionRoot />
    </main>
  );
}

function Nudge({ icon, title, sub, children }: { icon: React.ReactNode; title: string; sub: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-[14px] border-line px-[16px] py-[18px] not-last:border-b lg:px-[24px] lg:not-last:border-r lg:not-last:border-b-0">
      <span className="shrink-0">{icon}</span>
      <div className="min-w-0 flex-1">
        <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
        <p className="mt-[2px] text-[13px] text-muted">{sub}</p>
      </div>
      {children}
    </div>
  );
}

const TYPE_SLUG: Record<string, string> = { any: "house", House: "house", Apartment: "flat", Plot: "plot", Commercial: "shop" };

/** The most searched places with live counts, under the results (SEO: city and society keywords, like the original site). */
function PopularPlaces({ purpose, type }: { purpose: Purpose; type: string }) {
  const p = purpose === "rent" ? "rent" : "sale";
  const t = PROPERTY_TYPES.find((x) => x.slug === TYPE_SLUG[type])!;
  const [city, setCity] = useState("rawalpindi");
  const c = CITIES.find((x) => x.slug === city)!;
  const links = [
    ...SOCIETIES.filter((s) => s.city === city).map((s, i) => ({ href: societyPath(s), label: `${t.plural} in ${s.name}`, n: Math.round(countFor(c, t, p) * (0.34 - i * 0.07)) })),
    ...PROPERTY_TYPES.filter((x) => x.group === "Residential" && x.slug !== t.slug)
      .slice(0, 2)
      .map((x) => ({ href: `/${c.slug}/${x.slug}-for-${p}`, label: `${x.plural} in ${c.name}`, n: countFor(c, x, p) })),
    ...(city === "rawalpindi" ? BLOCKS.map((b) => ({ href: "/society/rawalpindi/bahria-town-phase-8", label: `${b.name}, Phase 8`, n: Math.round(b.n * (p === "rent" ? 0.12 : 0.2)) })) : []),
  ];
  return (
    <section className="mt-[44px] lg:mt-[56px]">
      <div className="flex flex-wrap items-center justify-between gap-[10px]">
        <h2 className="font-display text-[17px] font-semibold text-ink lg:text-[19px]">Popular places</h2>
        <Link href={`/${c.slug}/${t.slug}-for-${p}`} className="flex items-center gap-[6px] text-[14px] font-semibold text-brand-600 hover:underline">
          {t.plural} for {p} in {c.name} <ArrowRight className="size-[15px]" />
        </Link>
      </div>
      <div className="swipe-row -mx-[16px] mt-[12px] flex gap-[6px] overflow-x-auto px-[16px] sm:mx-0 sm:px-0">
        {CITIES.slice(0, 6).map((x) => (
          <button key={x.slug} onClick={() => setCity(x.slug)} aria-pressed={city === x.slug} className={`h-[36px] shrink-0 rounded-full px-[14px] text-[13.5px] transition ${city === x.slug ? "bg-brand-50 font-medium text-brand-700" : "text-ink/70 hover:bg-page hover:text-ink"}`}>
            {x.name}
          </button>
        ))}
      </div>
      <ul className="mt-[14px] grid gap-x-[36px] gap-y-[11px] text-[13.5px] sm:grid-cols-2 lg:grid-cols-4">
        {links.map((l) => (
          <li key={l.label}>
            <Link href={l.href} className="flex justify-between gap-[10px] text-ink/85 hover:text-brand-600">
              <span className="truncate">{l.label}</span> <span className="text-muted tabular-nums">{l.n.toLocaleString("en-US")}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
