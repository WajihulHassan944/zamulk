"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Map as MapIcon, Search, X } from "lucide-react";
import { Suspense, useMemo, useState, type ReactNode } from "react";
import { areaOf, slugify } from "@/lib/areas";
import { groupOf } from "@/lib/kinds";
import type { Purpose } from "@/lib/listings";
import { pkr, rateFor, RATES_NOTE } from "@/lib/rates";
import { EMPTY, active, areasIn, countBy, mapHref, readQuery, search, searchHref, titleOf, writeQuery, type Query } from "@/lib/search";
import { shortlist, useShortlist } from "@/lib/shortlist";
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
    const merged = { ...q, ...next };
    // On a page that is already about a city or type, a different choice moves to the plain search page.
    const leaves = (Object.keys(base) as (keyof Query)[]).some((k) => base[k] && base[k] !== merged[k]);
    const own = Object.fromEntries(Object.entries(merged).filter(([k, v]) => leaves || base[k as keyof Query] !== v));
    window.history.replaceState(null, "", leaves ? searchHref(purpose, own) : path + writeQuery(own));
  };

  const list = useMemo(() => search(purpose, q), [purpose, q]);
  const status = useMemo(() => countBy(purpose, q, "status"), [purpose, q]);
  // The place already shows in the search box, so it gets no chip of its own.
  const on = active(q, { ...base, city: q.city, area: q.area });
  const filters = { purpose, q, set };
  // Buy and rent keep the place and the kind of property; a price makes no sense across the two.
  const across = { city: q.city, area: q.area, block: q.block, type: q.type, amin: q.amin, amax: q.amax, beds: q.beds, baths: q.baths };
  const nearest = useMemo(
    () => (list.length > 2 ? [] : [{ ...EMPTY, type: q.type, city: q.city }, { ...EMPTY, city: q.city }, { ...EMPTY, type: q.type }].flatMap((x) => search(purpose, x)).filter((l, i, a) => a.indexOf(l) === i && !list.includes(l)).slice(0, 4)),
    [list, purpose, q.city, q.type],
  );

  return (
    <div className="search-page mx-auto max-w-[1440px] px-[16px] pt-[16px] pb-[40px] sm:px-[24px] lg:px-[30px] lg:pt-[22px] xl:px-[44px]">
      <section aria-label="Filters" className="grid grid-cols-[1fr_auto] gap-[8px] lg:flex lg:flex-wrap">
        <BuyOrRent rent={rent} buyHref={searchHref("buy", across)} rentHref={searchHref("rent", across)} className="lg:w-[132px]" />
        <LocationBox {...filters} className="max-lg:order-first max-lg:col-span-2 lg:max-xl:flex-1 xl:min-w-[300px] xl:flex-1" />
        <div className="hidden gap-[8px] lg:flex lg:max-xl:w-full">
          <FilterButtons {...filters} className="lg:max-xl:flex-1 xl:w-[158px]" />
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
            {list.length === 0 && (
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

/** One step closer: the busiest societies of a city, or the blocks of a society, with how many homes each has. */
function Nearby({ purpose, q, set }: { purpose: Purpose; q: Query; set: (next: Partial<Query>) => void }) {
  const area = areaOf(q.city, q.area);
  const counts = useMemo(() => countBy(purpose, q, area ? "block" : "area"), [purpose, q, area]);
  if (!q.city) return null;
  const all = area
    ? area.blocks.map((b) => ({ label: b, n: counts.get(slugify(b)) ?? 0, next: { block: slugify(b) } }))
    : areasIn(q.city).map((a) => ({ label: a.label, n: counts.get(`${q.city}/${a.value}`) ?? 0, next: { area: a.value } }));
  const some = all.filter((x) => x.n || ("block" in x.next && x.next.block === q.block)).sort((a, b) => b.n - a.n).slice(0, 10);
  if (some.length < 2) return null;
  return (
    <ul aria-label={area ? `Blocks in ${area.name}` : "Societies"} className="swipe-row -mx-[16px] mt-[14px] flex gap-x-[20px] gap-y-[8px] overflow-x-auto px-[16px] text-[13.5px] sm:mx-0 sm:flex-wrap sm:px-0">
      {some.map((x) => {
        const on = "block" in x.next && q.block === x.next.block;
        return (
          <li key={x.label} className="shrink-0">
            <button type="button" aria-pressed={area ? on : undefined} onClick={() => set(on ? { block: "" } : x.next)} className={`whitespace-nowrap hover:underline ${on ? "font-semibold text-ink" : "text-brand-600"}`}>
              {x.label} <span className="font-normal text-muted tabular-nums">({x.n})</span>
            </button>
          </li>
        );
      })}
    </ul>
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
  const area = areaOf(q.city, q.area)?.name;
  const r = !known || (plots && purpose === "rent") ? null : rateFor(q.city || "islamabad", area, purpose === "rent" ? "rent" : plots ? "plots" : "homes");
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
