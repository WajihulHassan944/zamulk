"use client";

/**
 * The investor auction room: a landing band with drifting lots and an area search, a sign-in gate
 * with 12 free credits (1 credit unlocks a lot), time-left-first lot cards, a bid "bucket" funnel
 * your bids fly into, and a real-time sold feed on the same screen. All simulated in the browser.
 */
import Image from "next/image";
import Link from "next/link";
import { createPortal } from "react-dom";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type Ref } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Coins,
  FileCheck2,
  Gavel,
  Lock,
  LogOut,
  MapPin,
  Network,
  Search,
  ShieldCheck,
  Sparkles,
  Timer,
  TrendingUp,
  Trophy,
  Unlock,
  X,
} from "lucide-react";
import { formatPKR } from "@/lib/listings";
import type { Lot } from "@/lib/market";
import { shortlist, useShortlist } from "@/lib/shortlist";

/* ───────────────────────── member store (browser only) ───────────────────────── */

type MyBid = { lot: string; amt: number; at: number };
type Member = { name: string; phone: string; credits: number; unlocked: string[]; bids: MyBid[] } | null;
const KEY = "zamulk-auction-v1";
export const FREE_CREDITS = 12;

let member: Member = null;
let loaded = false;
const subs = new Set<() => void>();
function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    member = JSON.parse(localStorage.getItem(KEY) || "null");
  } catch {}
}
function save(next: Member) {
  member = next;
  try {
    if (next) localStorage.setItem(KEY, JSON.stringify(next));
    else localStorage.removeItem(KEY);
  } catch {}
  subs.forEach((f) => f());
}
const useMember = () =>
  useSyncExternalStore(
    (f) => {
      load();
      subs.add(f);
      return () => subs.delete(f);
    },
    () => (load(), member),
    () => null,
  );

/* ───────────────────────── a shared 1-second clock ───────────────────────── */

let T0 = 0;
const useNow = () =>
  useSyncExternalStore(
    (f) => {
      if (!T0) T0 = Math.floor(Date.now() / 1000);
      const t = setInterval(f, 1000);
      return () => clearInterval(t);
    },
    () => Math.floor(Date.now() / 1000),
    () => 0,
  );
const secsLeft = (l: Lot, now: number) => (now && T0 ? Math.max(0, l.endsInMin * 60 - (now - T0)) : l.endsInMin * 60);
/** wall-clock stamp for event handlers */
const stamp = () => Date.now();
const pad = (n: number) => String(n).padStart(2, "0");
const hms = (s: number) => [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60];
const below = (l: Lot, amt = l.current) => Math.round(((l.market - amt) / l.market) * 100);
const RIVALS = ["Bidder 2041", "Bidder 1187", "Bidder 3320", "Bidder 0915", "Bidder 4472"];
const KINDS = ["All lots", "Plots", "Houses", "Commercial"] as const;
const kindOf = (l: Lot) => (/shop|commercial/i.test(l.title) ? "Commercial" : /plot/i.test(l.title) ? "Plots" : "Houses");
const SOURCE: Record<NonNullable<Lot["source"]>, string> = { assessment: "Auto-listed from assessment", agency: "Agency inventory", bank: "Bank recovery" };

/* ───────────────────────── the room ───────────────────────── */

type Live = Lot & { leader: string; flash: number };
type Sold = { id: string; title: string; place: string; price: number; reserve: number; market: number; at: number };

const SOLD_POOL: Omit<Sold, "id" | "at">[] = [
  { title: "8 Marla house, Overseas B", place: "Bahria Town Phase 8", price: 17_400_000, reserve: 15_900_000, market: 20_600_000 },
  { title: "1 Kanal plot, Sector E", place: "Bahria Town Phase 8", price: 27_900_000, reserve: 26_000_000, market: 33_000_000 },
  { title: "Ground-floor shop, Civic Centre", place: "Bahria Town Phase 4", price: 31_500_000, reserve: 30_000_000, market: 37_200_000 },
  { title: "5 Marla plot, Block C", place: "Gulberg Greens", price: 6_950_000, reserve: 6_200_000, market: 8_300_000 },
  { title: "10 Marla house, Sector Y", place: "DHA Phase 6, Lahore", price: 38_200_000, reserve: 36_000_000, market: 45_500_000 },
  { title: "2-bed flat, Tower 1", place: "DHA City, Karachi", price: 12_900_000, reserve: 12_000_000, market: 15_100_000 },
  { title: "7 Marla plot, Block D", place: "B-17 Multi Gardens", price: 9_350_000, reserve: 8_700_000, market: 11_200_000 },
];

