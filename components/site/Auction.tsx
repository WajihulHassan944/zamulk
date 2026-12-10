"use client";

import Image from "next/image";
import { Gavel, Heart, Ruler, ShieldCheck, Timer, Trophy, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { formatPKR } from "@/lib/listings";
import type { Lot } from "@/lib/market";

type Live = Lot & { mine: boolean; flash: number; history: { who: string; amt: number; ago: string }[] };
const RIVALS = ["Bidder 2041", "Bidder 1187", "Bidder 3320", "Bidder 0915"];
const KINDS = ["All lots", "Plots", "Houses", "Commercial"] as const;
const kindOf = (l: Lot) => (/shop|commercial|office/i.test(l.title) ? "Commercial" : /plot/i.test(l.title) ? "Plots" : "Houses");

function clock(sec: number) {
  if (sec <= 0) return "Closed";
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return h ? `${h}h ${String(m).padStart(2, "0")}m` : `${m}:${String(s).padStart(2, "0")}`;
}

/** Live auction floor: countdowns, a bid ladder per lot and the occasional rival bid. Simulated client-side. */
export function AuctionFloor({ lots }: { lots: Lot[] }) {
  const [now, setNow] = useState<number | null>(null);
  const start = useRef(0);
  const [live, setLive] = useState<Live[]>(() =>
    lots.map((l) => ({ ...l, mine: false, flash: 0, history: [1, 2, 3, 4].map((k) => ({ who: RIVALS[(k + l.bids) % RIVALS.length], amt: l.current - (k - 1) * l.step, ago: `${k * 3 + 1} min ago` })) })),
  );
  const [sel, setSel] = useState(lots[0]?.id);
  const [kind, setKind] = useState<(typeof KINDS)[number]>("All lots");
  const [steps, setSteps] = useState(1);
  const [watch, setWatch] = useState<string[]>([]);

  useEffect(() => {
    start.current = Date.now();
    setNow(start.current);
    const t = setInterval(() => setNow(Date.now()), 1000);
    // a rival bid lands every so often, on a random open lot
    const r = setInterval(() => {
      setLive((ls) => {
        const i = Math.floor(Math.random() * ls.length);
        return ls.map((l, j) => (j === i ? { ...l, current: l.current + l.step, bids: l.bids + 1, mine: false, flash: Date.now(), history: [{ who: RIVALS[Math.floor(Math.random() * RIVALS.length)], amt: l.current + l.step, ago: "just now" }, ...l.history].slice(0, 6) } : l));
      });
    }, 14000);
    return () => {
      clearInterval(t);
      clearInterval(r);
    };
  }, []);

  const left = (l: Lot) => (now == null ? l.endsInMin * 60 : Math.max(0, Math.round(l.endsInMin * 60 - (now - start.current) / 1000)));
  const bid = (id: string, n = 1) =>
    setLive((ls) => ls.map((l) => (l.id === id ? { ...l, current: l.current + l.step * n, bids: l.bids + 1, mine: true, flash: Date.now(), history: [{ who: "You", amt: l.current + l.step * n, ago: "just now" }, ...l.history].slice(0, 6) } : l)));
  const shown = live.filter((l) => kind === "All lots" || kindOf(l) === kind).sort((a, b) => a.endsInMin - b.endsInMin);
  const cur = live.find((l) => l.id === sel) ?? live[0];
  const curSec = cur ? left(cur) : 0;

  return (
    <>
      <div className="flex flex-wrap items-center gap-[8px]">
        {KINDS.map((k) => {
          const n = k === "All lots" ? live.length : live.filter((l) => kindOf(l) === k).length;
          return (
            <button key={k} onClick={() => setKind(k)} aria-pressed={kind === k} className={`flex h-[38px] items-center gap-[7px] rounded-full border px-[14px] text-[13.5px] font-semibold transition ${kind === k ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-white text-ink hover:border-brand-300"}`}>
              {k}
              <span className={`rounded-full px-[6px] text-[11.5px] ${kind === k ? "bg-white/20" : "bg-page text-muted"}`}>{n}</span>
            </button>
          );
        })}
        <span className="ml-auto flex items-center gap-[6px] text-[13px] text-muted">
          <Timer className="size-[14px]" /> Sorted by closing soonest
        </span>
      </div>

      <div className="mt-[14px] grid grid-cols-1 gap-[16px] xl:grid-cols-[minmax(0,1fr)_390px]">
        <div className="grid grid-cols-1 content-start gap-[14px] md:grid-cols-2">
          {shown.map((l) => {
            const sec = left(l);
            const soon = sec > 0 && sec < 3600;
            const over = l.current - l.reserve;
            const watched = watch.includes(l.id);
            return (
              <div
                key={l.id}
                role="button"
                tabIndex={0}
                onClick={() => setSel(l.id)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setSel(l.id)}
                className={`card group cursor-pointer overflow-hidden transition ${sel === l.id ? "ring-2 ring-brand-500" : "hover:-translate-y-[2px]"}`}
              >
                <div className="relative aspect-[16/9] overflow-hidden">
                  <Image src={l.img} alt={l.title} fill sizes="(min-width:768px) 40vw, 92vw" className="object-cover transition duration-700 group-hover:scale-[1.04]" />
                  <span className={`absolute top-[10px] left-[10px] flex items-center gap-[5px] rounded-full px-[9px] py-[4px] text-[12px] font-bold tabular-nums backdrop-blur ${soon ? "bg-[#fee2e2]/95 text-[#b91c1c]" : "bg-white/92 text-ink"}`}>
                    <Timer className="size-[13px]" /> {clock(sec)}
                  </span>
                  <button
                    aria-label={watched ? "Stop watching this lot" : "Watch this lot"}
                    aria-pressed={watched}
                    onClick={(e) => {
                      e.stopPropagation();
                      setWatch((w) => (watched ? w.filter((x) => x !== l.id) : [...w, l.id]));
                    }}
                    className="absolute top-[10px] right-[10px] grid size-[32px] place-items-center rounded-full bg-white/92 text-ink backdrop-blur transition hover:scale-105"
                  >
                    <Heart className={`size-[15px] ${watched ? "fill-[#ef4444] text-[#ef4444]" : ""}`} />
                  </button>
                  <span className="absolute bottom-[10px] left-[10px] flex gap-[6px]">
                    <span className="rounded-full bg-black/55 px-[9px] py-[3px] text-[11.5px] font-semibold text-white">Lot {l.id}</span>
                    {l.tag && <span className="rounded-full bg-brand-600 px-[9px] py-[3px] text-[11.5px] font-bold text-white">{l.tag}</span>}
                  </span>
                </div>
                <div className="p-[14px]">
                  <div className="text-[15px] font-bold text-ink">{l.title}</div>
                  <div className="mt-[1px] flex items-center gap-[10px] text-[12.5px] text-muted">
                    <span className="truncate">{l.place}</span>
                    <span className="flex shrink-0 items-center gap-[4px]">
                      <Ruler className="size-[12px]" /> {l.area}
                    </span>
                  </div>
                  <div className="mt-[10px] flex items-end justify-between">
                    <div>
                      <div className="text-[11.5px] font-semibold text-muted">Current bid</div>
                      <div key={l.flash} className={`font-display text-[19px] font-extrabold tabular-nums ${l.flash ? "pop-in" : ""} ${l.mine ? "text-verified-dark" : "text-ink"}`}>
                        {formatPKR(l.current, { short: true })}
                      </div>
                    </div>
                    <div className="flex items-center gap-[4px] text-[12.5px] font-semibold text-muted">
                      <Users className="size-[13px]" /> {l.bids} bids
                    </div>
                  </div>
                  <div className="mt-[8px] flex items-center gap-[8px] text-[11.5px] font-semibold">
                    <span className="h-[5px] flex-1 overflow-hidden rounded-full bg-page">
                      <span className="block h-full rounded-full bg-verified" style={{ width: "100%" }} />
                    </span>
                    <span className="text-verified-dark">Reserve met · +{formatPKR(over, { short: true })}</span>
                  </div>
                  <button
                    disabled={sec === 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSel(l.id);
                      bid(l.id);
                    }}
                    className="btn-primary mt-[12px] flex h-[42px] w-full items-center justify-center gap-[7px] rounded-[11px] text-[14px] font-semibold disabled:opacity-50"
                  >
                    <Gavel className="size-[15px]" /> Bid PKR {(l.current + l.step).toLocaleString("en-PK")}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {cur && (
          <aside className="xl:sticky xl:top-[110px] xl:self-start">
            <div className="overflow-hidden rounded-[20px] bg-[linear-gradient(160deg,#0b1f44,#123a7a_55%,#1765c9)] text-white shadow-[0_24px_50px_-30px_rgb(11_31_68/0.8)]">
              <div className="relative h-[120px]">
                <Image src={cur.img} alt="" fill sizes="390px" className="object-cover opacity-70" />
                <span className="absolute inset-0 bg-[linear-gradient(180deg,transparent,#0b1f44)]" />
                <span className="absolute bottom-[10px] left-[18px]">
                  <span className="block text-[11.5px] font-bold tracking-[0.14em] text-white/70 uppercase">Lot {cur.id}</span>
                  <span className="block text-[17px] font-bold">{cur.title}</span>
                </span>
              </div>
              <div className="p-[18px] pt-[12px]">
                <div className="grid grid-cols-2 gap-[8px]">
                  <div className="rounded-[12px] bg-white/10 px-[12px] py-[10px]">
                    <div className="text-[11.5px] text-white/70">Closes in</div>
                    <div className={`font-display text-[19px] font-extrabold tabular-nums ${curSec > 0 && curSec < 3600 ? "text-[#fca5a5]" : ""}`}>{clock(curSec)}</div>
                  </div>
                  <div className="rounded-[12px] bg-white/10 px-[12px] py-[10px]">
                    <div className="text-[11.5px] text-white/70">Current bid</div>
                    <div key={cur.flash} className={`font-display text-[19px] font-extrabold tabular-nums ${cur.flash ? "pop-in" : ""}`}>
                      {formatPKR(cur.current, { short: true })}
                    </div>
                  </div>
                </div>

                {cur.mine ? (
                  <div className="pop-in mt-[10px] flex items-center gap-[8px] rounded-[12px] bg-[#16a34a]/25 px-[12px] py-[9px] text-[13.5px] font-semibold">
                    <Trophy className="size-[16px] text-[#fcd34d]" /> You’re the highest bidder
                  </div>
                ) : (
                  <div className="mt-[10px] flex items-center gap-[8px] rounded-[12px] bg-white/10 px-[12px] py-[9px] text-[13px] text-white/85">
                    <ShieldCheck className="size-[15px] text-[#7ee2a8]" /> Reserve met, {formatPKR(cur.current - cur.reserve, { short: true })} above
                  </div>
                )}

                <div className="mt-[14px] text-[12px] font-semibold text-white/70">Your bid</div>
                <div className="mt-[6px] grid grid-cols-3 gap-[6px]">
                  {[1, 2, 4].map((n) => (
                    <button key={n} onClick={() => setSteps(n)} aria-pressed={steps === n} className={`h-[36px] rounded-[10px] text-[12.5px] font-semibold tabular-nums transition ${steps === n ? "bg-white text-brand-700" : "bg-white/10 text-white hover:bg-white/15"}`}>
                      +{formatPKR(cur.step * n, { short: true })}
                    </button>
                  ))}
                </div>
                <button disabled={curSec === 0} onClick={() => bid(cur.id, steps)} className="mt-[8px] flex h-[46px] w-full items-center justify-center gap-[8px] rounded-[12px] bg-white text-[14.5px] font-semibold text-brand-700 transition hover:bg-brand-50 disabled:opacity-50">
                  <Gavel className="size-[16px]" /> Place bid · PKR {(cur.current + cur.step * steps).toLocaleString("en-PK")}
                </button>

                <div className="mt-[16px] flex items-center justify-between text-[12px] font-semibold text-white/70">
                  <span>Bid ladder</span>
                  <span>{cur.bids} bids</span>
                </div>
                <ol className="mt-[6px] space-y-[5px]">
                  {cur.history.slice(0, 5).map((h, i) => (
                    <li key={`${h.amt}-${i}`} className={`flex items-center justify-between rounded-[10px] px-[12px] py-[7px] text-[13px] tabular-nums ${i === 0 ? "bg-white text-ink" : "bg-white/8 text-white/85"}`}>
                      <span className={h.who === "You" ? "font-bold" : ""}>
                        {h.who} <span className={`text-[11.5px] ${i === 0 ? "text-muted" : "text-white/55"}`}>· {h.ago}</span>
                      </span>
                      <span className="font-bold">{h.amt.toLocaleString("en-PK")}</span>
                    </li>
                  ))}
                </ol>
                <p className="mt-[12px] text-[11.5px] leading-relaxed text-white/60">Bids are binding once the auction is verified. A 2% refundable deposit is held when you register to bid. Late bids add two minutes to the clock.</p>
              </div>
            </div>
          </aside>
        )}
      </div>
    </>
  );
}
