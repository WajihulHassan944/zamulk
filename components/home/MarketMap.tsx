"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { Map as MlMap, Marker as MlMarker } from "maplibre-gl";
import { ArrowLeft, ArrowRight, Info, Map as MapIcon, TrendingDown, TrendingUp } from "lucide-react";
import { useTween } from "../ui/useTween";
import { HomeHead, SEC } from "./Discover";
import { AreaCompare } from "./Invest";
import { TONE } from "./tones";
import {
  ALL_SOCIETIES, MARKET, changeOf, pkrLong, pkrPill, valueOf, yieldOf,
  type CityPoint, type Deal, type Kind, type Point,
} from "@/lib/marketMap";

/* Street map only: a blue heat scale. Price is not good or bad, so no red/green here. */
const HEAT = ["#d6e8fc", "#9cc8f5", "#5aa3ec", "#1875e5", "#0d3f8c"];
const NO_DATA = "#c9d3e0";
const STEPS: Record<string, number[]> = {
  "homes-sale": [1_500_000, 2_500_000, 3_500_000, 5_000_000],
  "plots-sale": [800_000, 1_200_000, 1_800_000, 2_800_000],
  "homes-rent": [6_000, 9_000, 12_000, 16_000],
};
const LEGEND: Record<string, string[]> = {
  "homes-sale": ["< 15 L", "15–25 L", "25–35 L", "35–50 L", "50 L +"],
  "plots-sale": ["< 8 L", "8–12 L", "12–18 L", "18–28 L", "28 L +"],
  "homes-rent": ["< 6K", "6–9K", "9–12K", "12–16K", "16K +"],
};
const segKey = (k: Kind, d: Deal) => `${k}-${d}`;
const bucket = (v: number, k: Kind, d: Deal) => {
  const s = STEPS[segKey(k, d)] ?? [];
  let i = 0;
  while (i < s.length && v >= s[i]) i++;
  return i;
};

const OSM_STYLE = "https://tiles.openfreemap.org/styles/positron";
/** The street map never scrolls past this longitude: the eastern border is just beyond Lahore. */
const EAST_LIMIT = 74.6;

/* ---------- the painted map ----------
 * public/img/pakistan-relief.webp is cut to the official outline (Natural Earth, Pakistan view), 1176 × 980.
 * x = (lng − 60.844379) × 60.376 + 21.2 and y = (37.054484 − lat) × 70 + 24.4 turn a place into picture units.
 */
const ART = { src: "/img/pakistan-relief.webp", w: 1176, h: 980 };

type Spot = {
  /** where the city sits on the picture (Islamabad and Rawalpindi are nudged apart so both dots show) */
  pin: [number, number];
  /** price label on wide screens: which edge is held, and where its middle is */
  label: ["l" | "r", number, number];
  /** the same on phones, where labels take up far more of the map */
  small: ["l" | "r", number, number];
  /** painted landmark: centre and radii */
  mark?: [number, number, number, number];
};

const SPOTS: Record<string, Spot> = {
  islamabad: { pin: [764, 256], label: ["l", 912, 262], small: ["r", 1176, 262], mark: [795, 226, 116, 66] },
  rawalpindi: { pin: [750, 275], label: ["r", 520, 92], small: ["r", 374, 60] },
  peshawar: { pin: [666, 237], label: ["r", 484, 178], small: ["r", 374, 152] },
  sialkot: { pin: [847, 344], label: ["l", 950, 388], small: ["r", 1176, 396] },
  gujranwala: { pin: [827, 365], label: ["l", 932, 458], small: ["r", 1176, 488] },
  lahore: { pin: [837, 412], label: ["l", 908, 530], small: ["r", 1176, 580], mark: [822, 383, 52, 66] },
  faisalabad: { pin: [763, 417], label: ["r", 470, 322], small: ["r", 374, 246] },
  multan: { pin: [666, 507], label: ["l", 812, 612], small: ["r", 1176, 672], mark: [658, 510, 70, 52] },
  quetta: { pin: [391, 506], label: ["r", 300, 420], small: ["r", 330, 342], mark: [440, 497, 92, 62] },
  karachi: { pin: [393, 878], label: ["l", 690, 902], small: ["l", 690, 902], mark: [440, 812, 78, 52] },
  gwadar: { pin: [110, 859], label: ["l", 42, 934], small: ["l", 6, 940], mark: [180, 820, 96, 46] },
};