export function AuctionRoom({ lots }: { lots: Lot[] }) {
  const me = useMember();
  const now = useNow();
  const lead = useShortlist().lead;
  const [live, setLive] = useState<Live[]>(() => lots.map((l, i) => ({ ...l, leader: RIVALS[i % RIVALS.length], flash: 0 })));
  const [sold, setSold] = useState<Sold[]>(() => SOLD_POOL.slice(0, 4).map((s, i) => ({ ...s, id: `s${i}`, at: -(i * 7 + 3) * 60 })));
  const [area, setArea] = useState("All areas");
  const [kind, setKind] = useState<(typeof KINDS)[number]>("All lots");
  const [toast, setToast] = useState<{ msg: string; tone: "ok" | "warn" } | null>(null);
  const [flights, setFlights] = useState<{ id: number; x: number; y: number; tx: number; ty: number; label: string }[]>([]);
  const bucketRef = useRef<HTMLDivElement>(null);
  const floorRef = useRef<HTMLDivElement>(null);
  const meRef = useRef(me);
  useEffect(() => {
    meRef.current = me;
  }, [me]);

  // rival bids, and lots selling elsewhere, keep the room moving
  const liveRef = useRef(live);
  useEffect(() => {
    liveRef.current = live;
  }, [live]);
  useEffect(() => {
    let n = 4;
    const r = setInterval(() => {
      const open = liveRef.current.filter((l) => secsLeft(l, Math.floor(Date.now() / 1000)) > 0);
      if (!open.length) return;
      const pick = open[Math.floor(Math.random() * open.length)];
      if (pick.leader === "You") setToast({ msg: `Outbid on Lot ${pick.id}. Rebid to stay in.`, tone: "warn" });
      const who = RIVALS[Math.floor(Math.random() * RIVALS.length)];
      setLive((ls) => ls.map((l) => (l.id === pick.id ? { ...l, current: l.current + l.step, bids: l.bids + 1, leader: who, flash: Date.now() } : l)));
    }, 15000);
    const s = setInterval(() => {
      const base = SOLD_POOL[n++ % SOLD_POOL.length];
      setSold((xs) => [{ ...base, id: `s${n}`, at: Math.floor(Date.now() / 1000) - (T0 || Math.floor(Date.now() / 1000)) }, ...xs].slice(0, 6));
    }, 22000);
    return () => {
      clearInterval(r);
      clearInterval(s);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const areas = useMemo(() => {
    const m = new Map<string, number>();
    live.forEach((l) => m.set(l.society, (m.get(l.society) ?? 0) + 1));
    return [...m.entries()];
  }, [live]);
  const shown = live
    .filter((l) => (area === "All areas" || l.society === area) && (kind === "All lots" || kindOf(l) === kind))
    .sort((a, b) => a.endsInMin - b.endsInMin);

  const goToArea = (a: string) => {
    setArea(a);
    floorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const unlock = (id: string) => {
    const m = meRef.current;
    if (!m) return;
    if (m.unlocked.includes(id)) return;
    if (m.credits < 1) return setToast({ msg: "You’ve used your free credits. Ask us on WhatsApp for more.", tone: "warn" });
    save({ ...m, credits: m.credits - 1, unlocked: [...m.unlocked, id] });
    setToast({ msg: `Lot ${id} unlocked. ${m.credits - 1} credits left.`, tone: "ok" });
  };

  const bid = (id: string, steps: number, from?: DOMRect) => {
    const m = meRef.current;
    const l = live.find((x) => x.id === id);
    if (!m || !l) return;
    const amt = l.current + l.step * steps;
    setLive((ls) => ls.map((x) => (x.id === id ? { ...x, current: amt, bids: x.bids + 1, leader: "You", flash: stamp() } : x)));
    save({ ...m, bids: [{ lot: id, amt, at: stamp() }, ...m.bids.filter((b) => b.lot !== id)] });
    const to = bucketRef.current?.getBoundingClientRect();
    if (from && to && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFlights((f) => [...f, { id: stamp(), x: from.left + from.width / 2 - 50, y: from.top, tx: to.left + to.width / 2 - 50, ty: to.top + 18, label: formatPKR(amt, { short: true }) }]);
    }
    setToast({ msg: `Bid placed on Lot ${id}: PKR ${amt.toLocaleString("en-PK")}`, tone: "ok" });
  };
  const landed = useCallback((fid: number) => setFlights((f) => f.filter((x) => x.id !== fid)), []);

  return (
    <>
      <Landing lots={live} areas={areas} onArea={goToArea} member={!!me} />

      <section ref={floorRef} id="floor" className="mx-auto max-w-[1440px] scroll-mt-[90px] px-[18px] pt-[36px] sm:px-[32px] lg:px-[44px]">
        {!me ? (
          <Gate lots={live} defaults={lead} onJoin={(name, phone) => {
            shortlist.saveLead({ name, phone });
            save({ name, phone, credits: FREE_CREDITS, unlocked: [], bids: [] });
            setToast({ msg: `Welcome, ${name.split(" ")[0]}. ${FREE_CREDITS} free credits added.`, tone: "ok" });
          }} />
        ) : (
          <>
            <Wallet me={me} onOut={() => save(null)} onMore={() => setToast({ msg: "Credit packs are coming soon. For now, ask us on WhatsApp.", tone: "ok" })} />

            <div className="mt-[16px] flex items-center gap-[8px] max-sm:-mx-[18px] max-sm:overflow-x-auto max-sm:px-[18px] max-sm:pb-[4px] max-sm:[scrollbar-width:none] sm:flex-wrap [&>*]:shrink-0">
              {[["All areas", live.length] as const, ...areas].map(([a, n]) => (
                <button key={a} onClick={() => setArea(a)} aria-pressed={area === a} className={`flex h-[36px] items-center gap-[7px] rounded-full border px-[13px] text-[13px] font-semibold transition ${area === a ? "border-navy-900 bg-navy-900 text-white" : "border-line bg-white text-ink hover:border-brand-300"}`}>
                  {a}
                  <span className={`rounded-full px-[6px] text-[11.5px] ${area === a ? "bg-white/20" : "bg-page text-muted"}`}>{n}</span>
                </button>
              ))}
              <div className="seg ml-auto flex rounded-full border border-line bg-white p-[3px]">
                {KINDS.map((k) => (
                  <button key={k} onClick={() => setKind(k)} aria-pressed={kind === k} className={`h-[30px] rounded-full px-[11px] text-[12.5px] font-semibold transition ${kind === k ? "bg-brand-600 text-white" : "text-muted hover:text-ink"}`}>
                    {k}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-[16px] grid grid-cols-1 gap-[18px] xl:grid-cols-[minmax(0,1fr)_380px]">
              <div className="order-2 grid grid-cols-1 content-start gap-[14px] md:grid-cols-2 xl:order-1">
                {shown.map((l) => (
                  <LotCard key={l.id} l={l} sec={secsLeft(l, now)} open={me.unlocked.includes(l.id)} credits={me.credits} onUnlock={() => unlock(l.id)} onBid={(n, r) => bid(l.id, n, r)} />
                ))}
                {!shown.length && (
                  <div className="card col-span-full grid place-items-center px-[20px] py-[40px] text-center text-[14px] text-muted">
                    No live lots match. <button onClick={() => (setArea("All areas"), setKind("All lots"))} className="mt-[6px] font-semibold text-brand-600">Show all lots</button>
                  </div>
                )}
              </div>
              <aside className="order-1 grid grid-cols-1 content-start gap-[12px] md:grid-cols-2 xl:sticky xl:top-[84px] xl:order-2 xl:max-h-[calc(100vh-96px)] xl:grid-cols-1 xl:self-start xl:overflow-y-auto xl:[scrollbar-width:none]">
                <Bucket ref={bucketRef} me={me} live={live} now={now} onRebid={(id) => bid(id, 1)} />
                <SoldFeed sold={sold} now={now} />
              </aside>
            </div>
          </>
        )}
      </section>

      <Extras />

      {flights.length > 0 && createPortal(flights.map((f) => <Flight key={f.id} f={f} onDone={landed} />), document.body)}
      {toast &&
        createPortal(
          <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[86px] z-[95] flex justify-center px-[14px]">
            <div className={`pop-in flex items-center gap-[8px] rounded-full px-[16px] py-[10px] text-[13.5px] font-semibold text-white shadow-float ${toast.tone === "warn" ? "bg-[#b45309]" : "bg-navy-900"}`}>
              {toast.tone === "warn" ? <Timer className="size-[15px]" /> : <Check className="size-[15px] text-[#7ee2a8]" />} {toast.msg}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

/* ───────────────────────── landing band ───────────────────────── */

function Landing({ lots, areas, onArea, member }: { lots: Live[]; areas: (readonly [string, number])[]; onArea: (a: string) => void; member: boolean }) {
  const [q, setQ] = useState("");
  const [focus, setFocus] = useState(false);
  const avg = Math.round(lots.reduce((s, l) => s + below(l), 0) / lots.length);
  const hits = areas.filter(([a]) => !q.trim() || a.toLowerCase().includes(q.trim().toLowerCase()));
  const rowA = lots.slice(0, Math.ceil(lots.length / 2));
  const rowB = lots.slice(Math.ceil(lots.length / 2));

  return (
    <section className="relative overflow-x-clip bg-[radial-gradient(120%_90%_at_80%_0%,#1b4fa0_0%,#0b1f44_55%,#071530_100%)] text-white">
      <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:44px_44px] [mask-image:linear-gradient(180deg,#000,transparent_85%)]" />
      <div className="relative mx-auto max-w-[1440px] px-[18px] pt-[34px] sm:px-[32px] lg:px-[44px] lg:pt-[48px]">
        <nav aria-label="Breadcrumb" className="text-[12.5px] text-white/60">
          <Link href="/" className="hover:text-white">Zamulk</Link> <span className="mx-[5px]">›</span> Auction room
        </nav>
        <div className="mt-[16px] grid grid-cols-1 items-end gap-[26px] lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
          <div className="min-w-0">
            <span className="hero-rise inline-flex items-center gap-[8px] rounded-full border border-[#fcd34d]/40 bg-[#fcd34d]/10 px-[11px] py-[4px] text-[12.5px] font-semibold text-[#fde68a]">
              <TrendingUp className="size-[14px]" /> For investors only
            </span>
            <h1 className="font-display mt-[12px] max-w-[640px] text-[32px] leading-[1.08] font-extrabold sm:text-[40px] xl:text-[46px]">
              Buy below market. <span className="bg-[linear-gradient(90deg,#7cc4ff,#c7e6ff)] bg-clip-text text-transparent">Built to double your ROI.</span>
            </h1>
            <p className="hero-rise mt-[12px] max-w-[560px] text-[14.5px] leading-relaxed text-white/75 lg:text-[16px]" style={{ animationDelay: "0.2s" }}>
              This room is for investors, not home buyers. Every lot is verified and priced against Zamulk’s own assessment, on average <b className="text-white">{avg}% under market</b> right now.
            </p>
          </div>

          {/* area search */}
          <div className="relative">
            <label htmlFor="auction-q" className="text-[12.5px] font-semibold text-white/70">Find live auctions in your area</label>
            <div className={`mt-[7px] flex h-[54px] items-center gap-[10px] rounded-[14px] bg-white px-[14px] text-ink shadow-[0_20px_40px_-24px_rgb(0_0_0/0.6)] ring-[3px] transition ${focus ? "ring-brand-400/60" : "ring-transparent"}`}>
              <Search className="size-[18px] text-muted" />
              <input
                id="auction-q"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onFocus={() => setFocus(true)}
                onBlur={() => setTimeout(() => setFocus(false), 150)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && hits[0]) onArea(hits[0][0]);
                }}
                placeholder="Bahria Town, DHA, Gulberg Greens…"
                className="h-full min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-[#8a96a8]"
              />
              <button onClick={() => hits[0] && onArea(hits[0][0])} className="btn-primary h-[38px] shrink-0 rounded-[10px] px-[14px] text-[13.5px] font-semibold">
                Search
              </button>
            </div>
            {focus && (
              <ul className="pop-in absolute inset-x-0 top-[calc(100%+6px)] z-30 rounded-[14px] border border-line bg-white p-[6px] text-ink shadow-float">
                {hits.length ? (
                  hits.map(([a, n]) => (
                    <li key={a}>
                      <button onMouseDown={(e) => e.preventDefault()} onClick={() => (onArea(a), setFocus(false))} className="flex w-full items-center gap-[10px] rounded-[10px] px-[10px] py-[9px] text-left text-[14px] hover:bg-page">
                        <MapPin className="size-[15px] text-brand-600" /> <span className="flex-1 font-semibold">{a}</span>
                        <span className="text-[12.5px] text-muted">{n} live {n === 1 ? "lot" : "lots"}</span>
                      </button>
                    </li>
                  ))
                ) : (
                  <li className="px-[10px] py-[10px] text-[13.5px] text-muted">No live auctions there yet. We’ll add your area soon.</li>
                )}
              </ul>
            )}
            <div className="mt-[10px] flex flex-wrap gap-[6px]">
              {areas.slice(0, 4).map(([a]) => (
                <button key={a} onClick={() => onArea(a)} className="rounded-full border border-white/20 bg-white/5 px-[10px] py-[4px] text-[12px] font-semibold text-white/85 transition hover:bg-white/15">
                  {a}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-[26px] grid grid-cols-2 gap-[10px] border-t border-white/10 pt-[18px] sm:grid-cols-4">
          {[
            [`${lots.length} lots`, "live this week"],
            [`${avg}% avg.`, "under assessed value"],
            ["Verified", "title, NOC and dues"],
            [`${FREE_CREDITS} free credits`, member ? "in your wallet" : "when you sign in"],
          ].map(([a, b]) => (
            <div key={a}>
              <div className="font-display text-[19px] font-extrabold">{a}</div>
              <div className="text-[12.5px] text-white/60">{b}</div>
            </div>
          ))}
        </div>
      </div>

      {/* drifting lots */}
      <div className="relative mt-[26px] space-y-[12px] pb-[34px]">
        {[rowA, rowB].map((row, r) => (
          <div key={r} className="marquee">
            <div className={`marquee-track ${r ? "is-rev" : ""}`}>
              {[...row, ...row, ...row].map((l, i) => (
                <button key={`${l.id}-${i}`} aria-hidden={i >= row.length || undefined} tabIndex={i >= row.length ? -1 : 0} onClick={() => onArea(l.society)} className="group flex w-[300px] shrink-0 items-center gap-[12px] rounded-[16px] border border-white/10 bg-white/[0.06] p-[8px] text-left backdrop-blur transition hover:border-white/25 hover:bg-white/10">
                  <span className="relative size-[64px] shrink-0 overflow-hidden rounded-[11px]">
                    <Image src={l.img} alt="" fill sizes="64px" className="object-cover" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-semibold">{l.title}</span>
                    <span className="block truncate text-[12px] text-white/60">{l.society}</span>
                    <span className="mt-[4px] flex items-center gap-[6px] text-[11.5px] font-semibold">
                      <span className="rounded-full bg-[#16a34a]/25 px-[7px] py-[1px] text-[#86efac]">{below(l)}% under market</span>
                      <span className="flex items-center gap-[3px] text-white/70">
                        <Lock className="size-[11px]" /> bids
                      </span>
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────── sign-in gate ───────────────────────── */

function Gate({ lots, defaults, onJoin }: { lots: Live[]; defaults: { name: string; phone: string } | null; onJoin: (name: string, phone: string) => void }) {
  const [name, setName] = useState(defaults?.name ?? "");
  const [phone, setPhone] = useState(defaults?.phone ?? "");
  const [tried, setTried] = useState(false);
  const digits = phone.replace(/\D/g, "");
  const okPhone = /^(92)?0?3\d{9}$/.test(digits);
  const okName = name.trim().length > 1;
  return (
    <div className="relative min-h-[560px] overflow-hidden rounded-[22px] border border-line bg-white">
      {/* blurred preview of the floor */}
      <div aria-hidden className="pointer-events-none grid grid-cols-1 gap-[14px] p-[16px] opacity-70 blur-[6px] select-none sm:grid-cols-2 lg:grid-cols-3">
        {lots.slice(0, 3).map((l) => (
          <div key={l.id} className="card overflow-hidden">
            <div className="relative aspect-[16/9]">
              <Image src={l.img} alt="" fill sizes="30vw" className="object-cover" />
            </div>
            <div className="space-y-[8px] p-[14px]">
              <div className="h-[14px] w-[70%] rounded bg-page" />
              <div className="h-[22px] w-[45%] rounded bg-[#e4ecf7]" />
              <div className="h-[40px] rounded-[10px] bg-brand-100" />
            </div>
          </div>
        ))}
      </div>
      <div className="absolute inset-0 grid place-items-center bg-[linear-gradient(180deg,rgb(245_248_252/0.55),rgb(245_248_252/0.92))] p-[16px]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setTried(true);
            if (okName && okPhone) onJoin(name.trim(), digits);
          }}
          className="pop-in w-full max-w-[420px] rounded-[20px] border border-line bg-white p-[20px] shadow-float"
        >
          <span className="grid size-[42px] place-items-center rounded-[12px] bg-[linear-gradient(135deg,#1875E5,#43B3F3)] text-white">
            <Lock className="size-[19px]" />
          </span>
          <h2 className="font-display mt-[12px] text-[21px] font-extrabold text-ink">Sign in to see live bidding</h2>
          <p className="mt-[4px] text-[13.5px] leading-relaxed text-muted">
            Lots, bids and documents are for signed-in investors. You get <b className="text-ink">{FREE_CREDITS} free credits</b>; one credit unlocks one lot.
          </p>
          <label className="mt-[14px] block text-[12.5px] font-semibold text-ink" htmlFor="ag-name">Your name</label>
          <input id="ag-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ali Raza" className={`mt-[5px] h-[44px] w-full rounded-[11px] border px-[12px] text-[14.5px] outline-none focus:border-brand-500 ${tried && !okName ? "border-[#ef4444]" : "border-line"}`} />
          <label className="mt-[10px] block text-[12.5px] font-semibold text-ink" htmlFor="ag-phone">Mobile number</label>
          <div className={`mt-[5px] flex h-[44px] items-center rounded-[11px] border focus-within:border-brand-500 ${tried && !okPhone ? "border-[#ef4444]" : "border-line"}`}>
            <span className="px-[12px] text-[14px] font-semibold text-muted">+92</span>
            <input id="ag-phone" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="300 1234567" className="h-full min-w-0 flex-1 bg-transparent pr-[12px] text-[14.5px] outline-none" />
          </div>
          {tried && !(okName && okPhone) && <p className="mt-[6px] text-[12.5px] text-[#dc2626]">Add your name and a Pakistani mobile number.</p>}
          <button className="btn-primary mt-[14px] flex h-[46px] w-full items-center justify-center gap-[8px] rounded-[12px] text-[14.5px] font-semibold">
            <Coins className="size-[16px]" /> Enter and claim {FREE_CREDITS} credits
          </button>
          <p className="mt-[10px] flex items-center justify-center gap-[6px] text-[12px] text-muted">
            <ShieldCheck className="size-[13px] text-verified-dark" /> We verify every bidder by phone before the first bid.
          </p>
        </form>
      </div>
    </div>
  );
}

/* ───────────────────────── wallet bar ───────────────────────── */

function Wallet({ me, onOut, onMore }: { me: NonNullable<Member>; onOut: () => void; onMore: () => void }) {
  const r = 17;
  const c = 2 * Math.PI * r;
  return (
    <div className="card flex flex-wrap items-center gap-x-[18px] gap-y-[10px] px-[16px] py-[12px]">
      <span className="relative grid size-[44px] place-items-center">
        <svg viewBox="0 0 40 40" className="absolute inset-0 -rotate-90">
          <circle cx="20" cy="20" r={r} fill="none" stroke="#e4ecf7" strokeWidth="4" />
          <circle cx="20" cy="20" r={r} fill="none" stroke="url(#cr)" strokeWidth="4" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - me.credits / FREE_CREDITS)} className="transition-[stroke-dashoffset] duration-700" />
          <defs>
            <linearGradient id="cr" x1="0" x2="1">
              <stop offset="0" stopColor="#1875E5" />
              <stop offset="1" stopColor="#43B3F3" />
            </linearGradient>
          </defs>
        </svg>
        <b className="text-[14px] text-ink tabular-nums">{me.credits}</b>
      </span>
      <div className="min-w-0">
        <div className="text-[15px] font-bold text-ink">
          {me.credits} of {FREE_CREDITS} credits left
        </div>
        <div className="text-[13px] text-muted">Salam, {me.name.split(" ")[0]}. One credit unlocks a lot’s documents, bid ladder and bidding.</div>
      </div>
      <div className="ml-auto flex items-center gap-[8px]">
        <span className="hidden items-center gap-[6px] rounded-full bg-page px-[10px] py-[5px] text-[12.5px] font-semibold text-ink sm:flex">
          <Unlock className="size-[13px] text-brand-600" /> {me.unlocked.length} unlocked
        </span>
        <button onClick={onMore} className="h-[36px] rounded-full border border-line px-[13px] text-[13px] font-semibold text-ink transition hover:border-brand-300">
          Get more credits
        </button>
        <button onClick={onOut} aria-label="Sign out of the auction room" className="grid size-[36px] place-items-center rounded-full text-muted transition hover:bg-page hover:text-ink">
          <LogOut className="size-[16px]" />
        </button>
      </div>
    </div>
  );
}

/* ───────────────────────── lot card: time left first ───────────────────────── */

const WINDOW = 7 * 3600;

function LotCard({ l, sec, open, credits, onUnlock, onBid }: { l: Live; sec: number; open: boolean; credits: number; onUnlock: () => void; onBid: (steps: number, from: DOMRect) => void }) {
  const [steps, setSteps] = useState(1);
  const [h, m, s] = hms(sec);
  const soon = sec > 0 && sec < 3600;
  const closed = sec === 0;
  const mine = l.leader === "You";
  const pct = Math.min(100, (sec / WINDOW) * 100);
  return (
    <article className={`card group overflow-hidden ${mine ? "ring-2 ring-verified/60" : ""}`}>
      <div className="relative aspect-[16/8] overflow-hidden">
        <Image src={l.img} alt={l.title} fill sizes="(min-width:1280px) 30vw, (min-width:768px) 45vw, 92vw" className="object-cover transition duration-700 group-hover:scale-[1.04]" />
        <span className="absolute inset-x-0 bottom-0 h-[60%] bg-[linear-gradient(180deg,transparent,rgb(7_21_48/0.75))]" />
        <span className="absolute top-[10px] left-[10px] flex flex-wrap gap-[6px]">
          <span className="rounded-full bg-black/55 px-[9px] py-[3px] text-[11.5px] font-semibold text-white backdrop-blur">Lot {l.id}</span>
          {l.source && (
            <span className={`flex items-center gap-[4px] rounded-full px-[9px] py-[3px] text-[11.5px] font-bold backdrop-blur ${l.source === "assessment" ? "bg-[#fcd34d] text-[#713f12]" : "bg-white/90 text-ink"}`}>
              {l.source === "assessment" && <Sparkles className="size-[11px]" />} {SOURCE[l.source]}
            </span>
          )}
        </span>
        <span className="absolute bottom-[10px] left-[12px] right-[12px] text-white">
          <span className="block text-[15px] font-bold">{l.title}</span>
          <span className="block truncate text-[12.5px] text-white/80">
            {l.place}, {l.society} · {l.area}
          </span>
        </span>
      </div>

      <div className="p-[14px]">
        {/* the clock is the headline */}
        <div className={`rounded-[14px] px-[12px] py-[10px] ${closed ? "bg-page" : soon ? "bg-[#fef2f2]" : "bg-[#f1f6fd]"}`}>
          <div className="flex items-center justify-between">
            <span className={`flex items-center gap-[6px] text-[12px] font-bold tracking-[0.06em] uppercase ${soon ? "text-[#b91c1c]" : "text-muted"}`}>
              <Timer className="size-[13px]" /> {closed ? "Closed" : soon ? "Closing soon" : "Time left"}
            </span>
            <span className="text-[12px] text-muted">{l.bids} bids</span>
          </div>
          <div className="mt-[4px] flex items-end gap-[6px] font-display tabular-nums">
            {[h, m, s].map((v, i) => (
              <span key={i} className="flex items-end gap-[6px]">
                <span className="flex flex-col items-center">
                  <span className={`min-w-[44px] rounded-[9px] bg-white px-[6px] py-[2px] text-center text-[24px] leading-tight font-extrabold shadow-[0_1px_0_#dbe5f2] ${soon ? "text-[#b91c1c]" : "text-ink"}`}>{pad(v)}</span>
                  <span className="mt-[2px] text-[10.5px] font-semibold tracking-[0.08em] text-muted uppercase">{["hrs", "min", "sec"][i]}</span>
                </span>
                {i < 2 && <span className="pb-[18px] text-[18px] font-bold text-muted">:</span>}
              </span>
            ))}
          </div>
          <span className="mt-[8px] block h-[5px] overflow-hidden rounded-full bg-white">
            <span className={`block h-full rounded-full transition-[width] duration-1000 ease-linear ${soon ? "bg-[#ef4444]" : "bg-[linear-gradient(90deg,#1875E5,#43B3F3)]"}`} style={{ width: `${pct}%` }} />
          </span>
        </div>

        <div className="mt-[12px] flex items-end justify-between gap-[10px]">
          <div className="min-w-0">
            <div className="text-[12px] font-semibold text-muted">Current bid</div>
            {open ? (
              <div key={l.flash} className={`font-display text-[20px] font-extrabold tabular-nums ${l.flash ? "pop-in" : ""} ${mine ? "text-verified-dark" : "text-ink"}`}>
                {formatPKR(l.current, { short: true })}
              </div>
            ) : (
              <div className="font-display text-[20px] font-extrabold text-ink blur-[7px] select-none" aria-label="Hidden until unlocked">
                PKR 00.0 Lakh
              </div>
            )}
          </div>
          <div className="text-right">
            <div className="text-[12px] text-muted">Assessed {formatPKR(l.market, { short: true })}</div>
            <span className="mt-[2px] inline-block rounded-full bg-[#e7f7ee] px-[8px] py-[2px] text-[12px] font-bold text-verified-dark">{below(l)}% under market</span>
          </div>
        </div>

        {!open ? (
          <button onClick={onUnlock} disabled={credits < 1} className="mt-[12px] flex h-[44px] w-full items-center justify-center gap-[8px] rounded-[12px] bg-navy-900 text-[14px] font-semibold text-white transition hover:bg-navy-700 disabled:opacity-50">
            <Unlock className="size-[15px]" /> Unlock lot · 1 credit
          </button>
        ) : closed ? (
          <div className={`mt-[12px] flex h-[44px] items-center justify-center gap-[8px] rounded-[12px] text-[14px] font-semibold ${mine ? "bg-[#e7f7ee] text-verified-dark" : "bg-page text-muted"}`}>
            {mine ? <><Trophy className="size-[15px]" /> You won this lot</> : "Auction closed"}
          </div>
        ) : (
          <>
            <div className="mt-[12px] flex items-center justify-between text-[12.5px]">
              {mine ? (
                <span className="flex items-center gap-[5px] font-semibold text-verified-dark">
                  <Trophy className="size-[13px]" /> You’re leading
                </span>
              ) : (
                <span className="text-muted">
                  Leading: <b className="text-ink">{l.leader}</b>
                </span>
              )}
              <span className="flex gap-[4px]">
                {[1, 2, 4].map((n) => (
                  <button key={n} onClick={() => setSteps(n)} aria-pressed={steps === n} className={`h-[28px] rounded-full px-[9px] text-[12px] font-semibold tabular-nums transition ${steps === n ? "bg-brand-600 text-white" : "bg-page text-ink hover:bg-brand-50"}`}>
                    +{formatPKR(l.step * n, { short: true }).replace("PKR ", "")}
                  </button>
                ))}
              </span>
            </div>
            <button onClick={(e) => onBid(steps, e.currentTarget.getBoundingClientRect())} className="btn-primary mt-[8px] flex h-[44px] w-full items-center justify-center gap-[7px] rounded-[12px] text-[14px] font-semibold">
              <Gavel className="size-[15px]" /> Bid PKR {(l.current + l.step * steps).toLocaleString("en-PK")}
            </button>
          </>
        )}
      </div>
    </article>
  );
}

/* ───────────────────────── the bid bucket (a funnel of your bids) ───────────────────────── */

function Bucket({ ref, me, live, now, onRebid }: { ref: Ref<HTMLDivElement>; me: NonNullable<Member>; live: Live[]; now: number; onRebid: (id: string) => void }) {
  const rows = me.bids
    .map((b) => ({ b, l: live.find((x) => x.id === b.lot)! }))
    .filter((r) => r.l)
    .map((r) => ({ ...r, sec: secsLeft(r.l, now), leading: r.l.leader === "You" }));
  const active = rows.filter((r) => r.sec > 0);
  const leading = active.filter((r) => r.leading);
  const won = rows.filter((r) => r.sec === 0 && r.leading);
  const committed = leading.reduce((s, r) => s + r.l.current, 0);
  const tiers = [
    ["In your bucket", active.length, "100%", "bg-[linear-gradient(180deg,#dbeafe,#c7ddfb)] text-brand-700"],
    ["Leading", leading.length, "78%", "bg-[linear-gradient(180deg,#bfe7cf,#a7dcbd)] text-verified-dark"],
    ["Won", won.length, "56%", "bg-[linear-gradient(180deg,#fde68a,#fcd34d)] text-[#713f12]"],
  ] as const;

  return (
    <div className="card p-[16px]">
      <div className="flex items-center justify-between">
        <h3 className="text-[15.5px] font-bold text-ink">Your bid bucket</h3>
        <span className="text-[12px] text-muted">{!me.bids.length ? "Empty" : committed ? `${formatPKR(committed, { short: true })} leading` : "Not leading yet"}</span>
      </div>

      {/* the funnel */}
      <div ref={ref} className="mt-[10px] space-y-[3px]">
        {tiers.map(([t, n, w, cls], i) => (
          <div key={t} className={`mx-auto flex h-[34px] items-center justify-between px-[16%] text-[13px] font-semibold transition-all duration-500 ${cls}`} style={{ width: w, clipPath: "polygon(0 0,100% 0,93% 100%,7% 100%)", borderRadius: i === 2 ? "0 0 10px 10px" : undefined }}>
            <span>{t}</span>
            <b key={n} className="pop-in font-display text-[17px] tabular-nums">{n}</b>
          </div>
        ))}
      </div>

      {rows.length ? (
        <ul className="mt-[10px] divide-y divide-line">
          {rows.slice(0, 3).map(({ b, l, sec, leading: lead }) => (
            <li key={b.lot} className="flex items-center gap-[10px] py-[9px]">
              <span className="relative size-[38px] shrink-0 overflow-hidden rounded-[9px]">
                <Image src={l.img} alt="" fill sizes="38px" className="object-cover" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold text-ink">{l.title}</span>
                <span className="block text-[12px] text-muted tabular-nums">
                  You: {formatPKR(b.amt, { short: true })} · {sec ? `${hms(sec)[0]}h ${pad(hms(sec)[1])}m left` : "closed"}
                </span>
              </span>
              {sec === 0 ? (
                <span className={`rounded-full px-[8px] py-[3px] text-[11.5px] font-bold ${lead ? "bg-[#fef3c7] text-[#92400e]" : "bg-page text-muted"}`}>{lead ? "Won" : "Lost"}</span>
              ) : lead ? (
                <span className="rounded-full bg-[#e7f7ee] px-[8px] py-[3px] text-[11.5px] font-bold text-verified-dark">Leading</span>
              ) : (
                <button onClick={() => onRebid(l.id)} className="rounded-full bg-[#fff7ed] px-[9px] py-[3px] text-[11.5px] font-bold text-[#c2410c] transition hover:bg-[#ffedd5]">
                  Outbid · rebid
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-[12px] text-center text-[13px] leading-relaxed text-muted">Unlock a lot and place a bid. It drops into your bucket and moves down the funnel as you lead and win.</p>
      )}
      {leading.length > 0 && (
        <p className="mt-[10px] rounded-[10px] bg-page px-[10px] py-[8px] text-[12px] text-muted">
          2% refundable deposit on leading bids: <b className="text-ink">{formatPKR(committed * 0.02, { short: true })}</b>, returned if you don’t win.
        </p>
      )}
    </div>
  );
}

function Flight({ f, onDone }: { f: { id: number; x: number; y: number; tx: number; ty: number; label: string }; onDone: (id: number) => void }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = el.current;
    if (!node) return;
    const a = node.animate(
      [
        { transform: `translate(${f.x}px,${f.y}px) scale(1)`, opacity: 1 },
        { transform: `translate(${(f.x + f.tx) / 2}px,${Math.min(f.y, f.ty) - 90}px) scale(1.08)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${f.tx}px,${f.ty}px) scale(0.55)`, opacity: 0.15 },
      ],
      { duration: 800, easing: "cubic-bezier(.45,0,.25,1)" },
    );
    a.onfinish = () => onDone(f.id);
    return () => a.cancel();
  }, [f, onDone]);
  return (
    <div ref={el} className="pointer-events-none fixed top-0 left-0 z-[96] flex w-[100px] items-center justify-center gap-[5px] rounded-full bg-navy-900 py-[7px] text-[12.5px] font-bold text-white shadow-float" style={{ transform: `translate(${f.x}px,${f.y}px)` }}>
      <Gavel className="size-[13px]" /> {f.label}
    </div>
  );
}

/* ───────────────────────── real-time sold feed ───────────────────────── */

function SoldFeed({ sold, now }: { sold: Sold[]; now: number }) {
  const t = now && T0 ? now - T0 : 0;
  const ago = (at: number) => {
    const m = Math.max(0, Math.floor((t - at) / 60));
    return m < 1 ? "just now" : `${m} min ago`;
  };
  return (
    <div className="card p-[16px]">
      <div className="flex items-center justify-between">
        <h3 className="text-[15.5px] font-bold text-ink">Sold just now</h3>
        <span className="flex items-center gap-[6px] text-[12px] font-bold text-[#dc2626]">
          <span className="relative flex size-[8px]">
            <span className="absolute inset-0 animate-ping rounded-full bg-[#ef4444] opacity-60 motion-reduce:animate-none" />
            <span className="relative size-[8px] rounded-full bg-[#ef4444]" />
          </span>
          Live
        </span>
      </div>
      <ul className="mt-[8px] divide-y divide-line">
        {sold.slice(0, 4).map((s, i) => (
          <li key={s.id} className={`flex items-center gap-[10px] py-[9px] ${i === 0 ? "pop-in" : ""}`}>
            <span className="grid size-[34px] shrink-0 place-items-center rounded-full bg-[#fef3c7] text-[#92400e]">
              <Gavel className="size-[15px]" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-semibold text-ink">{s.title}</span>
              <span className="block truncate text-[12px] text-muted">
                {s.place} · {ago(s.at)}
              </span>
            </span>
            <span className="text-right">
              <b className="block text-[13.5px] text-ink tabular-nums">{formatPKR(s.price, { short: true })}</b>
              <span className="block text-[11.5px] font-semibold text-verified-dark">{Math.round(((s.market - s.price) / s.market) * 100)}% under mkt</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ───────────────────────── owners opt in, agencies sync ───────────────────────── */

function Extras() {
  const [optIn, setOptIn] = useState(false);
  const [sync, setSync] = useState(false);
  return (
    <div className="mx-auto mt-[40px] grid max-w-[1440px] grid-cols-1 gap-[16px] px-[18px] sm:px-[32px] lg:grid-cols-2 lg:px-[44px]">
      <div className="card flex flex-col p-[20px]" data-reveal>
        <span className="flex w-fit items-center gap-[6px] rounded-full bg-[#fef3c7] px-[10px] py-[3px] text-[12px] font-bold text-[#92400e]">
          <Sparkles className="size-[12px]" /> For owners and agencies
        </span>
        <h3 className="font-display mt-[10px] text-[19px] font-extrabold text-ink">Assessed your property? Let it go to auction automatically.</h3>
        <p className="mt-[6px] text-[14px] leading-relaxed text-muted">When Zamulk assesses a property and the owner or agency opts in, it is listed here with the assessed value shown to investors. You set the reserve, we check documents first.</p>
        <label className="mt-[14px] flex cursor-pointer items-center justify-between gap-[12px] rounded-[14px] border border-line bg-page px-[14px] py-[12px]">
          <span>
            <span className="block text-[14px] font-semibold text-ink">Send my assessed property to the auction room</span>
            <span className="block text-[12.5px] text-muted">{optIn ? "On: your next assessment lists automatically" : "Off: nothing is listed without your say"}</span>
          </span>
          <input type="checkbox" className="peer sr-only" checked={optIn} onChange={(e) => setOptIn(e.target.checked)} />
          <span className="relative h-[26px] w-[46px] shrink-0 rounded-full bg-[#cbd5e1] transition peer-checked:bg-verified peer-focus-visible:ring-2 peer-focus-visible:ring-brand-400 after:absolute after:top-[3px] after:left-[3px] after:size-[20px] after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-[20px]" />
        </label>
        <Link href="/property-assessment" className="mt-auto flex items-center gap-[6px] pt-[14px] text-[14px] font-semibold text-brand-600 hover:text-brand-700">
          Get a free price assessment <ArrowRight className="size-[15px]" />
        </Link>
      </div>

      <div className="card relative flex flex-col overflow-hidden p-[20px]" data-reveal>
        <span className="flex w-fit items-center gap-[6px] rounded-full bg-brand-100/70 px-[10px] py-[3px] text-[12px] font-bold text-brand-700">
          <Network className="size-[12px]" /> Agency inventory sync · beta
        </span>
        <h3 className="font-display mt-[10px] text-[19px] font-extrabold text-ink">Share auction-ready stock with other verified agencies.</h3>
        <ul className="mt-[8px] space-y-[6px] text-[14px] text-muted">
          {["Sync your inventory with partner agencies in one tap", "Their investors bid on your lots, you split the commission", "Every agency is verified before it can see your stock"].map((t) => (
            <li key={t} className="flex gap-[8px]">
              <BadgeCheck className="mt-[2px] size-[15px] shrink-0 text-verified-dark" /> {t}
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-[16px]">
          {sync ? (
            <div className="pop-in flex items-center gap-[10px] rounded-[14px] bg-[#f1f6fd] px-[14px] py-[12px] text-[13.5px]">
              <FileCheck2 className="size-[18px] shrink-0 text-brand-600" />
              <span>
                <b className="block text-ink">Request received</b>
                <span className="text-muted">Pending approval from Zamulk’s founders. We’ll WhatsApp you within 2 working days.</span>
              </span>
              <button onClick={() => setSync(false)} aria-label="Withdraw request" className="ml-auto text-muted hover:text-ink">
                <X className="size-[15px]" />
              </button>
            </div>
          ) : (
            <button onClick={() => setSync(true)} className="flex h-[44px] items-center gap-[8px] rounded-[12px] bg-navy-900 px-[16px] text-[14px] font-semibold text-white transition hover:bg-navy-700">
              <Network className="size-[15px]" /> Request inventory sync
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
