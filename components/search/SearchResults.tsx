"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { BedDouble, Building2, List, Map as MapIcon, MapPin, Maximize2, Search, Wallet, X } from "lucide-react";
import { Fragment, Suspense, useMemo, useState, type ReactNode } from "react";
import type { Purpose } from "@/lib/listings";
import { pkr, rateFor, RATES_NOTE } from "@/lib/rates";
import { BUDGETS, EMPTY, SEARCH_CITIES, SIZES, TYPES, areasIn, readQuery, search, searchHref, titleOf, writeQuery, type Query } from "@/lib/search";
import { shortlist, useShortlist } from "@/lib/shortlist";
import { Dropdown } from "../ui/Dropdown";
import { MapPanel, inPolygon, type Pt } from "./MapPanel";
import { ResultCard } from "./ResultCard";

/** The drawn map covers one society so far; elsewhere the results are a list. */
const MAPPED = "bahria-town-phase-8";

const SORTS = [
  { value: "", label: "Newest first" },
  { value: "low", label: "Lowest price" },
  { value: "high", label: "Highest price" },
  { value: "big", label: "Largest" },
];
const BEDS = [{ value: "", label: "Any beds" }, ...["2", "3", "4", "5"].map((n) => ({ value: n, label: `${n}+ beds` }))];

type Props = {
  purpose: Purpose;
  /** What the page itself is about, e.g. houses in Lahore on /lahore/house-for-sale. The URL's own filters win over it. */
  base?: Partial<Query>;
  /** Page heading while no filter is on */
  heading?: string;
};

/** Search results. Every filter lives in the URL, so a search can be shared, bookmarked and gone back to. */
export function SearchResults(props: Props) {
  return (
    <Suspense fallback={<Results {...props} q={{ ...EMPTY, ...props.base }} touched={false} />}>
      <FromUrl {...props} />
    </Suspense>
  );
}

function FromUrl(props: Props) {
  const params = useSearchParams();
  return <Results {...props} q={readQuery(params, props.base)} touched={params.size > 0} />;
}

