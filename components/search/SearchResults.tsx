"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ArrowRight, Map as MapIcon, Search, X } from "lucide-react";
import { Suspense, useMemo, useState, type ReactNode } from "react";
import { slugify } from "@/lib/areas";
import { groupOf } from "@/lib/kinds";
import type { Purpose } from "@/lib/listings";
import { pkr, rateFor, RATES_NOTE } from "@/lib/rates";
import { shortName } from "@/lib/makers";
import { useLocations } from "@/lib/locations";
import { EMPTY, SEARCH_CITIES, active, carry, closestTo, countBy, findPlaces, hasHomes, mapHref, placeAt, readQuery, search, searchHref, titleOf, writeQuery, type Query } from "@/lib/search";
import { shortlist, useShortlist } from "@/lib/shortlist";
import { townName } from "@/lib/towns";
import { Dropdown } from "../ui/Dropdown";
import { FilterButtons, FiltersButton } from "./Filters";
import { LocationBox } from "./LocationBox";
import { ResultCard } from "./ResultCard";

export const SORTS = [
  { value: "", label: "Newest first" },
  { value: "low", label: "Lowest price" },
  { value: "high", label: "Highest price" },
  { value: "big", label: "Largest" },
];
const PAGE = 20;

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

export function BuyOrRent({ rent, buyHref, rentHref, className = "" }: { rent: boolean; buyHref: string; rentHref: string; className?: string }) {
  const tab = (on: boolean) => `grid h-full place-items-center rounded-[7px] text-[13.5px] transition ${on ? "bg-white font-semibold text-ink shadow-soft" : "font-medium text-ink/60 hover:text-ink"}`;
  return (
    <nav aria-label="Buy or rent" className={`grid h-[44px] shrink-0 grid-cols-2 rounded-[10px] bg-page p-[4px] lg:h-[42px] ${className}`}>
      <Link href={buyHref} aria-current={rent ? undefined : "page"} className={tab(!rent)}>
        Buy
      </Link>
      <Link href={rentHref} aria-current={rent ? "page" : undefined} className={tab(rent)}>
        Rent
      </Link>
    </nav>
  );
}