const PHOTO: Record<string, string> = {
  islamabad: "/img/locality-islamabad.jpg",
  lahore: "/img/locality-lahore.jpg",
  karachi: "/img/locality-karachi.jpg",
};
const photoOf = (slug: string) => PHOTO[slug] ?? `/img/cities/${slug}.webp`;

const pct = (n: number, of: number) => `${((n / of) * 100).toFixed(3)}%`;

type Sel = { city: string; soc: string | null };

export function MarketMap() {
  const [kind, setKind] = useState<Kind>("homes");
  const [deal, setDeal] = useState<Deal>("sale");
  const [sel, setSel] = useState<Sel>({ city: "islamabad", soc: null });
  const [view, setView] = useState<"map" | "compare">("map");
  const [street, setStreet] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  const city = MARKET.find((c) => c.slug === sel.city) ?? MARKET[0];
  const soc = sel.soc ? city.societies.find((s) => s.slug === sel.soc) ?? null : null;

  const pickCity = useCallback((slug: string) => setSel({ city: slug, soc: null }), []);
  const pickSoc = useCallback((slug: string) => setSel((s) => ({ ...s, soc: s.soc === slug ? null : slug })), []);
  const openStreet = (slug: string | null) => {
    setSel({ city: city.slug, soc: slug });
    setStreet(true);
  };
  const backToPakistan = () => {
    setStreet(false);
    setSel({ city: city.slug, soc: null });
  };
  const pickFromList = useCallback((c: string, s?: string) => {
    setSel({ city: c, soc: s ?? null });
    setStreet(!!s);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, []);

  const sub =
    view === "compare" ? "Put two areas side by side: price, trend and what’s on the ground."
    : street ? `Asking prices per marla across ${city.name}. Tap a society to see its prices.`
    : "Asking prices per marla. Tap a city to see what homes cost there.";

  return (
    <section id="market" className={`${SEC} sec-gap`}>
      <div className="flex flex-wrap items-end justify-between gap-x-[24px] gap-y-[14px]">
        <HomeHead title="Pakistan property market" sub={sub} />
        <div className="flex w-full items-center gap-[20px] sm:w-auto">
          <div className="flex flex-1 rounded-full bg-page p-[4px] sm:w-[270px] sm:flex-none" role="group" aria-label="Market view">
            {([["map", "Price map"], ["compare", "Compare areas"]] as const).map(([v, l]) => (
              <button key={v} type="button" onClick={() => setView(v)} aria-pressed={view === v} className={`flex-1 rounded-full py-[7px] text-[13.5px] font-medium whitespace-nowrap transition ${view === v ? "bg-white text-ink shadow-soft" : "text-ink/60 hover:text-ink"}`}>
                {l}
              </button>
            ))}
          </div>
          <Link href="/area-guides" className="hidden items-center gap-[6px] text-[14px] font-semibold whitespace-nowrap text-brand-600 hover:underline lg:flex">Full market report <ArrowRight className="size-[16px]" /></Link>
        </div>
      </div>

      <div hidden={view !== "compare"} className="pop-in mt-[18px] lg:mt-[22px]">
        <AreaCompare />
      </div>

      <div hidden={view !== "map"}>
        <div ref={box} data-reveal className="mt-[18px] scroll-mt-[90px] lg:mt-[20px] lg:grid lg:min-h-[580px] lg:grid-cols-[minmax(0,1fr)_370px] lg:gap-[24px] xl:grid-cols-[minmax(0,1fr)_390px]">
          <div className={`relative grid min-w-0 place-items-center ${street ? "max-lg:h-[380px]" : ""}`}>
            <ReliefMap kind={kind} deal={deal} selected={city.slug} onPick={pickCity} hidden={street} />
            <StreetMap open={street} city={city} soc={sel.soc} kind={kind} deal={deal} onPick={pickSoc} onBack={backToPakistan} />
          </div>
          <Panel
            city={city} soc={soc} kind={kind} deal={deal} street={street}
            setKind={setKind} setDeal={setDeal}
            onSociety={(s) => (street ? pickSoc(s) : openStreet(s))}
            onStreet={() => openStreet(null)}
            onCity={() => setSel({ city: city.slug, soc: null })}
          />
        </div>

        <MarketLists onPick={pickFromList} />
      </div>
    </section>
  );
}

/* ---------- painted map of Pakistan ---------- */

function ReliefMap({ kind, deal, selected, onPick, hidden }: { kind: Kind; deal: Deal; selected: string; onPick: (slug: string) => void; hidden: boolean }) {
  const at = ([x, y]: [number, number]) => ({ left: pct(x, ART.w), top: pct(y, ART.h) });
  return (
    <div
      inert={hidden}
      role="group"
      aria-label="Map of Pakistan with the price per marla in each city"
      className={`relative aspect-[1176/980] w-full max-w-[696px] transition-opacity duration-500 ${hidden ? "opacity-0" : ""}`}
    >
      <Image src={ART.src} alt="" width={ART.w} height={ART.h} unoptimized className="rm-art absolute inset-0 size-full select-none" draggable={false} />

      {/* landmarks: the same picture again, lifted a little when its city is chosen */}
      {MARKET.map((c) => {
        const m = SPOTS[c.slug]?.mark;
        if (!m) return null;
        const [cx, cy, rx, ry] = m;
        const [w, h, x, y] = [rx * 2, ry * 2, cx - rx, cy - ry];
        return (
          <span
            key={c.slug}
            aria-hidden
            onClick={() => onPick(c.slug)}
            className={`rm-mark ${selected === c.slug ? "is-sel" : ""}`}
            style={{
              ...at([x, y]), width: pct(w, ART.w), height: pct(h, ART.h),
              backgroundImage: `url(${ART.src})`,
              backgroundSize: `${(ART.w / w) * 100}% ${(ART.h / h) * 100}%`,
              backgroundPosition: `${(x / (ART.w - w)) * 100}% ${(y / (ART.h - h)) * 100}%`,
            }}
          />
        );
      })}

      {(["label", "small"] as const).map((size) => (
        <svg key={size} viewBox={`0 0 ${ART.w} ${ART.h}`} aria-hidden className={`pointer-events-none absolute inset-0 size-full ${size === "label" ? "hidden sm:block" : "sm:hidden"}`}>
          {MARKET.map((c) => {
            const s = SPOTS[c.slug];
            if (!s) return null;
            const [, x, y] = s[size];
            /* phone labels on the right are held by their right edge, so the line meets them at the left */
            const x1 = size === "small" && s.small[0] === "r" && x > 1000 ? 900 : x;
            const line = { x1, y1: y, x2: s.pin[0], y2: s.pin[1], vectorEffect: "non-scaling-stroke" as const };
            return (
              <g key={c.slug}>
                <line {...line} stroke="#fff" strokeOpacity={0.6} strokeWidth={2.5} />
                <line {...line} stroke={selected === c.slug ? "#1875e5" : "#6d7f97"} strokeWidth={selected === c.slug ? 1.6 : 1} className="transition-[stroke] duration-300" />
              </g>
            );
          })}
        </svg>
      ))}

      {MARKET.map((c) => {
        const s = SPOTS[c.slug];
        if (!s) return null;
        const on = selected === c.slug;
        const v = valueOf(c, kind, deal);
        const chg = changeOf(c, kind, deal);
        const pos = {
          "--x": pct(s.label[1], ART.w), "--y": pct(s.label[2], ART.h), "--dx": s.label[0] === "r" ? "-100%" : "0%",
          "--sx": pct(s.small[1], ART.w), "--sy": pct(s.small[2], ART.h), "--sdx": s.small[0] === "r" ? "-100%" : "0%",
        } as CSSProperties;
        return (
          <span key={c.slug} className="contents">
            <span aria-hidden className={`rm-dot ${on ? "is-sel" : ""}`} style={at(s.pin)} />
            <button
              type="button"
              onClick={() => onPick(c.slug)}
              aria-pressed={on}
              aria-label={v == null ? `${c.name}: no rent figure for plots` : `${c.name}: ${deal === "rent" ? `PKR ${pkrPill(v)} rent a month` : pkrLong(v)} per marla, ${chg >= 0 ? "up" : "down"} ${Math.abs(chg)}% in a year`}
              className={`rm-pill ${on ? "is-sel" : ""}`}
              style={pos}
            >
              <span className="text-ink">{c.name}</span>
              <span className="text-brand-600 tabular-nums">
                {v == null ? "–" : deal === "rent" ? pkrPill(v) : (
                  <>
                    <span className="sm:hidden">{pkrPill(v)}</span>
                    <span className="hidden sm:inline">{pkrLong(v).replace("PKR ", "")}</span>
                  </>
                )}
              </span>
            </button>
          </span>
        );
      })}
    </div>
  );
}

/* ---------- street map: the societies inside one city ---------- */

function StreetMap({ open, city, soc, kind, deal, onPick, onBack }: { open: boolean; city: CityPoint; soc: string | null; kind: Kind; deal: Deal; onPick: (slug: string) => void; onBack: () => void }) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const mapEl = useRef<HTMLDivElement>(null);
  const map = useRef<MlMap | null>(null);
  const markers = useRef<MlMarker[]>([]);
  const lib = useRef<typeof import("maplibre-gl") | null>(null);

  /* MapLibre is only fetched the first time someone opens a city. */
  useEffect(() => {
    if (!open || map.current) return;
    let cancelled = false;
    (async () => {
      try {
        const ml = await import("maplibre-gl");
        if (cancelled || !mapEl.current || map.current) return;
        ml.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
        lib.current = ml;
        const m = new ml.Map({
          container: mapEl.current,
          style: OSM_STYLE,
          center: [73.05, 33.65],
          zoom: 10,
          attributionControl: { compact: true },
          cooperativeGestures: true,
          dragRotate: false,
          pitchWithRotate: false,
          maxZoom: 14,
        });
        m.touchZoomRotate.disableRotation();
        m.addControl(new ml.NavigationControl({ showCompass: false }), "top-right");
        m.on("load", () => {
          tintBasemap(m);
          setReady(true);
        });
        m.on("error", (ev) => {
          if (!m.loaded() && String(ev.error?.message ?? "").match(/style|fetch/i)) setFailed(true);
        });
        map.current = m;
      } catch {
        setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(
    () => () => {
      markers.current.forEach((mk) => mk.remove());
      map.current?.remove();
      map.current = null;
    },
    [],
  );

  /* Frame the city’s societies, then keep the map close to that view. */
  useEffect(() => {
    const m = map.current;
    if (!ready || !open || !m || !city.societies.length) return;
    const lngs = city.societies.map((s) => s.lng);
    const lats = city.societies.map((s) => s.lat);
    m.setMaxBounds(null);
    m.setMinZoom(0);
    m.resize();
    const wide = m.getContainer().clientWidth > 560;
    m.fitBounds([[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]], {
      padding: wide ? { top: 100, bottom: 90, left: 80, right: 80 } : { top: 96, bottom: 40, left: 54, right: 54 },
      maxZoom: 12.5,
      duration: 0,
    });
    const b = m.getBounds();
    const [dx, dy] = [(b.getEast() - b.getWest()) * 0.25, (b.getNorth() - b.getSouth()) * 0.25];
    m.setMinZoom(m.getZoom() - 0.3);
    m.setMaxBounds([[b.getWest() - dx, b.getSouth() - dy], [Math.min(b.getEast() + dx, Math.max(EAST_LIMIT, b.getEast())), b.getNorth() + dy]]);
  }, [ready, open, city]);

  /* A price label for every society. */
  useEffect(() => {
    const m = map.current;
    const ml = lib.current;
    if (!ready || !open || !m || !ml) return;
    markers.current.forEach((mk) => mk.remove());
    const spots = placeLabels(m, city.societies);
    markers.current = city.societies.map((p, i) => {
      const el = pill(p, kind, deal, soc === p.slug);
      el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        onPick(p.slug);
      });
      return new ml.Marker({ element: el, anchor: "center", offset: spots[i] }).setLngLat([p.lng, p.lat]).addTo(m);
    });
  }, [ready, open, city, kind, deal, soc, onPick]);

  const k = segKey(kind, deal);
  return (
    <div inert={!open} className={`absolute inset-0 overflow-hidden rounded-[18px] border border-line bg-[#faf7ee] transition-opacity duration-500 ${open ? "" : "pointer-events-none opacity-0"}`}>
      <div ref={mapEl} className="mm-map size-full" aria-label={`Map of society prices in ${city.name}`} role="region" />
      {open && !ready && !failed && (
        <div className="absolute inset-0 grid place-items-center">
          <div className="flex items-center gap-[10px] rounded-full bg-white/90 px-[14px] py-[8px] text-[12.5px] text-muted shadow-soft">
            <span className="size-[14px] animate-spin rounded-full border-2 border-brand-200 border-t-brand-600" /> Loading {city.name}
          </div>
        </div>
      )}
      {failed && (
        <div className="absolute inset-0 grid place-items-center p-[20px] text-center">
          <div className="max-w-[300px] text-[13.5px] text-muted">The street map couldn’t load right now. You can still pick a society from the list to see its prices.</div>
        </div>
      )}
      <button type="button" onClick={onBack} className="absolute top-[12px] left-[12px] z-[4] flex h-[34px] items-center gap-[6px] rounded-full border border-line bg-white px-[12px] text-[12.5px] font-semibold text-ink shadow-soft transition hover:border-brand-200 hover:text-brand-600">
        <ArrowLeft className="size-[15px]" /> All of Pakistan
      </button>
      {LEGEND[k] && (
        <div className="absolute bottom-[12px] left-[12px] z-[4] hidden rounded-[12px] border border-line bg-white/95 px-[12px] py-[9px] shadow-soft sm:block">
          <div className="text-[11.5px] font-semibold text-muted">{deal === "rent" ? "Monthly rent per marla" : "Asking price per marla"}</div>
          <div className="mt-[6px] flex items-center gap-[3px]">
            {HEAT.map((c, i) => (
              <span key={c} className="flex flex-col items-center gap-[3px]">
                <span className="h-[7px] w-[38px] rounded-full" style={{ background: c }} />
                <span className="text-[10.5px] text-muted">{LEGEND[k][i]}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- side panel ---------- */

type PanelProps = {
  city: CityPoint; soc: Point | null; kind: Kind; deal: Deal; street: boolean;
  setKind: (k: Kind) => void; setDeal: (d: Deal) => void;
  onSociety: (slug: string) => void; onStreet: () => void; onCity: () => void;
};

function Panel({ city, soc, kind, deal, street, setKind, setDeal, onSociety, onStreet, onCity }: PanelProps) {
  const focus: Point = soc ?? city;
  const value = valueOf(focus, kind, deal);
  const shown = useTween(value ?? 0, 550);
  const avg = nationalValue(kind, deal);
  const money = (n: number) => (deal === "rent" ? `PKR ${(Math.round(n / 100) * 100).toLocaleString("en-PK")}` : pkrLong(Math.round(n / 10_000) * 10_000));
  const typical = focus.typical;
  const saleHomes = kind === "homes" && deal === "sale";
  const chips = street ? city.societies : city.societies.slice(0, 3);

  /* keep photos that were already opened, so going back and forth cross-fades without a blank */
  const [seen, setSeen] = useState<string[]>([city.slug]);
  if (!seen.includes(city.slug)) setSeen([...seen, city.slug]);

  return (
    <aside className="mt-[14px] flex min-h-0 flex-col rounded-[18px] border border-line bg-white p-[12px] shadow-soft lg:mt-0">
      <div className={`relative shrink-0 overflow-hidden rounded-[12px] bg-page transition-[height] duration-500 ${street ? "h-[104px]" : "h-[168px]"}`}>
        {seen.map((slug) => (
          <Image key={slug} src={photoOf(slug)} alt={slug === city.slug ? city.name : ""} fill sizes="(min-width: 1024px) 370px, 92vw" className={`object-cover transition-opacity duration-500 ${slug === city.slug ? "" : "opacity-0"}`} />
        ))}
      </div>

      <div className="flex min-h-0 flex-1 flex-col px-[8px] pt-[12px] pb-[6px]">
        <div className="grid grid-cols-2 gap-[8px]">
          <Seg value={kind} onChange={setKind} options={[["homes", "Homes"], ["plots", "Plots"]]} />
          <Seg value={deal} onChange={setDeal} options={[["sale", "For sale"], ["rent", "For rent"]]} />
        </div>

        <div className="mt-[14px]">
          <div className="text-[15px] font-bold text-ink">
            {focus.name}
            {soc && <button type="button" onClick={onCity} className="ml-[5px] text-[13px] font-normal text-muted hover:text-brand-600">in {city.name}</button>}
          </div>
          {value == null ? (
            <div className="mt-[8px] rounded-[12px] bg-page p-[12px] text-[13px] text-muted">
              Plots are almost never rented, so there’s no rent figure here.{" "}
              <button type="button" onClick={() => setDeal("sale")} className="font-semibold text-brand-600 hover:underline">Show plots for sale</button>
            </div>
          ) : (
            <>
              <div className="mt-[4px] flex flex-wrap items-center gap-x-[10px] gap-y-[4px]">
                <div className="font-display text-[26px] leading-none font-bold text-ink tabular-nums">{money(shown)}</div>
                <Change v={changeOf(focus, kind, deal)} />
              </div>
              <div className="mt-[5px] text-[12.5px] text-muted">{deal === "rent" ? "rent a month, per marla" : "per marla"}</div>
            </>
          )}
        </div>

        {value != null && (
          <>
            {avg != null && (
              <div className="mt-[12px] flex items-center gap-[8px] border-t border-line pt-[11px] text-[13px] text-muted">
                Pakistan average <span className="font-semibold text-ink tabular-nums">{money(avg).replace("PKR ", "")}</span>
                <Change v={nationalChange(kind, deal)} small />
              </div>
            )}
            <dl className="mt-[11px] grid grid-cols-2 gap-[8px] text-[12px]">
              <div className={`rounded-[12px] px-[12px] py-[8px] ${TONE.sky.bg}`}>
                <dt className="text-muted">{deal === "rent" ? `${typical.label} rent` : typical.label === "Apartment" && kind === "homes" ? "Typical apartment" : `${typical.marla === 8 ? "8 Marla" : typical.label} ${kind === "plots" ? "plot" : "home"}`}</dt>
                <dd className="mt-[1px] text-[14.5px] font-bold text-ink">{deal === "rent" ? `PKR ${pkrPill(value * typical.marla)}/mo` : pkrLong(value * typical.marla).replace("PKR ", "")}</dd>
              </div>
              <div className={`rounded-[12px] px-[12px] py-[8px] ${TONE.mint.bg}`}>
                <dt className="text-muted">{saleHomes ? "Rental yield" : "Active listings"}</dt>
                <dd className="mt-[1px] text-[14.5px] font-bold text-ink">{saleHomes ? `${yieldOf(focus)}% a year` : focus.listings.toLocaleString("en-PK")}</dd>
              </div>
            </dl>
          </>
        )}

        {city.societies.length > 0 && (
          <div className="mt-[12px] flex flex-wrap gap-[6px]">
            {chips.map((p) => (
              <button key={p.slug} type="button" aria-pressed={soc?.slug === p.slug} onClick={() => onSociety(p.slug)} className={`h-[29px] rounded-full border px-[11px] text-[12.5px] transition ${soc?.slug === p.slug ? "border-brand-600 bg-brand-50 text-brand-600" : "border-line text-ink hover:border-brand-200 hover:text-brand-600"}`}>
                {p.name}
              </button>
            ))}
            {!street && (
              <button type="button" onClick={onStreet} className="flex h-[29px] items-center gap-[5px] rounded-full bg-brand-50 px-[11px] text-[12.5px] font-medium text-brand-600 transition hover:bg-brand-100">
                <MapIcon className="size-[13px]" /> {city.societies.length > 3 ? `All ${city.societies.length} on the map` : "See on the map"}
              </button>
            )}
          </div>
        )}

        <div className="mt-auto pt-[12px]">
          <Link href={focus.href} className="inline-flex items-center gap-[6px] text-[13.5px] font-semibold text-brand-600 hover:underline">
            Browse {focus.name} <ArrowRight className="size-[15px]" />
          </Link>
          <p className="mt-[7px] flex items-start gap-[6px] text-[11px] leading-snug text-muted">
            <Info className="mt-[1px] size-[12px] shrink-0" /> Median asking prices from active Zamulk listings. Not a valuation.
          </p>
        </div>
      </div>
    </aside>
  );
}

/* ---------- ranked lists under the map ---------- */

function MarketLists({ onPick }: { onPick: (city: string, soc?: string) => void }) {
  const cols = useMemo(() => {
    const citySlug = (name: string) => MARKET.find((c) => c.name === name)!.slug;
    return [
      { title: "Big cities", rows: [...MARKET].sort((a, b) => b.listings - a.listings).slice(0, 5).map((c) => ({ key: c.slug, name: c.name, sub: `${c.listings.toLocaleString("en-PK")} listings`, val: `${pkrPill(c.homes)}/marla`, chg: c.chg.homes, pick: () => onPick(c.slug) })) },
      { title: "Rising fastest", rows: [...ALL_SOCIETIES].sort((a, b) => b.chg.homes - a.chg.homes).slice(0, 5).map((s) => ({ key: s.slug, name: s.name, sub: s.city, val: `${pkrPill(s.homes)}/marla`, chg: s.chg.homes, pick: () => onPick(citySlug(s.city), s.slug) })) },
      { title: "Best rental yield", rows: [...ALL_SOCIETIES].sort((a, b) => yieldOf(b) - yieldOf(a)).slice(0, 5).map((s) => ({ key: s.slug, name: s.name, sub: s.city, val: `${yieldOf(s)}% yield`, chg: s.chg.rent, pick: () => onPick(citySlug(s.city), s.slug) })) },
      { title: "Most popular", rows: [...ALL_SOCIETIES].sort((a, b) => b.listings - a.listings).slice(0, 5).map((s) => ({ key: s.slug, name: s.name, sub: s.city, val: `${pkrPill(s.homes)}/marla`, chg: s.chg.homes, pick: () => onPick(citySlug(s.city), s.slug) })) },
    ];
  }, [onPick]);

  const [tab, setTab] = useState(0);
  const col = cols[tab];
  const tint = [TONE.sky, TONE.mint, TONE.sand, TONE.lilac][tab].bg;
  return (
    <div data-reveal="soft" className="mt-[20px] lg:mt-[24px]">
      <div role="tablist" aria-label="Top areas" className="flex gap-[6px] overflow-x-auto">
        {cols.map((c, i) => (
          <button
            key={c.title}
            type="button"
            role="tab"
            aria-selected={tab === i}
            onClick={() => setTab(i)}
            className={`h-[34px] shrink-0 rounded-full px-[14px] text-[13px] font-medium whitespace-nowrap transition-colors ${tab === i ? "bg-brand-600 text-white" : "bg-page text-muted hover:text-ink"}`}
          >
            {c.title}
          </button>
        ))}
      </div>
      <ul className="mt-[12px] grid grid-cols-2 gap-[10px] sm:grid-cols-3 lg:grid-cols-5">
        {col.rows.map((r, i) => (
          <li key={r.key} className={i === 4 ? "hidden sm:block" : ""}>
            <button type="button" onClick={r.pick} className={`group w-full rounded-[14px] p-[12px] text-left transition hover:ring-1 hover:ring-brand-600/40 ${tint}`}>
              <span className="block truncate text-[14px] font-medium text-ink group-hover:text-brand-600">{r.name}</span>
              <span className="mt-[6px] flex items-center justify-between gap-[8px]">
                <span className="text-[13px] text-muted tabular-nums">{r.val}</span>
                <Change v={r.chg} small />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- small parts ---------- */

function Seg<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: [T, string][] }) {
  return (
    <div className="flex h-[36px] rounded-[10px] bg-page p-[3px]" role="radiogroup">
      {options.map(([v, l]) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)} className={`flex-1 rounded-[8px] text-[12.5px] font-semibold transition ${value === v ? "bg-white text-ink shadow-soft" : "text-muted hover:text-ink"}`}>
          {l}
        </button>
      ))}
    </div>
  );
}

function Change({ v, small }: { v: number; small?: boolean }) {
  const up = v >= 0;
  const Icon = up ? TrendingUp : TrendingDown;
  return (
    <span className={`inline-flex items-center gap-[3px] font-semibold ${up ? "text-verified-dark" : "text-[#c2410c]"} ${small ? "text-[11.5px]" : "mb-[2px] rounded-full bg-[#e9f8ef] px-[8px] py-[3px] text-[12px]"}`}>
      <Icon className={small ? "size-[12px]" : "size-[13px]"} /> {up ? "+" : ""}{v}% <span className="font-normal text-muted">{small ? "" : "1 yr"}</span>
    </span>
  );
}

/** Where each label sits next to its society, in pixels: just above it, or the nearest free place if that is taken. */
function placeLabels(m: MlMap, points: Point[]): [number, number][] {
  const { clientWidth: W, clientHeight: H } = m.getContainer();
  const small = window.innerWidth < 640;
  const h = small ? 34 : 40;
  /* keep clear of the back button, the zoom buttons and (on wide screens) the price scale */
  const taken = [{ x: 78, y: 29, w: 144, h: 38 }, { x: W - 24, y: 42, w: 48, h: 72 }];
  if (!small) taken.push({ x: 132, y: H - 48, w: 250, h: 84 });
  const steps: [number, number][] = [];
  for (let dy = -120; dy <= 120; dy += 10) for (let dx = -120; dx <= 120; dx += 10) steps.push([dx, dy]);
  steps.sort((a, b) => Math.hypot(a[0], a[1] + h / 2) - Math.hypot(b[0], b[1] + h / 2));
  return points.map((p) => {
    const at = m.project([p.lng, p.lat]);
    const w = Math.max(p.name.length * (small ? 5.7 : 6.2), 34) + (small ? 20 : 26);
    const spot = steps.find(([dx, dy]) => {
      const [x, y] = [at.x + dx, at.y + dy];
      if (x - w / 2 < 4 || x + w / 2 > W - 4 || y - h / 2 < 4 || y + h / 2 > H - 4) return false;
      return taken.every((t) => Math.abs(t.x - x) > (t.w + w) / 2 || Math.abs(t.y - y) > (t.h + h) / 2);
    }) ?? [0, -h / 2];
    taken.push({ x: at.x + spot[0], y: at.y + spot[1], w, h });
    return spot;
  });
}

/** A price pill marker. Built as plain DOM because MapLibre owns these elements. */
function pill(p: Point, kind: Kind, deal: Deal, selected: boolean) {
  const v = valueOf(p, kind, deal);
  const b = v == null ? -1 : bucket(v, kind, deal);
  const bg = b < 0 ? NO_DATA : HEAT[b];
  const dark = b >= 2;
  const el = document.createElement("button");
  el.type = "button";
  el.className = `mm-pill${selected ? " is-sel" : ""}`;
  el.style.setProperty("--pill", bg);
  el.style.setProperty("--pill-ink", dark ? "#fff" : "#0b1f44");
  const val = v == null ? "No data" : deal === "rent" ? `${pkrPill(v)}/mo` : pkrPill(v);
  const c = changeOf(p, kind, deal);
  el.setAttribute("aria-label", `${p.name}: ${v == null ? "no data" : val} per marla, ${c >= 0 ? "up" : "down"} ${Math.abs(c)}% in a year`);
  el.innerHTML = `<span class="mm-name">${p.name}</span><span class="mm-val">${val}</span><span class="mm-more">${c >= 0 ? "+" : ""}${c}% · ${p.listings.toLocaleString("en-PK")} listings</span>`;
  return el;
}

function nationalValue(kind: Kind, deal: Deal) {
  if (deal === "rent" && kind === "plots") return null;
  const tot = MARKET.reduce((a, c) => a + c.listings, 0);
  return Math.round(MARKET.reduce((a, c) => a + (valueOf(c, kind, deal) ?? 0) * c.listings, 0) / tot / (deal === "rent" ? 100 : 10_000)) * (deal === "rent" ? 100 : 10_000);
}
function nationalChange(kind: Kind, deal: Deal) {
  const tot = MARKET.reduce((a, c) => a + c.listings, 0);
  return +(MARKET.reduce((a, c) => a + changeOf(c, kind, deal) * c.listings, 0) / tot).toFixed(1);
}

/** Street map colours, close to the painted map: warm land, green parks, blue water, golden main roads. */
const STREET_COLOURS: [RegExp, string][] = [
  [/^background$/, "#faf7ee"],
  [/^water$/, "#bcdcf5"],
  [/^waterway$/, "#a9d0f0"],
  [/^(park|landcover_wood)$/, "#d3ebc4"],
  [/^landuse_residential$/, "#f3ecdd"],
  [/^building$/, "#ece3d0"],
  [/^highway_(major|motorway)(_bridge)?_casing$/, "#efcf94"],
  [/^highway_(major|motorway)(_bridge)?_inner$/, "#ffe9bd"],
  [/^highway_(major|motorway)_subtle$/, "#f3d9a6"],
  [/^highway_(minor|path)$/, "#ffffff"],
];

/** Warm up the basemap, and hide borders and place names so only our labels are read. */
function tintBasemap(m: MlMap) {
  for (const layer of m.getStyle().layers ?? []) {
    const src = "source-layer" in layer ? layer["source-layer"] : undefined;
    const colour = STREET_COLOURS.find(([re]) => re.test(layer.id))?.[1];
    if (src === "boundary" || (layer.type === "symbol" && (src === "place" || src === "transportation_name" || src === "poi"))) m.setLayoutProperty(layer.id, "visibility", "none");
    else if (colour && layer.type === "background") m.setPaintProperty(layer.id, "background-color", colour);
    else if (colour && layer.type === "fill") m.setPaintProperty(layer.id, "fill-color", colour);
    else if (colour && layer.type === "line") m.setPaintProperty(layer.id, "line-color", colour);
  }
}
