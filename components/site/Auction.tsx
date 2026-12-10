"use client";

import Image from "next/image";
import { Gavel, Timer, TrendingUp, Trophy, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { formatPKR } from "@/lib/listings";
import type { Lot } from "@/lib/market";

type Live = Lot & { mine: boolean; flash: number; history: { who: string; amt: number }[] };
const RIVALS = ["Bidder 2041", "Bidder 1187", "Bidder 3320", "Bidder 0915"];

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
    lots.map((l) => ({ ...l, mine: false, flash: 0, history: [1, 2, 3].map((k) => ({ who: RIVALS[(k + l.bids) % RIVALS.length], amt: l.current - (k - 1) * l.step })) })),
  );
  const [sel, setSel] = useState(lots[0]?.id);

  useEffect(() => {
    start.current = Date.now();
    setNow(start.current);
    const t = setInterval(() => setNow(Date.now()), 1000);
    // a rival bid lands every so often, on a random open lot
    const r = setInterval(() => {
      setLive((ls) => {
        const i = Math.floor(Math.random() * ls.length);
        return ls.map((l, j) => (j === i ? { ...l, current: l.current + l.step, bids: l.bids + 1, mine: false, flash: Date.now(), history: [{ who: RIVALS[Math.floor(Math.random() * RIVALS.length)], amt: l.current + l.step }, ...l.history].slice(0, 6) } : l));
      });
    }, 14000);
    return () => {
      clearInterval(t);
      clearInterval(r);
    };
  }, []);

  const left = (l: Lot) => (now == null ? l.endsInMin * 60 : Math.max(0, Math.round(l.endsInMin * 60 - (now - start.current) / 1000)));
  const bid = (id: string) =>
    setLive((ls) => ls.map((l) => (l.id === id ? { ...l, current: l.current + l.step, bids: l.bids + 1, mine: true, flash: Date.now(), history: [{ who: "You", amt: l.current + l.step }, ...l.history].slice(0, 6) } : l)));
  const cur = live.find((l) => l.id === sel) ?? live[0];

  return (
    <div className="grid grid-cols-1 gap-[16px] xl:grid-cols-[minmax(0,1fr)_380px]">
      <div className="grid grid-cols-1 gap-[14px] md:grid-cols-2">
        {live.map((l) => {
          const sec = left(l);
          const soon = sec > 0 && sec < 3600;
          return (
            <div key={l.id} onClick={() => setSel(l.id)} className={`card cursor-pointer overflow-hidden transition ${sel === l.id ? "ring-2 ring-brand-500" : "hover:-translate-y-[2px]"}`}>
              <div className="relative aspect-[16/9]">
                <Image src={l.img} alt={l.title} fill sizes="(min-width:768px) 40vw, 92vw" className="object-cover" />
                <span className={`absolute top-[10px] left-[10px] flex items-center gap-[5px] rounded-full px-[9px] py-[4px] text-[12px] font-bold tabular-nums backdrop-blur ${soon ? "bg-[#fee2e2]/95 text-[#b91c1c]" : "bg-white/92 text-ink"}`}>
                  <Timer className="size-[13px]" /> {clock(sec)}
                </span>
                {l.tag && <span className="absolute top-[10px] right-[10px] rounded-full bg-brand-600 px-[9px] py-[4px] text-[11.5px] font-bold text-white">{l.tag}</span>}
                <span className="absolute bottom-[10px] left-[10px] rounded-full bg-black/55 px-[9px] py-[3px] text-[11.5px] font-semibold text-white">Lot {l.id}</span>
              </div>
              <div className="p-[14px]">
                <div className="text-[15.5px] font-bold text-ink">{l.title}</div>
                <div className="truncate text-[12.5px] text-muted">{l.place}</div>
                <div className="mt-[10px] flex items-end justify-between">
                  <div>
                    <div className="text-[11.5px] font-semibold text-muted">Current bid</div>
                    <div key={l.flash} className={`text-[19px] font-extrabold tabular-nums ${l.flash ? "pop-in" : ""} ${l.mine ? "text-verified-dark" : "text-brand-700"}`}>
                      {formatPKR(l.current)}
                    </div>
                  </div>
                  <div className="flex items-center gap-[4px] text-[12.5px] font-semibold text-muted">
                    <Users className="size-[13px]" /> {l.bids} bids
                  </div>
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
          <div className="rounded-[20px] bg-[linear-gradient(160deg,#0f2a5a,#1765c9)] p-[20px] text-white">
            <div className="text-[12px] font-bold tracking-[0.14em] text-white/70 uppercase">Lot {cur.id} · Bid ladder</div>
            <div className="mt-[6px] text-[17px] font-bold">{cur.title}</div>
            {cur.mine ? (
              <div className="pop-in mt-[12px] flex items-center gap-[8px] rounded-[12px] bg-white/12 px-[12px] py-[9px] text-[13.5px] font-semibold">
                <Trophy className="size-[16px] text-[#fcd34d]" /> You’re the highest bidder
              </div>
            ) : (
              <div className="mt-[12px] flex items-center gap-[8px] rounded-[12px] bg-white/10 px-[12px] py-[9px] text-[13px] text-white/85">
                <TrendingUp className="size-[15px]" /> {formatPKR(cur.current - cur.reserve, { short: true })} above reserve
              </div>
            )}
            <ol className="mt-[14px] space-y-[6px]">
              {cur.history.map((h, i) => (
                <li key={`${h.amt}-${i}`} className={`flex items-center justify-between rounded-[10px] px-[12px] py-[8px] text-[13.5px] tabular-nums ${i === 0 ? "bg-white text-ink" : "bg-white/8 text-white/85"}`}>
                  <span className={h.who === "You" ? "font-bold" : ""}>{h.who}</span>
                  <span className="font-bold">{h.amt.toLocaleString("en-PK")}</span>
                </li>
              ))}
            </ol>
            <p className="mt-[14px] text-[11.5px] leading-relaxed text-white/60">Bids are binding once the auction is verified. A 2% refundable deposit is held when you register to bid.</p>
          </div>
        </aside>
      )}
    </div>
  );
}
