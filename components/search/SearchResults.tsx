"use client";

import Link from "next/link";
import {
  Bell,
  BellRing,
  Building2,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  CornerDownRight,
  Images,
  List,
  Map as MapIcon,
  MapPin,
  Maximize,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Trees,
  Wallet,
} from "lucide-react";
import { useMemo, useState } from "react";
import { byPurpose, formatPKR, type Purpose } from "@/lib/listings";
import { WhatsAppIcon } from "../icons";
import { Dropdown } from "../ui/Dropdown";
import { BudgetRange } from "./BudgetRange";
import { FreshnessLens, LENS } from "./FreshnessLens";
import { MapPanel, inPolygon, type Pt } from "./MapPanel";
import { ResultCard } from "./ResultCard";
import { MotionRoot } from "../Motion";
import { ListingAside } from "./ListingAside";
import { PropertyStories } from "./PropertyStories";
import { CITIES, SOCIETIES, countFor, PROPERTY_TYPES, societyPath } from "@/lib/places";
import { BUY, RENT } from "@/lib/routes";

const COUNTS: Record<Purpose, readonly number[]> = {
  buy: [96, 218, 684, 1248],
  rent: [54, 131, 402, 786],
};

const BUDGET: Record<Purpose, readonly number[]> = {
  buy: [5_000_000, 7_500_000, 10_000_000, 15_000_000, 20_000_000, 30_000_000, 50_000_000, 100_000_000],
  rent: [25_000, 50_000, 75_000, 100_000, 150_000, 200_000, 300_000, 500_000],
};
const BUDGET_DEFAULT: Record<Purpose, [number, number]> = { buy: [2, 6], rent: [1, 6] };

const LOCATIONS = [
  { value: "bt8", label: "Bahria Town Phase 8, Rawalpindi" },
  { value: "dha2", label: "DHA Phase 2, Islamabad" },
  { value: "gulberg", label: "Gulberg, Islamabad" },
  { value: "dhal6", label: "DHA Phase 6, Lahore" },
  { value: "clifton", label: "Clifton, Karachi" },
] as const;

const TYPES = [
  { value: "any", label: "Any property" },
  { value: "House", label: "Houses" },
  { value: "Apartment", label: "Apartments" },
  { value: "Plot", label: "Plots" },
  { value: "Commercial", label: "Commercial" },
] as const;

const AREAS = [
  { value: "any", label: "Any area" },
  { value: "5", label: "Up to 5 Marla" },
  { value: "10", label: "Up to 10 Marla" },
  { value: "20", label: "Up to 1 Kanal" },
] as const;

const MORE = [
  { value: "any", label: "Any filters" },
  { value: "beds3", label: "3+ beds" },
  { value: "beds5", label: "5+ beds" },
  { value: "tour", label: "Has 360° tour" },
] as const;

const SORTS = [
  { value: "fresh", label: "Freshest" },
  { value: "low", label: "Price: low to high" },
  { value: "high", label: "Price: high to low" },
  { value: "big", label: "Largest area" },
] as const;

const CHIPS = [
  { id: "verified", label: "Verified only", icon: ShieldCheck },
  { id: "week", label: "Confirmed in last 7 days", icon: CalendarCheck },
  { id: "photos", label: "With photos", icon: Images },
  { id: "Installments", label: "Installments", icon: Wallet },
  { id: "Corner", label: "Corner", icon: CornerDownRight },
  { id: "Park facing", label: "Park facing", icon: Trees },
] as const;