function Results({ purpose, base = {}, heading, q, touched }: Props & { q: Query; touched: boolean }) {
  const path = usePathname();
  const saved = useShortlist().saved;
  const [map, setMap] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [polygon, setPolygon] = useState<Pt[] | null>(null);
  const rent = purpose === "rent";

  const set = (next: Partial<Query>) => {
    const merged = { ...q, ...next };
    // On a page that is already about a city or type, a different choice moves to the plain search page.
    const leaves = (Object.keys(base) as (keyof Query)[]).some((k) => base[k] && base[k] !== merged[k]);
    const own = Object.fromEntries(Object.entries(merged).filter(([k, v]) => leaves || base[k as keyof Query] !== v));
    window.history.replaceState(null, "", leaves ? searchHref(purpose, own) : path + writeQuery(own));
  };

  const found = useMemo(() => search(purpose, q), [purpose, q]);
  const hasMap = q.area === MAPPED;
  const showMap = map && hasMap;
  const list = showMap && polygon ? found.filter((l) => inPolygon(l.pin, polygon)) : found;
  const visible = useMemo(() => new Set(list.map((l) => l.id)), [list]);

  const budget = q.min || q.max ? `${q.min}-${q.max}` : "";
  const budgets = [{ value: "", label: rent ? "Any rent" : "Any budget" }, ...BUDGETS[purpose]];
  if (budget && !budgets.some((b) => b.value === budget)) budgets.push({ value: budget, label: !q.min ? `Under ${pkr(q.max)}` : !q.max ? `Over ${pkr(q.min)}` : `${pkr(q.min)} – ${pkr(q.max)}` });
  const areas = q.city ? areasIn(q.city) : [];
  const filtered = Object.keys(EMPTY).some((k) => k !== "sort" && q[k as keyof Query] && q[k as keyof Query] !== base[k as keyof Query]);
  const nearest = list.length > 2 ? [] : search(purpose, { ...EMPTY, type: q.type, city: q.city }).concat(search(purpose, { ...EMPTY, type: q.type })).filter((l, i, a) => a.indexOf(l) === i && !list.includes(l)).slice(0, 4);
  const tab = (on: boolean) => `grid h-full place-items-center rounded-[7px] text-[13.5px] transition ${on ? "bg-white font-semibold text-ink shadow-soft" : "font-medium text-ink/60 hover:text-ink"}`;

  return (
    <div className="search-page mx-auto max-w-[1440px] px-[16px] pt-[18px] pb-[40px] sm:px-[24px] lg:px-[30px] lg:pt-[26px] xl:px-[44px]">
      <h1 className="font-display text-[22px] leading-tight font-bold text-ink lg:text-[28px]">{!touched && heading ? heading : titleOf(purpose, q)}</h1>

      <section aria-label="Filters" className="mt-[14px] grid grid-cols-2 gap-[8px] sm:grid-cols-3 lg:mt-[18px] lg:flex lg:gap-[10px]">
        <nav aria-label="Buy or rent" className="col-span-2 grid h-[42px] grid-cols-2 rounded-[10px] bg-page p-[4px] sm:col-span-1 lg:w-[140px] lg:shrink-0">
          <Link href={searchHref("buy", { city: q.city, area: q.area, type: q.type, size: q.size })} aria-current={rent ? undefined : "page"} className={tab(!rent)}>
            Buy
          </Link>
          <Link href={searchHref("rent", { city: q.city, area: q.area, type: q.type, size: q.size })} aria-current={rent ? "page" : undefined} className={tab(rent)}>
            Rent
          </Link>
        </nav>
        <Dropdown label="City" value={q.city} onChange={(city) => set({ city, area: "" })} icon={<MapPin className="size-[16px]" />} options={[{ value: "", label: "All cities" }, ...SEARCH_CITIES.map((c) => ({ value: c.slug, label: c.name }))]} className="min-w-0 lg:flex-1" />
        {areas.length > 0 && <Dropdown label="Society" value={q.area} onChange={(area) => set({ area })} options={[{ value: "", label: "Any society" }, ...areas]} className="min-w-0 lg:flex-[1.2]" />}
        <Dropdown label="Type" value={q.type} onChange={(type) => set({ type, ...(type === "plot" ? { beds: 0 } : {}) })} icon={<Building2 className="size-[16px]" />} options={[{ value: "", label: "Any type" }, ...TYPES.map((t) => ({ value: t.value as string, label: t.plural as string }))]} className="min-w-0 lg:flex-1" />
        <Dropdown label="Budget" value={budget} onChange={(v) => { const [min, max] = v.split("-").map(Number); set({ min: min || 0, max: max || 0 }); }} icon={<Wallet className="size-[16px]" />} options={budgets} className="min-w-0 lg:flex-1" />
        <Dropdown label="Size" value={q.size} onChange={(size) => set({ size })} icon={<Maximize2 className="size-[15px]" />} options={[{ value: "", label: "Any size" }, ...SIZES]} className="min-w-0 lg:flex-1" />
        {q.type !== "plot" && q.type !== "shop" && <Dropdown label="Bedrooms" value={q.beds ? String(q.beds) : ""} onChange={(b) => set({ beds: +b })} icon={<BedDouble className="size-[16px]" />} options={BEDS} align="right" className="min-w-0 lg:flex-1" />}
      </section>

      <div className="mt-[16px] flex flex-wrap items-center gap-x-[14px] gap-y-[10px]">
        <p className="text-[14px] text-muted" aria-live="polite">
          <strong className="font-semibold text-ink tabular-nums">{list.length}</strong> verified {list.length === 1 ? "property" : "properties"}
        </p>
        {filtered && (
          <button onClick={() => set({ ...EMPTY, ...base, sort: q.sort })} className="flex items-center gap-[5px] text-[13.5px] font-medium text-brand-600 hover:underline">
            <X className="size-[14px]" /> Clear filters
          </button>
        )}
        <div className="ml-auto flex items-center gap-[8px]">
          {hasMap && (
            <div className="grid h-[42px] w-[150px] grid-cols-2 rounded-[10px] bg-page p-[4px]" role="group" aria-label="List or map">
              {([[false, "List", List], [true, "Map", MapIcon]] as const).map(([v, l, Icon]) => (
                <button key={l} onClick={() => setMap(v)} aria-pressed={map === v} className={tab(map === v)}>
                  <span className="flex items-center gap-[6px]">
                    <Icon className="size-[15px]" /> {l}
                  </span>
                </button>
              ))}
            </div>
          )}
          <Dropdown label="Order" value={q.sort} options={SORTS} onChange={(sort) => set({ sort })} align="right" className="w-[150px]" />
        </div>
      </div>

      <div className={`mt-[14px] grid items-start gap-[24px] ${showMap ? "lg:grid-cols-2" : "lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_340px]"}`}>
        <div className="min-w-0 space-y-[14px] max-lg:order-2">
          {list.length === 0 && (
            <div className="card grid place-items-center px-[24px] py-[36px] text-center">
              <Search className="size-[26px] text-brand-600" strokeWidth={1.8} />
              <h2 className="mt-[12px] text-[17px] font-semibold text-ink">Nothing matches yet</h2>
              <p className="mt-[6px] max-w-[360px] text-[14px] text-muted">Widen your budget or size, or tell agents what you need.</p>
              <Link href="/wanted#post" className="btn-primary mt-[16px] grid h-[42px] place-items-center rounded-[10px] px-[20px] text-[14px] font-semibold">
                Post what you need
              </Link>
            </div>
          )}
          {[list, nearest].map((group, i) => (
            <Fragment key={i}>
              {i === 1 && group.length > 0 && <h2 className="pt-[8px] text-[16px] font-semibold text-ink">You may also like</h2>}
              {group.map((l) => (
                <ResultCard key={l.id} l={l} saved={saved.includes(l.id)} hot={showMap && (hovered === l.id || selected === l.id)} onSave={() => shortlist.toggleSaved(l.id)} onHover={setHovered} />
              ))}
            </Fragment>
          ))}
        </div>

        {showMap ? (
          <aside className="sticky top-[104px] h-[calc(100vh-124px)] min-h-[480px] max-lg:static max-lg:order-1 max-lg:h-[420px] max-lg:min-h-0" aria-label="Map">
            <MapPanel items={found} visible={visible} hovered={hovered} onHover={setHovered} selected={selected} onSelect={setSelected} polygon={polygon} onPolygon={setPolygon} expanded onToggleExpand={() => setMap(false)} />
          </aside>
        ) : (
          <aside className="space-y-[14px] max-lg:order-3 lg:sticky lg:top-[104px]" aria-label="Price guide">
            <PriceGuide purpose={purpose} q={q} />
            <Aside title="Can’t find it?" sub="Tell us what you need. Verified agents will contact you.">
              <Link href="/wanted#post" className="mt-[14px] grid h-[42px] place-items-center rounded-[10px] border border-line text-[14px] font-semibold text-ink transition hover:border-brand-400">
                Post what you need
              </Link>
            </Aside>
          </aside>
        )}
      </div>
    </div>
  );
}

