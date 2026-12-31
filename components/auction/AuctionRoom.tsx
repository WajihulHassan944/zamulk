"use client";

/** The auction room, kept plain: what is for sale, the highest bid, the time left, and one button. */
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { ArrowUpDown, BadgeCheck, Building2, Check, Clock3, Images, Maximize2, ShieldAlert, SlidersHorizontal, Wallet } from "lucide-react";
import { Figure, OneOf, Part, Pick, Pop } from "../search/Filters";
import { Dropdown } from "../ui/Dropdown";
import { PhotoSet, PhotoViewer } from "../ui/Photos";
import { Sheet } from "../ui/Sheet";
import { VerifiedMark } from "../VerifiedMark";
import { BidBar, PostedBy } from "./BidBar";
import { useAccount } from "@/lib/account";
import { bidPrice, type Lot } from "@/lib/market";
import { photosFor } from "@/lib/photoSets";
import { addRequest, useRequests } from "@/lib/requests";
import { readMoney } from "@/lib/search";
import { TOWN_OPTIONS } from "@/lib/towns";

/** One clock for every lot. The sample lots count down from when the page opened. */
let start = 0;
const subscribe = (f: () => void) => {
  start ||= Date.now();
  const t = setInterval(f, 1000);
  return () => clearInterval(t);
};
const usePassed = () => useSyncExternalStore(subscribe, () => (start ? Math.floor((Date.now() - start) / 1000) : 0), () => 0);
export function timeLeft(seconds: number) {
  const m = Math.floor(seconds / 60);
  if (seconds <= 0) return "Closed";
  if (m < 10) return `${m}:${String(seconds % 60).padStart(2, "0")} left`;
  return m < 60 ? `${m} min left` : `${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min ` : ""}left`;
}

const START = { city: "", kind: "", size: "", min: 0, max: 0, status: "", by: "", ends: "" };
type Want = typeof START;
type FieldProps = { f: Want; set: (n: Partial<Want>) => void };

const KINDS = [{ value: "", label: "All types" }, { value: "house", label: "Houses" }, { value: "flat", label: "Flats" }, { value: "plot", label: "Plots" }, { value: "commercial", label: "Commercial" }];
/** Marla, from and up to (not including). */
const SIZES = [{ value: "", label: "Any size" }, { value: "0-5", label: "Under 5 Marla" }, { value: "5-8", label: "5 to 7 Marla" }, { value: "8-10", label: "8 to 9 Marla" }, { value: "10-20", label: "10 Marla to 1 Kanal" }, { value: "20-9999", label: "1 Kanal and above" }];
const PRICES = [[0, 1e7, "Up to 1 Crore"], [1e7, 2e7, "1 to 2 Crore"], [2e7, 3e7, "2 to 3 Crore"], [3e7, 0, "Above 3 Crore"]] as const;
const STATUS = [{ value: "", label: "All" }, { value: "yes", label: "Verified" }, { value: "no", label: "Not verified" }];
const SELLERS = [{ value: "", label: "Anyone" }, { value: "Owner", label: "Owner" }, { value: "Agency", label: "Agency" }, { value: "Bank", label: "Bank" }];
const ENDS = [{ value: "", label: "Any time" }, { value: "60", label: "Within 1 hour" }, { value: "180", label: "Within 3 hours" }];
const SORTS = [{ value: "soon", label: "Ending soon" }, { value: "low", label: "Lowest offer" }, { value: "high", label: "Highest offer" }, { value: "bids", label: "Most offers" }];
const name = (all: { value: string; label: string }[], v: string) => all.find((o) => o.value === v)!.label;
const money = (n: number) => bidPrice(n).replace("PKR ", "");
const priceName = (f: Want) => (f.min && f.max ? `${money(f.min)} to ${money(f.max)}` : f.min ? `From ${money(f.min)}` : f.max ? `Up to ${money(f.max)}` : "");

function PriceField({ f, set }: FieldProps) {
  return (
    <div>
      <div className="grid grid-cols-2 gap-[10px]">
        <Figure label="Minimum" value={f.min} show={money} read={readMoney} onChange={(min) => set({ min })} hint="50 lakh" />
        <Figure label="Maximum" value={f.max} show={money} read={readMoney} onChange={(max) => set({ max })} hint="Any" />
      </div>
      <div className="mt-[12px]">
        <OneOf label="Highest offer now" value={`${f.min}-${f.max}`} onChange={(v) => set({ min: +v.split("-")[0], max: +v.split("-")[1] })} options={[{ value: "0-0", label: "Any" }, ...PRICES.map(([a, b, label]) => ({ value: `${a}-${b}`, label }))]} />
      </div>
    </div>
  );
}

/** City, type, size, price, verified or not, seller and time left: a bar on wide screens, one sheet on phones. */
function LotFilters({ f, set, found }: FieldProps & { found: number }) {
  const [all, setAll] = useState(false);
  const n = [f.city, f.kind, f.size, f.min || f.max, f.status, f.by, f.ends].filter(Boolean).length;
  const cities = [{ value: "", label: "All cities" }, ...TOWN_OPTIONS];
  const more = (
    <>
      <Part title="Who is selling">
        <OneOf label="Who is selling" value={f.by} onChange={(by) => set({ by })} options={SELLERS} />
      </Part>
      <Part title="Bidding ends">
        <OneOf label="Bidding ends" value={f.ends} onChange={(ends) => set({ ends })} options={ENDS} />
      </Part>
    </>
  );
  return (
    <>
      <div className="hidden grid-cols-[1.1fr_repeat(4,minmax(0,1fr))_auto] gap-[8px] lg:grid">
        <Pick label="City" find="Type a city or town" value={f.city} onChange={(city) => set({ city })} options={cities} small />
        <Pop label="Type" value={f.kind && name(KINDS, f.kind)} icon={<Building2 />} onReset={() => set({ kind: "" })}>
          <OneOf label="Type" value={f.kind} onChange={(kind) => set({ kind })} options={KINDS} />
        </Pop>
        <Pop label="Size" value={f.size && name(SIZES, f.size)} icon={<Maximize2 />} onReset={() => set({ size: "" })}>
          <OneOf label="Size" value={f.size} onChange={(size) => set({ size })} options={SIZES} />
        </Pop>
        <Pop label="Price" value={priceName(f)} icon={<Wallet />} onReset={() => set({ min: 0, max: 0 })}>
          <PriceField f={f} set={set} />
        </Pop>
        <Pop label="Verified or not" value={f.status && name(STATUS, f.status)} icon={<BadgeCheck />} align="right" onReset={() => set({ status: "" })}>
          <OneOf label="Verified or not" value={f.status} onChange={(status) => set({ status })} options={STATUS} />
        </Pop>
        <Pop label="More" value={[f.by && name(SELLERS, f.by), f.ends && name(ENDS, f.ends)].filter(Boolean).join(", ")} icon={<SlidersHorizontal />} align="right" onReset={() => set({ by: "", ends: "" })} className="min-w-[110px] max-w-[190px]">
          {more}
        </Pop>
      </div>
      <button type="button" onClick={() => setAll(true)} className={`flex h-[44px] w-full items-center justify-center gap-[8px] rounded-[11px] border bg-white text-[14.5px] font-medium lg:hidden ${n ? "border-brand-600 text-brand-700" : "border-[#d9e1ec] text-ink"}`}>
        <SlidersHorizontal className="size-[17px]" /> Filters{n > 0 && ` (${n})`}
      </button>
      {all && (
        <Sheet
          title="Filters"
          onClose={() => setAll(false)}
          footer={
            <>
              <button type="button" onClick={() => set(START)} className="h-[46px] flex-1 rounded-[11px] border border-line text-[14px] font-medium text-ink">
                Clear all
              </button>
              <button type="button" onClick={() => setAll(false)} className="btn-primary h-[46px] flex-1 rounded-[11px] text-[14.5px] font-semibold">
                Show {found}
              </button>
            </>
          }
        >
          <Part title="City">
            <Pick label="City" find="Type a city or town" value={f.city} onChange={(city) => set({ city })} options={cities} />
          </Part>
          <Part title="Type">
            <OneOf label="Type" value={f.kind} onChange={(kind) => set({ kind })} options={KINDS} />
          </Part>
          <Part title="Size">
            <OneOf label="Size" value={f.size} onChange={(size) => set({ size })} options={SIZES} />
          </Part>
          <Part title="Price">
            <PriceField f={f} set={set} />
          </Part>
          <Part title="Verified by Zamulk">
            <OneOf label="Verified by Zamulk" value={f.status} onChange={(status) => set({ status })} options={STATUS} />
          </Part>
          {more}
        </Sheet>
      )}
    </>
  );
}

export function AuctionRoom({ lots, plain }: { lots: Lot[]; /** inside a dashboard, on a grey page */ plain?: boolean }) {
  const passed = usePassed();
  const { user } = useAccount();
  const bids = useRequests().filter((r) => r.kind === "bid" && r.phone === user?.phone);
  const [f, setF] = useState<Want>(START);
  const [sort, setSort] = useState("soon");
  const set = (n: Partial<Want>) => setF((was) => ({ ...was, ...n }));
  const [id, setId] = useState<string | null>(null);
  const [look, setLook] = useState<Lot | null>(null);
  const left = (l: Lot) => l.endsInMin * 60 - passed;
  const mine = (l: Lot) => Math.max(0, ...bids.filter((b) => b.ref === l.id).map((b) => b.amount ?? 0));
  const now = (l: Lot) => Math.max(l.current, mine(l));
  const town = f.city && name(TOWN_OPTIONS, f.city);
  const [from, to] = f.size.split("-").map(Number);
  const list = lots
    .filter(
      (l) =>
        (!town || l.city === town) &&
        (!f.kind || l.kind === f.kind) &&
        (!f.size || (l.marla >= from && l.marla < to)) &&
        (!f.min || now(l) >= f.min) &&
        (!f.max || now(l) <= f.max) &&
        (!f.status || l.verified === (f.status === "yes")) &&
        (!f.by || l.by.as === f.by) &&
        (!f.ends || (left(l) > 0 && left(l) <= +f.ends * 60)),
    )
    .sort((a, b) => Number(left(a) <= 0) - Number(left(b) <= 0) || (sort === "low" ? now(a) - now(b) : sort === "high" ? now(b) - now(a) : sort === "bids" ? b.bids - a.bids : 0) || a.endsInMin - b.endsInMin);
  const lot = lots.find((l) => l.id === id);
  return (
    <>
      <LotFilters f={f} set={set} found={list.length} />
      <div className="mt-[14px] flex items-center justify-between gap-[12px]">
        <p className="text-[14px] text-muted" aria-live="polite">
          <b className="font-semibold text-ink">{list.length}</b> {list.length === 1 ? "property" : "properties"}
          {list.length < lots.length && (
            <button type="button" onClick={() => setF(START)} className="ml-[10px] font-semibold text-brand-600 hover:underline">
              Clear filters
            </button>
          )}
        </p>
        <Dropdown label="Sort" align="right" icon={<ArrowUpDown className="size-[15px]" />} value={sort} onChange={setSort} options={SORTS} className="w-[172px]" />
      </div>
      {!list.length && (
        <div className={`mt-[14px] rounded-[16px] px-[20px] py-[34px] text-center ${plain ? "bg-white ring-1 ring-line/80" : "bg-page"}`}>
          <p className="text-[15.5px] font-semibold text-ink">Nothing like that is up for auction right now</p>
          <p className="mt-[4px] text-[14px] text-muted">Try another city, or take off a filter.</p>
          <button type="button" onClick={() => setF(START)} className="mt-[14px] h-[42px] rounded-[11px] border border-line bg-white px-[20px] text-[14px] font-semibold text-ink hover:border-brand-400">
            See everything
          </button>
        </div>
      )}
      <ul className={`mt-[14px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 lg:gap-[18px] ${plain ? "xl:grid-cols-3" : "lg:grid-cols-3 xl:grid-cols-4"}`}>
        {list.map((l) => {
          const s = left(l);
          const my = mine(l);
          return (
            <li key={l.id} className="flex flex-col rounded-[16px] border border-line bg-white p-[9px]">
              <div className="relative aspect-[16/10] overflow-hidden rounded-[10px] bg-page">
                <Image src={l.img} alt="" fill sizes="(min-width: 1280px) 330px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                <VerifiedMark verified={l.verified} className="absolute top-[9px] left-[9px]" />
                <span className={`absolute bottom-[9px] left-[9px] flex items-center gap-[6px] rounded-[7px] px-[9px] py-[5px] text-[12.5px] font-medium text-white tabular-nums ${s < 600 ? "bg-[#b42318]" : "bg-navy-900/85"}`}>
                  <Clock3 className="size-[14px]" strokeWidth={2} /> {timeLeft(s)}
                </span>
                <button type="button" onClick={() => setLook(l)} aria-label={`View all photos of ${l.title}`} title="View all photos" className="absolute right-[9px] bottom-[9px] flex h-[30px] items-center gap-[6px] rounded-full bg-[#0b1f44]/75 px-[11px] text-[12.5px] font-medium text-white tabular-nums transition hover:bg-[#0b1f44]">
                  <Images className="size-[14px]" strokeWidth={2} /> {photosFor(l.kind, l.img).length}
                </button>
              </div>
              <div className="flex flex-1 flex-col px-[6px] pt-[12px] pb-[6px]">
                <h3 className="truncate text-[15.5px] font-semibold text-ink">{l.title}</h3>
                <p className="truncate text-[13px] text-muted">
                  {l.society}, {l.city} · {l.area}
                </p>
                <p className="mt-[12px] flex items-baseline justify-between gap-[10px] text-[13px] text-muted">
                  Highest offer now <span className="whitespace-nowrap">{l.bids + bids.filter((b) => b.ref === l.id).length} offers</span>
                </p>
                <p className="font-display mt-[1px] mb-[13px] text-[22px] leading-tight font-bold text-ink tabular-nums">{bidPrice(now(l))}</p>
                <BidBar lot={l} now={now(l)} />
                <PostedBy by={l.by} className="mt-[12px] border-t border-line pt-[11px]" />
                <div className="mt-auto pt-[14px]">
                  {my >= now(l) ? (
                    <p className="flex h-[42px] items-center justify-center gap-[7px] rounded-[10px] bg-[#E9F8F1] text-[14px] font-medium text-verified-dark">
                      <Check className="size-[16px]" strokeWidth={2.4} /> Your offer is the highest
                    </p>
                  ) : (
                    <button type="button" disabled={s <= 0} onClick={() => setId(l.id)} className="btn-primary h-[42px] w-full rounded-[10px] text-[14px] font-semibold disabled:opacity-50">
                      {s <= 0 ? "Closed" : "Make an offer"}
                    </button>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {look && <PhotoViewer photos={photosFor(look.kind, look.img)} title={look.title} grid onClose={() => setLook(null)} />}
      {lot && <Bid lot={lot} from={now(lot)} left={timeLeft(left(lot))} onClose={() => setId(null)} />}
    </>
  );
}

function Bid({ lot, from, left, onClose }: { lot: Lot; from: number; left: string; onClose: () => void }) {
  const { user } = useAccount();
  const path = usePathname();
  const offers = [1, 2, 5, 10].map((k) => from + lot.step * k);
  const [amount, setAmount] = useState(offers[0]);
  return (
    <Sheet
      title={user ? "Make an offer" : "Sign in to make an offer"}
      onClose={onClose}
      footer={
        user ? (
          <button
            type="button"
            onClick={() => {
              addRequest({ kind: "bid", name: user.name, phone: user.phone, about: `${lot.title}, ${lot.society}, ${lot.city}`, ref: lot.id, amount });
              onClose();
            }}
            className="btn-primary h-[46px] w-full rounded-[11px] text-[15px] font-semibold"
          >
            Offer {bidPrice(amount)}
          </button>
        ) : (
          <Link href={`/sign-in?next=${encodeURIComponent(path)}`} className="btn-primary grid h-[46px] w-full place-items-center rounded-[11px] text-[15px] font-semibold">
            Sign in or create an account
          </Link>
        )
      }
    >
      <PhotoSet photos={photosFor(lot.kind, lot.img)} title={lot.title} ratio="aspect-[16/8]" />
      <div className="mt-[14px]">
        <span className="min-w-0">
          <span className="block truncate text-[15.5px] font-semibold text-ink">{lot.title}</span>
          <span className="block truncate text-[13px] text-muted">
            {lot.place}, {lot.society}, {lot.city}
          </span>
          <span className="block text-[13px] text-muted">{left}</span>
        </span>
      </div>
      {!lot.verified && (
        <p className="mt-[14px] flex gap-[9px] rounded-[11px] border border-[#f1d9ae] bg-[#FFF6EA] px-[13px] py-[10px] text-[13.5px] leading-relaxed text-[#5e3a04]">
          <ShieldAlert aria-hidden className="mt-[2px] size-[17px] shrink-0 text-[#b46a00]" />
          <span>
            <b className="font-semibold">You are viewing a non-verified property.</b> We have not checked its papers yet. Visit it and check them before you pay anything.
          </span>
        </p>
      )}
      <div className="mt-[16px] border-y border-line py-[14px]">
        <p className="mb-[14px] flex items-baseline justify-between text-[14px] text-muted">
          Highest offer now <b className="font-display text-[19px] font-bold text-ink tabular-nums">{bidPrice(from)}</b>
        </p>
        <BidBar lot={lot} now={from} />
        <PostedBy by={lot.by} className="mt-[13px]" />
      </div>
      {user ? (
        <>
          <p className="mt-[16px] text-[13.5px] font-medium text-ink">Your offer</p>
          <div className="mt-[8px] grid grid-cols-2 gap-[8px]">
            {offers.map((o) => (
              <button key={o} type="button" aria-pressed={amount === o} onClick={() => setAmount(o)} className={`h-[46px] rounded-[10px] border text-[14.5px] tabular-nums transition ${amount === o ? "border-brand-600 bg-brand-50 font-semibold text-brand-700" : "border-line text-ink hover:border-brand-400"}`}>
                {bidPrice(o)}
              </button>
            ))}
          </div>
          <p className="mt-[14px] text-[13px] leading-relaxed text-muted">You pay nothing now. If you win, we call you to check your papers and take the deposit.</p>
        </>
      ) : (
        <p className="mt-[16px] text-[14px] leading-relaxed text-muted">We need your name and number so we can call you if you win. It’s free.</p>
      )}
    </Sheet>
  );
}