export function SearchResults({ purpose, initialType = "any", heading }: { purpose: Purpose; initialType?: string; heading?: string }) {
  const all = useMemo(() => byPurpose(purpose), [purpose]);
  const rent = purpose === "rent";

  const [lens, setLens] = useState(rent ? 3 : 2);
  const [chips, setChips] = useState<string[]>(["verified"]);
  const [budget, setBudget] = useState<[number, number]>(BUDGET_DEFAULT[purpose]);
  const [loc, setLoc] = useState<(typeof LOCATIONS)[number]["value"]>("bt8");
  const [type, setType] = useState<(typeof TYPES)[number]["value"]>((TYPES.find((t) => t.value === initialType)?.value ?? "any") as (typeof TYPES)[number]["value"]);
  const [area, setArea] = useState<(typeof AREAS)[number]["value"]>("any");
  const [more, setMore] = useState<(typeof MORE)[number]["value"]>("any");
  const [sort, setSort] = useState<(typeof SORTS)[number]["value"]>("fresh");
  const [saved, setSaved] = useState<string[]>([]);
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [polygon, setPolygon] = useState<Pt[] | null>(null);
  const [mapWide, setMapWide] = useState(false); // List view (ads + trends) or Map view
  const [alerts, setAlerts] = useState(false);
  const [page, setPage] = useState(1);

  // "Confirmed in last 7 days" chip and the lens are the same idea: keep them in sync.
  const setLensSync = (i: number) => {
    setLens(i);
    setChips((c) => (i <= 2 ? (c.includes("week") ? c : [...c, "week"]) : c.filter((x) => x !== "week")));
  };
  const toggleChip = (id: string) => {
    const on = !chips.includes(id);
    setChips((c) => (on ? [...c, id] : c.filter((x) => x !== id)));
    if (id === "week") setLens(on ? Math.min(lens, 2) : 3);
  };

  const sorted = useMemo(() => {
    const s = [...all];
    if (sort === "fresh") s.sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || a.confirmedHours - b.confirmedHours);
    if (sort === "low") s.sort((a, b) => a.price - b.price);
    if (sort === "high") s.sort((a, b) => b.price - a.price);
    if (sort === "big") s.sort((a, b) => b.marla - a.marla);
    return s;
  }, [all, sort]);

  const visible = useMemo(() => {
    const steps = BUDGET[purpose];
    const [lo, hi] = [steps[budget[0]], steps[budget[1]]];
    return new Set(
      all
        .filter((l) => l.confirmedHours <= LENS[lens].hours)
        .filter((l) => l.price >= lo && l.price <= hi)
        .filter((l) => type === "any" || l.type === type)
        .filter((l) => area === "any" || l.marla <= +area)
        .filter((l) => more === "any" || (more === "tour" ? l.tour : l.beds >= (more === "beds5" ? 5 : 3)))
        .filter((l) => chips.every((c) => ["verified", "week", "photos"].includes(c) || l.tags.includes(c)))
        .filter((l) => !polygon || inPolygon(l.pin, polygon))
        .map((l) => l.id),
    );
  }, [all, purpose, lens, budget, type, area, more, chips, polygon]);

  // Scale the market-wide count by how much of the demo inventory survives the extra filters.
  const inLens = all.filter((l) => l.confirmedHours <= LENS[lens].hours).length;
  const total = inLens ? Math.round((COUNTS[purpose][lens] * visible.size) / inLens) : 0;
  const locLabel = LOCATIONS.find((l) => l.value === loc)!.label.split(",")[0];
  const hiddenCount = all.length - visible.size;

  const toggle = (list: string[], set: (v: string[]) => void, id: string, max = 99) =>
    set(list.includes(id) ? list.filter((x) => x !== id) : list.length >= max ? [...list.slice(1), id] : [...list, id]);

  let shownIndex = 0;

  return (
    <main className="search-page mx-auto max-w-[1440px] px-[12px] pt-[14px] pb-[120px] sm:px-[24px] lg:px-[30px] lg:pt-[22px]">
      {/* Page title + popular locations (SEO: city and society keywords, like the original site) */}
      <PopularLocations purpose={purpose} type={type} heading={heading} />

      {/* Search bar */}
      <section className="hero-rise card px-[14px] pt-[14px] pb-[12px] lg:px-[22px] lg:pt-[16px] lg:pb-[14px]" aria-label="Search">
        <div className="grid grid-cols-2 items-end gap-[10px] sm:grid-cols-3 xl:flex xl:gap-[14px]">
          <div className="seg relative col-span-2 grid h-[44px] shrink-0 sm:col-span-3 xl:w-[178px] grid-cols-2 rounded-[11px] bg-page p-[3px]">
            <span className="seg-thumb absolute top-[3px] bottom-[3px] left-[3px] w-[calc(50%-3px)] rounded-[9px]" style={{ transform: rent ? "translateX(100%)" : "none" }} />
            <Link href={BUY} aria-current={!rent ? "page" : undefined} className={`relative z-10 grid place-items-center text-[14px] font-semibold transition-colors ${!rent ? "text-white" : "text-ink/80 hover:text-ink"}`}>
              Buy
            </Link>
            <Link href={RENT} aria-current={rent ? "page" : undefined} className={`relative z-10 grid place-items-center text-[14px] font-semibold transition-colors ${rent ? "text-white" : "text-ink/80 hover:text-ink"}`}>
              Rent
            </Link>
          </div>
          <Field label="Location" className="col-span-2 sm:col-span-1 xl:w-[268px]">
            <Dropdown value={loc} options={LOCATIONS} onChange={setLoc} icon={<MapPin className="size-[16px]" />} />
          </Field>
          <Field label="Type" className="min-w-0 xl:w-[180px]">
            <Dropdown value={type} options={TYPES} onChange={setType} icon={<Building2 className="size-[16px]" />} />
          </Field>
          <Field label={rent ? "Rent (PKR / month)" : "Budget (PKR)"} className="min-w-0 xl:w-[190px]">
            <div className="flex h-[42px] items-center gap-[9px] rounded-[10px] border border-[#d9e1ec] bg-white px-[12px] text-[13.5px] text-ink">
              <Wallet className="size-[16px] text-ink/70" />
              <span className="truncate">
                {formatPKR(BUDGET[purpose][budget[0]], { short: true })} – {formatPKR(BUDGET[purpose][budget[1]], { short: true })}
              </span>
            </div>
          </Field>
          <Field label="Area" className="min-w-0 xl:w-[160px]">
            <Dropdown value={area} options={AREAS} onChange={setArea} icon={<Maximize className="size-[15px]" />} />
          </Field>
          <Field label="More filters" className="min-w-0 xl:w-[160px]">
            <Dropdown value={more} options={MORE} onChange={setMore} icon={<SlidersHorizontal className="size-[15px]" />} />
          </Field>
          <button className="btn-primary flex h-[42px] shrink-0 items-center col-span-2 sm:col-span-1 xl:ml-auto xl:w-[118px] justify-center gap-[8px] rounded-[10px] text-[14px] font-semibold">
            <Search className="size-[17px]" strokeWidth={2.4} /> Search
          </button>
        </div>
        <div className="swipe-row -mx-[14px] mt-[12px] flex items-center gap-[8px] overflow-x-auto px-[14px] lg:mx-0 lg:mt-[14px] lg:gap-[10px] lg:px-0">
          <SlidersHorizontal className="mr-[4px] size-[17px] shrink-0 text-ink/70" />
          {CHIPS.map((c) => {
            const on = chips.includes(c.id);
            return (
              <button key={c.id} onClick={() => toggleChip(c.id)} aria-pressed={on} className={`chip shrink-0 ${on ? "is-on" : ""}`}>
                <c.icon className="size-[14px]" strokeWidth={2.1} />
                {c.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Summary row */}
      <div className="mt-[14px] flex flex-wrap items-center gap-[10px] lg:mt-[20px] lg:flex-nowrap lg:gap-[12px]">
        <p className="w-full text-[13.5px] text-ink lg:w-auto lg:text-[15px]">
          <strong className="font-bold tabular-nums">{total.toLocaleString("en-US")}</strong> homes {rent ? "for rent" : "for sale"} in {locLabel}
          {polygon && <span className="text-brand-600"> · inside your drawn area</span>}
          <span className="text-muted"> · sorted by </span>
          <span className="font-semibold">{SORTS.find((s) => s.value === sort)!.label}</span>
        </p>
        <div className="seg relative grid h-[40px] w-[176px] grid-cols-2 sm:w-[200px] lg:ml-auto lg:w-[228px] rounded-[11px] border border-line bg-white p-[3px]">
          <span className="seg-thumb seg-thumb--soft absolute top-[3px] bottom-[3px] left-[3px] w-[calc(50%-3px)] rounded-[8px]" style={{ transform: mapWide ? "translateX(100%)" : "none" }} />
          <button onClick={() => setMapWide(false)} aria-pressed={!mapWide} className={`relative z-10 flex items-center justify-center gap-[7px] text-[13.5px] font-semibold ${!mapWide ? "text-brand-700" : "text-ink/80"}`}>
            <List className="size-[16px]" /> List view
          </button>
          <button onClick={() => setMapWide(true)} aria-pressed={mapWide} className={`relative z-10 flex items-center justify-center gap-[7px] text-[13.5px] font-semibold ${mapWide ? "text-brand-700" : "text-ink/80"}`}>
            <MapIcon className="size-[16px]" /> Map view
          </button>
        </div>
        <Dropdown value={sort} options={SORTS} onChange={setSort} prefix="Sort:" className="ml-auto w-[146px] min-w-0 sm:w-[196px] lg:ml-0" align="right" />
      </div>

      <div className={`results-grid mt-[14px] grid items-start gap-[22px] lg:mt-[16px] ${mapWide ? "is-map-wide" : "is-list"}`}>
        <div className="results-main min-w-0 space-y-[12px] lg:space-y-[14px]">
          <FreshnessLens value={lens} onChange={setLensSync} counts={COUNTS[purpose]} />
          <BudgetRange steps={BUDGET[purpose]} value={budget} onChange={setBudget} />

          <div className="results-list" aria-live="polite">
            {sorted.map((l) => {
              const on = visible.has(l.id);
              const idx = on ? shownIndex++ : -1;
              return (
                <div key={l.id} className={`collapse-row ${on ? "is-open" : ""}`} aria-hidden={!on}>
                  <div className="min-h-0">
                    <div className="pb-[14px]">
                      <ResultCard
                        l={l}
                        saved={saved.includes(l.id)}
                        hot={hovered === l.id || selected === l.id}
                        onSave={() => toggle(saved, setSaved, l.id)}
                        onHover={setHovered}
                      />
                    </div>
                    {idx === 1 && <PropertyStories purpose={purpose} />}
                    {idx === 3 && <SaveSearch on={alerts} onToggle={() => setAlerts((a) => !a)} loc={locLabel} />}
                  </div>
                </div>
              );
            })}
            {visible.size === 0 && (
              <div className="pop-in card grid place-items-center px-8 py-[42px] text-center">
                <span className="grid size-[54px] place-items-center rounded-full bg-brand-50 text-brand-600">
                  <Search className="size-[24px]" />
                </span>
                <h3 className="mt-[14px] text-[17px] font-bold text-ink">No homes match this lens yet</h3>
                <p className="mt-[6px] max-w-[380px] text-[14px] text-muted">
                  Widen the Freshness Lens or budget, or post a Wanted request and verified agents will come to you.
                </p>
                <button onClick={() => { setLensSync(3); setBudget(BUDGET_DEFAULT[purpose]); setPolygon(null); setChips(["verified"]); setType("any"); setArea("any"); setMore("any"); }} className="mt-[16px] text-[14px] font-semibold text-brand-600 hover:underline">
                  Reset filters
                </button>
              </div>
            )}
            {visible.size > 0 && visible.size <= 3 && <SaveSearch on={alerts} onToggle={() => setAlerts((a) => !a)} loc={locLabel} />}
          </div>

          {hiddenCount > 0 && visible.size > 0 && (
            <p className="pop-in text-center text-[13px] text-muted">
              {hiddenCount} older or out-of-range {hiddenCount === 1 ? "listing is" : "listings are"} tucked away by your filters.
            </p>
          )}

          <nav className="flex flex-wrap items-center justify-center gap-[6px] pt-[6px] lg:gap-[8px]" aria-label="Pagination">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} aria-label="Previous page" className="page-btn w-auto px-[10px] disabled:opacity-40 lg:px-[14px]">
              <ChevronLeft className="size-[15px]" /> <span className="hidden sm:inline">Previous</span>
            </button>
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} onClick={() => setPage(n)} aria-current={page === n ? "page" : undefined} className={`page-btn ${n > 3 ? "max-sm:hidden" : ""} ${page === n ? "is-on" : ""}`}>
                {n}
              </button>
            ))}
            <span className="px-[4px] text-muted">…</span>
            <button onClick={() => setPage(52)} className={`page-btn ${page === 52 ? "is-on" : ""}`}>52</button>
            <button onClick={() => setPage((p) => Math.min(52, p + 1))} aria-label="Next page" className="page-btn w-auto px-[10px] lg:px-[14px]">
              <span className="hidden sm:inline">Next</span> <ChevronRight className="size-[15px]" />
            </button>
          </nav>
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
          <aside className="ad-col" aria-label="Price trends and offers">
            <ListingAside purpose={purpose} loc={locLabel} />
          </aside>
        )}
      </div>

      {/* Wanted strip */}
      <section data-reveal="soft" className="card mt-[24px] flex flex-wrap items-center gap-[14px] px-[16px] py-[16px] lg:mt-[28px] lg:flex-nowrap lg:gap-[20px] lg:px-[26px] lg:py-[20px]">
        <span className="grid size-[44px] shrink-0 place-items-center lg:size-[48px] rounded-[14px] bg-brand-50 text-brand-600">
          <Send className="size-[22px]" strokeWidth={2} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-[17px] font-bold text-ink lg:text-[19px]">Can’t find it? Post a Wanted request</h2>
          <p className="mt-[3px] text-[14px] text-muted">Tell us what you’re looking for and let verified agents bring the right options to you.</p>
        </div>
        <Link href="/wanted#post" className="inline-flex h-[42px] w-full justify-center lg:ml-auto lg:w-auto items-center gap-[8px] rounded-[10px] border border-brand-200 bg-white px-[18px] text-[14px] font-semibold text-brand-600 transition hover:border-brand-400 hover:bg-brand-50">
          <Send className="size-[16px]" /> Post a Wanted
        </Link>
      </section>

      <MotionRoot />
    </main>
  );
}