function Aside({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) {
  return (
    <section className="rounded-[16px] border border-line p-[18px]">
      <h2 className="text-[16px] font-semibold text-ink">{title}</h2>
      {sub && <p className="mt-[4px] text-[13.5px] leading-relaxed text-muted">{sub}</p>}
      {children}
    </section>
  );
}

/** What this kind of property usually costs here, from Zamulk's own rates. */
function PriceGuide({ purpose, q }: { purpose: Purpose; q: Query }) {
  const plots = q.type === "plot";
  const area = areasIn(q.city).find((a) => a.value === q.area)?.label;
  const r = q.type === "shop" || q.type === "farmhouse" || (plots && purpose === "rent") ? null : rateFor(q.city || "islamabad", area, purpose === "rent" ? "rent" : plots ? "plots" : "homes");
  if (!r) return null;
  return (
    <Aside title={`Typical ${purpose === "rent" ? "rents" : "prices"} in ${r.of}`}>
      <dl className="mt-[10px] text-[14px]">
        {([["5 Marla", 5], ["10 Marla", 10], ["1 Kanal", 20]] as const).map(([l, m]) => (
          <div key={l} className="flex justify-between border-t border-line py-[9px] first:border-0">
            <dt className="text-muted">
              {l} {plots ? "plot" : "house"}
            </dt>
            <dd className="font-semibold text-ink tabular-nums">{pkr(r.v * m)}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-[6px] text-[12px] leading-relaxed text-muted">{RATES_NOTE}</p>
    </Aside>
  );
}