function Results({ purpose, base = {}, heading, q, touched }: Props & { q: Query; touched: boolean }) {
  const path = usePathname();
  const saved = useShortlist().saved;
  const rent = purpose === "rent";
  const key = JSON.stringify(q);
  const [more, setMore] = useState({ key: "", n: PAGE });
  const shown = more.key === key ? more.n : PAGE;

  const set = (next: Partial<Query>) => {
    // A street belongs to its society
    const merged = { ...q, ...("city" in next || "area" in next ? { street: "" } : {}), ...next };
    // On a page that is already about a city or type, a different choice moves to the plain search page.
    const leaves = (Object.keys(base) as (keyof Query)[]).some((k) => base[k] && base[k] !== merged[k]);
    const own = Object.fromEntries(Object.entries(merged).filter(([k, v]) => leaves || base[k as keyof Query] !== v));
    window.history.replaceState(null, "", leaves ? searchHref(purpose, own) : path + writeQuery(own));
  };

  // What the admin added or hid changes every search below
  const places = useLocations();
  /* eslint-disable react-hooks/exhaustive-deps */
  const list = useMemo(() => search(purpose, q), [purpose, q, places]);
  const status = useMemo(() => countBy(purpose, q, "status"), [purpose, q, places]);
  /* eslint-enable react-hooks/exhaustive-deps */
  // The place already shows in the search box, so it gets no chip of its own.
  const on = active(q, { ...base, city: q.city, area: q.area });
  const filters = { purpose, q, set };
  // Buy and rent keep the place and the kind of property; a price makes no sense across the two.
  const across = (to: Purpose) => {
    const c = carry(to, q);
    return { city: c.city, area: c.area, block: c.block, street: c.street, type: c.type, amin: c.amin, amax: c.amax, beds: c.beds, baths: c.baths, status: c.status };
  };
  const nearest = useMemo(
    () => (list.length > 2 || (q.city && !hasHomes(q.city)) ? [] : [{ ...EMPTY, type: q.type, city: q.city }, { ...EMPTY, city: q.city }, { ...EMPTY, type: q.type }].flatMap((x) => search(purpose, x)).filter((l, i, a) => a.indexOf(l) === i && !list.includes(l)).slice(0, 4)),
    [list, purpose, q.city, q.type],
  );

  return (
    <div className="search-page mx-auto max-w-[1440px] px-[16px] pt-[16px] pb-[40px] sm:px-[24px] lg:px-[30px] lg:pt-[22px] xl:px-[44px]">
      <section aria-label="Filters" className="grid grid-cols-[1fr_auto] gap-[8px] lg:flex lg:flex-wrap">
        <BuyOrRent rent={rent} buyHref={searchHref("buy", across("buy"))} rentHref={searchHref("rent", across("rent"))} className="lg:w-[132px]" />
        <LocationBox {...filters} street className="max-lg:order-first max-lg:col-span-2 lg:flex-1" />
        <div className="hidden w-full gap-[8px] lg:flex">
          <FilterButtons {...filters} className="flex-1" />
        </div>
        <FiltersButton {...filters} className="lg:hidden" />
      </section>

      {on.length > 0 && (
        <ul aria-label="Filters that are on" className="mt-[12px] flex flex-wrap items-center gap-[7px]">
          {on.map((c) => (
            <li key={c.label}>
              <button type="button" onClick={() => set(c.off)} aria-label={`Remove ${c.label}`} className="flex h-[32px] items-center gap-[6px] rounded-full bg-page pr-[9px] pl-[13px] text-[13px] text-ink transition hover:bg-brand-50">
                {c.label} <X className="size-[13px] text-ink/60" />
              </button>
            </li>
          ))}
          <li>
            <button type="button" onClick={() => set({ ...EMPTY, ...base, city: q.city, area: q.area, sort: q.sort })} className="h-[32px] px-[8px] text-[13px] font-medium text-brand-600 hover:underline">
              Clear all
            </button>
          </li>
        </ul>
      )}

      <div className="mt-[18px] flex flex-wrap items-end justify-between gap-x-[24px] gap-y-[14px] lg:mt-[24px]">
        <h1 className="font-display text-[22px] leading-tight font-bold text-ink lg:text-[28px]">
          {!touched && heading ? heading : titleOf(purpose, q)}
        </h1>
        <div className="flex items-center gap-[8px] max-sm:w-full">
          <Link href={mapHref(purpose, q)} className="flex h-[42px] items-center justify-center gap-[8px] rounded-[10px] border border-brand-600 px-[15px] text-[13.5px] font-medium text-brand-600 transition hover:bg-brand-600 hover:text-white max-sm:flex-1">
            <MapIcon className="size-[16px]" strokeWidth={1.9} /> Search on map
          </Link>
          <Dropdown label="Order" value={q.sort} options={SORTS} onChange={(sort) => set({ sort })} align="right" className="w-[152px] max-sm:flex-1" />
        </div>
      </div>

      <Nearby purpose={purpose} q={q} set={set} />

      <div className="mt-[16px] grid items-start gap-[24px] lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <div role="group" aria-label="Verified or not" className="flex gap-[22px] border-b border-line sm:gap-[28px]">
            {([["", "All", (status.get("verified") ?? 0) + (status.get("unverified") ?? 0)], ["verified", "Verified", status.get("verified") ?? 0], ["unverified", "Not verified", status.get("unverified") ?? 0]] as const).map(([v, label, n]) => (
              <button key={v} type="button" aria-pressed={q.status === v} onClick={() => set({ status: v })} className={`-mb-px flex h-[42px] items-center gap-[7px] border-b-2 text-[14px] whitespace-nowrap transition-colors ${q.status === v ? "border-brand-600 font-semibold text-ink" : "border-transparent text-ink/65 hover:text-ink"}`}>
                {label} <span className="text-[13px] font-normal text-muted tabular-nums">{n.toLocaleString("en-US")}</span>
              </button>
            ))}
          </div>

          <div className="mt-[14px] space-y-[14px]" aria-live="polite">
            {list.length === 0 && q.city && !hasHomes(q.city) && <NothingIn city={q.city} purpose={purpose} type={q.type} />}
            {list.length === 0 && (!q.city || hasHomes(q.city)) && (
              <div className="card grid place-items-center px-[24px] py-[36px] text-center">
                <Search className="size-[26px] text-brand-600" strokeWidth={1.8} />
                <h2 className="mt-[12px] text-[17px] font-semibold text-ink">Nothing matches yet</h2>
                <p className="mt-[6px] max-w-[360px] text-[14px] text-muted">Take a filter off, or tell agents what you need.</p>
                <Link href="/wanted#post" className="btn-primary mt-[16px] grid h-[42px] place-items-center rounded-[10px] px-[20px] text-[14px] font-semibold">
                  Post what you need
                </Link>
              </div>
            )}
            {list.slice(0, shown).map((l) => (
              <ResultCard key={l.id} l={l} saved={saved.includes(l.id)} onSave={() => shortlist.toggleSaved(l.id)} />
            ))}
            {nearest.length > 0 && <h2 className="pt-[8px] text-[16px] font-semibold text-ink">You may also like</h2>}
            {nearest.map((l) => (
              <ResultCard key={l.id} l={l} saved={saved.includes(l.id)} onSave={() => shortlist.toggleSaved(l.id)} />
            ))}
          </div>
          {list.length > shown && (
            <div className="mt-[20px] text-center">
              <button type="button" onClick={() => setMore({ key, n: shown + PAGE })} className="h-[46px] w-full rounded-[11px] border border-brand-600 px-[28px] text-[14px] font-semibold text-brand-600 transition hover:bg-brand-600 hover:text-white sm:w-auto">
                Show more
              </button>
              <p className="mt-[9px] text-[12.5px] text-muted tabular-nums">
                {shown} of {list.length.toLocaleString("en-US")}
              </p>
            </div>
          )}
        </div>

        <aside className="space-y-[14px] lg:sticky lg:top-[104px]" aria-label="Price guide">
          <PriceGuide purpose={purpose} q={q} />
          <Aside title="Can’t find it?" sub="Tell us what you need and agents who have it will contact you.">
            <Link href="/wanted#post" className="mt-[14px] grid h-[42px] place-items-center rounded-[10px] border border-line text-[14px] font-semibold text-ink transition hover:border-brand-400">
              Post what you need
            </Link>
          </Aside>
        </aside>
      </div>
    </div>
  );
}