function Field({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <div className="mb-[5px] text-[12.5px] font-semibold text-ink">{label}</div>
      {children}
    </div>
  );
}

function SaveSearch({ on, onToggle, loc }: { on: boolean; onToggle: () => void; loc: string }) {
  return (
    <div className="card mb-[14px] flex flex-wrap items-center gap-[12px] bg-[linear-gradient(90deg,#f1f8ff,#ffffff)] px-[16px] py-[14px] lg:flex-nowrap lg:gap-[16px] lg:px-[22px] lg:py-[16px]">
      <WhatsAppIcon className="size-[38px] shrink-0 rounded-full bg-[#25d366] p-[7px] text-white" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-[6px] text-[15px] font-bold text-ink lg:gap-[8px] lg:text-[16px]">
          Save this search <ChevronRight className="size-[16px] text-brand-600" strokeWidth={2.6} /> WhatsApp alerts
        </div>
        <p className="mt-[2px] text-[13px] text-muted">Get instant updates for new and freshly confirmed listings in {loc}.</p>
      </div>
      <button onClick={onToggle} aria-pressed={on} className={`flex h-[40px] w-full shrink-0 items-center justify-center gap-[8px] rounded-[10px] px-[18px] lg:ml-auto lg:w-auto text-[14px] font-semibold transition ${on ? "bg-[#e9f8ef] text-[#147a3d] ring-1 ring-[#bfe6cd]" : "btn-primary"}`}>
        {on ? <BellRing key="on" className="heart-pop size-[16px]" /> : <Bell className="size-[16px]" />}
        {on ? "Alerts on" : "Save & get alerts"}
      </button>
    </div>
  );
}


