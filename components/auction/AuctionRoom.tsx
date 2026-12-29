"use client";

/** The auction room, kept plain: what is for sale, the highest bid, the time left, and one button. */
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { Check, Clock3 } from "lucide-react";
import { Sheet } from "../ui/Sheet";
import { useAccount } from "@/lib/account";
import { bidPrice, type Lot } from "@/lib/market";
import { addRequest, useRequests } from "@/lib/requests";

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

export function AuctionRoom({ lots, plain }: { lots: Lot[]; /** inside a dashboard, on a grey page */ plain?: boolean }) {
  const passed = usePassed();
  const { user } = useAccount();
  const bids = useRequests().filter((r) => r.kind === "bid" && r.phone === user?.phone);
  const [city, setCity] = useState("");
  const [id, setId] = useState<string | null>(null);
  const cities = [...new Set(lots.map((l) => l.city))];
  const left = (l: Lot) => l.endsInMin * 60 - passed;
  const list = lots.filter((l) => !city || l.city === city).sort((a, b) => Number(left(a) <= 0) - Number(left(b) <= 0) || a.endsInMin - b.endsInMin);
  const mine = (l: Lot) => Math.max(0, ...bids.filter((b) => b.ref === l.id).map((b) => b.amount ?? 0));
  const now = (l: Lot) => Math.max(l.current, mine(l));
  const lot = lots.find((l) => l.id === id);
  return (
    <>
      <div role="group" aria-label="City" className="swipe-row -mx-[18px] flex gap-[8px] overflow-x-auto px-[18px] sm:mx-0 sm:px-0">
        {["", ...cities].map((c) => (
          <button key={c} type="button" aria-pressed={city === c} onClick={() => setCity(c)} className={`h-[38px] shrink-0 rounded-full border px-[16px] text-[14px] transition ${city === c ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : `border-line text-ink hover:border-brand-400 ${plain ? "bg-white" : ""}`}`}>
            {c || "All cities"}
          </button>
        ))}
      </div>
      <ul className={`mt-[18px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 lg:gap-[18px] ${plain ? "xl:grid-cols-3" : "lg:grid-cols-3 xl:grid-cols-4"}`}>
        {list.map((l) => {
          const s = left(l);
          const my = mine(l);
          return (
            <li key={l.id} className="flex flex-col rounded-[16px] border border-line bg-white p-[9px]">
              <div className="relative aspect-[16/10] overflow-hidden rounded-[10px] bg-page">
                <Image src={l.img} alt="" fill sizes="(min-width: 1280px) 330px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                <span className={`absolute bottom-[9px] left-[9px] flex items-center gap-[6px] rounded-[7px] px-[9px] py-[5px] text-[12.5px] font-medium text-white tabular-nums ${s < 600 ? "bg-[#b42318]" : "bg-navy-900/85"}`}>
                  <Clock3 className="size-[14px]" strokeWidth={2} /> {timeLeft(s)}
                </span>
              </div>
              <div className="flex flex-1 flex-col px-[6px] pt-[12px] pb-[6px]">
                <h3 className="truncate text-[15.5px] font-semibold text-ink">{l.title}</h3>
                <p className="truncate text-[13px] text-muted">
                  {l.society}, {l.city}
                </p>
                <p className="mt-[12px] text-[13px] text-muted">Highest bid</p>
                <p className="font-display text-[21px] leading-tight font-bold text-ink tabular-nums">{bidPrice(now(l))}</p>
                <p className="mt-[3px] text-[13px] text-muted">
                  {l.bids + bids.filter((b) => b.ref === l.id).length} bids · {l.area}
                </p>
                <div className="mt-auto pt-[14px]">
                  {my >= now(l) ? (
                    <p className="flex h-[42px] items-center justify-center gap-[7px] rounded-[10px] bg-[#E9F8F1] text-[14px] font-medium text-verified-dark">
                      <Check className="size-[16px]" strokeWidth={2.4} /> Your bid is the highest
                    </p>
                  ) : (
                    <button type="button" disabled={s <= 0} onClick={() => setId(l.id)} className="btn-primary h-[42px] w-full rounded-[10px] text-[14px] font-semibold disabled:opacity-50">
                      {s <= 0 ? "Closed" : "Place a bid"}
                    </button>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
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
      title={user ? "Place a bid" : "Sign in to bid"}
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
            Bid {bidPrice(amount)}
          </button>
        ) : (
          <Link href={`/sign-in?next=${encodeURIComponent(path)}`} className="btn-primary grid h-[46px] w-full place-items-center rounded-[11px] text-[15px] font-semibold">
            Sign in or create an account
          </Link>
        )
      }
    >
      <div className="flex items-center gap-[13px]">
        <span className="relative h-[62px] w-[86px] shrink-0 overflow-hidden rounded-[10px]">
          <Image src={lot.img} alt="" fill sizes="86px" className="object-cover" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[15.5px] font-semibold text-ink">{lot.title}</span>
          <span className="block truncate text-[13px] text-muted">
            {lot.place}, {lot.society}, {lot.city}
          </span>
          <span className="block text-[13px] text-muted">{left}</span>
        </span>
      </div>
      <dl className="mt-[16px] flex justify-between border-y border-line py-[12px] text-[14px]">
        <dt className="text-muted">Highest bid now</dt>
        <dd className="font-semibold text-ink tabular-nums">{bidPrice(from)}</dd>
      </dl>
      {user ? (
        <>
          <p className="mt-[16px] text-[13.5px] font-medium text-ink">Your bid</p>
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