/** A city we know but have no homes in yet: say so, and point to the closest ones that do. */
function NothingIn({ city, purpose, type }: { city: string; purpose: Purpose; type: string }) {
  const name = townName(city);
  return (
    <div className="card px-[24px] py-[32px] text-center">
      <h2 className="text-[17px] font-semibold text-ink">No homes in {name} yet</h2>
      <p className="mx-auto mt-[6px] max-w-[420px] text-[14px] leading-relaxed text-muted">Tell us what you need and agents in {name} can reply to you. Or look in the closest cities that have homes today.</p>
      <div className="mt-[16px] flex flex-wrap justify-center gap-[8px]">
        <Link href="/wanted#post" className="btn-primary grid h-[42px] place-items-center rounded-[10px] px-[20px] text-[14px] font-semibold">
          Post what you need
        </Link>
        {closestTo(city).map((c) => (
          <Link key={c.slug} href={searchHref(purpose, { city: c.slug, type })} className="flex h-[42px] items-center gap-[7px] rounded-[10px] border border-line px-[16px] text-[14px] font-medium text-ink transition hover:border-brand-400">
            {c.name} <span className="text-[12.5px] font-normal text-muted">{c.km} km</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

type Step = { label: string; n: number; next: Partial<Query>; on?: boolean };
/** One step closer each time: cities, then the societies of a city (Bahria Town and DHA as one), then phases, then blocks. */
function Nearby({ purpose, q, set }: { purpose: Purpose; q: Query; set: (next: Partial<Query>) => void }) {
  const place = placeAt(q.city, q.area);
  const area = place?.area;
  const by = area ? "block" : q.city || place ? "area" : "city";
  const counts = useMemo(() => countBy(purpose, q, by), [purpose, q, by]);
  let label = "Cities";
  let all: Step[];
  if (area) {
    label = `Blocks in ${area.name}`;
    all = area.blocks.map((b) => ({ label: b, n: counts.get(slugify(b)) ?? 0, next: { block: slugify(b) }, on: q.block === slugify(b) }));
  } else if (place) {
    label = place.name;
    all = place.areas.map((a) => ({ label: place.family ? shortName(a, place.family) : `${a.name}, ${a.cityName}`, n: counts.get(`${a.city}/${a.slug}`) ?? 0, next: { city: a.city, area: a.slug } }));
  } else if (q.city) {
    label = `Societies in ${townName(q.city)}`;
    const places = findPlaces("", q.city, 200);
    const grouped = new Set(places.filter((p) => p.kind === "family").flatMap((p) => placeAt(p.city, p.value)!.areas.map((a) => a.slug)));
    all = places.filter((p) => p.kind === "family" || !grouped.has(p.value)).map((p) => ({ label: p.label, n: counts.get(`${q.city}/${p.value}`) ?? 0, next: { area: p.value } }));
  } else all = SEARCH_CITIES.map((c) => ({ label: c.name, n: counts.get(c.slug) ?? 0, next: { city: c.slug } }));
  const phases = !!place && !area;
  const some = phases ? all.filter((x) => x.n) : all.filter((x) => x.n || x.on).sort((a, b) => b.n - a.n).slice(0, 14);
  if (!some.length || (some.length < 2 && !place?.family)) return null;
  return (
    <div className="mt-[14px]">
      {place?.family && (
        <p className="mb-[8px] text-[13.5px] text-muted">
          {area && area.name !== place.family.name && (
            <>
              Part of{" "}
              <button type="button" onClick={() => set({ area: place.family!.slug, block: "" })} className="font-medium text-brand-600 hover:underline">
                {place.family.name}, {place.cityName}
              </button>
              .{" "}
            </>
          )}
          Made by{" "}
          <Link href={`/developers/${place.family.maker.slug}`} className="font-medium text-brand-600 hover:underline">
            {place.family.maker.full}
          </Link>
          .
        </p>
      )}
      <ul aria-label={label} className="swipe-row -mx-[16px] flex gap-[8px] overflow-x-auto px-[16px] sm:mx-0 sm:flex-wrap sm:px-0">
        {some.map((x) => (
          <li key={x.label} className="shrink-0">
            <button type="button" aria-pressed={area ? !!x.on : undefined} onClick={() => set(x.on ? { block: "" } : { ...x.next, ...(area ? {} : { block: "" }) })} className={`flex h-[36px] items-center gap-[6px] rounded-full border px-[14px] text-[13.5px] whitespace-nowrap transition ${x.on ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-line text-ink hover:border-brand-400"}`}>
              {x.label} <span className="text-[12.5px] text-muted tabular-nums">{x.n}</span>
            </button>
          </li>
        ))}
      </ul>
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
  const plots = groupOf(q.type) === "plots";
  const known = !q.type || ["homes", "plots", "house", "plot"].includes(q.type);
  const area = placeAt(q.city, q.area)?.area?.name;
  const r = !known || (plots && purpose === "rent") ? null : rateFor(q.city || "islamabad", area, purpose === "rent" ? "rent" : plots ? "plots" : "homes");
  if (!r) return null;
  const kind = plots ? "plot" : "house";
  return (
    <section aria-label="Typical prices" className="overflow-hidden rounded-[20px] bg-white shadow-[0_2px_4px_rgb(15_42_82/0.05),0_24px_48px_-20px_rgb(15_42_82/0.28)] ring-1 ring-[#dbe6f5]">
      <div className="bg-[linear-gradient(160deg,#e6f1ff_0%,#f4f9ff_70%,#ffffff_100%)] px-[20px] pt-[18px] pb-[16px]">
        <h2 className="text-[14px] font-medium text-ink/70">
          Typical {purpose === "rent" ? "rents" : "prices"} in <span className="font-semibold text-ink">{r.of}</span>
        </h2>
        <p className="font-display mt-[4px] text-[27px] leading-[1.15] font-bold text-ink tabular-nums">
          {pkr(r.v)} <span className="text-[13.5px] font-sans font-medium tracking-normal text-muted">a marla{purpose === "rent" ? ", each month" : ""}</span>
        </p>
      </div>
      <ul className="px-[10px] pt-[6px] pb-[4px]">
        {([["5 Marla", 5], ["10 Marla", 10], ["1 Kanal", 20]] as const).map(([l, m]) => (
          <li key={l}>
            <Link href={searchHref(purpose, { ...q, city: q.city || "islamabad", type: kind, size: String(m), amin: 0, amax: 0, min: 0, max: 0 })} className="group flex items-center gap-[12px] rounded-[14px] px-[10px] py-[9px] transition hover:bg-brand-50/70">
              <span className="relative block h-[46px] w-[50px] shrink-0">
                <Image src={`/img/street/house-${m}${plots ? "-line" : ""}.webp`} alt="" fill sizes="60px" className="object-contain object-bottom" style={{ padding: `${m === 20 ? 0 : m === 10 ? 4 : 9}px ${m === 20 ? 0 : 4}px 0` }} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] text-muted">
                  {l} {kind}
                </span>
                <span className="block text-[16px] font-semibold text-ink tabular-nums">{pkr(r.v * m)}</span>
              </span>
              <ArrowRight aria-hidden className="size-[16px] shrink-0 text-brand-600 opacity-45 transition group-hover:translate-x-[2px] group-hover:opacity-100" />
            </Link>
          </li>
        ))}
      </ul>
      <p className="px-[20px] pt-[6px] pb-[16px] text-[12px] leading-relaxed text-muted">{RATES_NOTE}</p>
    </section>
  );
}