const TYPE_SLUG: Record<string, string> = { any: "house", House: "house", Apartment: "flat", Plot: "plot", Commercial: "shop" };

/** "5 Marla Houses for Sale in Islamabad"-style title with the most searched places and live counts. */
function PopularLocations({ purpose, type, heading }: { purpose: Purpose; type: string; heading?: string }) {
  const p = purpose === "rent" ? "rent" : "sale";
  const t = PROPERTY_TYPES.find((x) => x.slug === TYPE_SLUG[type])!;
  const [city, setCity] = useState("rawalpindi");
  const c = CITIES.find((x) => x.slug === city)!;
  const socs = SOCIETIES.filter((s) => s.city === city);
  const title = heading ?? `${t.plural} for ${p} in Pakistan`;
  return (
    <section className="mb-[12px]">
      <nav aria-label="Breadcrumb" className="text-[12.5px] text-muted">
        <Link href="/" className="hover:text-brand-600">Zamulk</Link> <span className="mx-[5px]">›</span>
        <Link href={purpose === "rent" ? RENT : BUY} className="hover:text-brand-600">Property for {p}</Link> <span className="mx-[5px]">›</span>
        <span className="font-semibold text-ink">{c.name}</span>
      </nav>
      <h1 className="font-display mt-[6px] text-[24px] leading-tight font-extrabold text-ink lg:text-[30px]">{title}</h1>
      <div className="card mt-[10px] px-[14px] py-[12px] lg:px-[18px]">
        <div className="flex flex-wrap items-center gap-[6px]">
          {CITIES.slice(0, 6).map((x) => (
            <button key={x.slug} onClick={() => setCity(x.slug)} aria-pressed={city === x.slug} className={`h-[32px] rounded-[9px] border px-[12px] text-[13px] font-semibold transition ${city === x.slug ? "border-ink bg-white text-ink ring-1 ring-ink" : "border-line bg-white text-ink/75 hover:border-brand-300"}`}>
              {x.name}
            </button>
          ))}
          <Link href={`/${c.slug}/${t.slug}-for-${p}`} className="ml-auto hidden text-[13px] font-semibold text-ink hover:text-brand-600 sm:block">
            {c.name} {t.plural} for {p === "rent" ? "Rent" : "Sale"} ›
          </Link>
        </div>
        <ul className="mt-[10px] grid grid-cols-2 gap-x-[16px] gap-y-[6px] text-[13.5px] sm:grid-cols-3 lg:grid-cols-5">
          {socs.map((s, i) => (
            <li key={s.slug}>
              <Link href={societyPath(s)} className="text-ink hover:text-brand-600">
                {s.name} <span className="text-muted">({Math.round((countFor(c, t, p) * (0.34 - i * 0.07))).toLocaleString("en-US")})</span>
              </Link>
            </li>
          ))}
          {PROPERTY_TYPES.filter((x) => x.group === "Residential" && x.slug !== t.slug).slice(0, 5 - Math.min(socs.length, 4)).map((x) => (
            <li key={x.slug}>
              <Link href={`/${c.slug}/${x.slug}-for-${p}`} className="text-ink hover:text-brand-600">
                {x.plural} in {c.name} <span className="text-muted">({countFor(c, x, p).toLocaleString("en-US")})</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
