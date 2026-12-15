"use client";

import Image from "next/image";
import { ZamulkEmblem } from "./ZamulkEmblem";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  ArrowRight,
  Bath,
  BedDouble,
  Building2,
  CalendarCheck,
  ChartColumn,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Heart,
  House,
  KeyRound,
  Laptop,
  Layers,
  MapPin,
  MapPinned,
  Pause,
  Plane,
  Play,
  Ruler,
  ShieldCheck,
  Star,
  Target,
  TrendingUp,
  Users,
  Zap,
  type LucideIcon,
  Sparkles,
} from "lucide-react";
import { Typewriter } from "./ui/Typewriter";
import { CountUp } from "./Motion";
import { delay } from "./motion-utils";

/* ───────────────────────── data ───────────────────────── */

type Service = {
  id: string;
  icon: LucideIcon;
  tile: string; // label on the roof ring (\n = line break)
  dock: string; // label on the bottom dock
  sub: string; // dock subline
  title: string; // preview heading
  desc: string; // preview description
  cta: string;
  badge?: string;
};

const CTA_HREF: Record<string, string> = {
  buy: "/properties/buy",
  rent: "/properties/rent",
  wanted: "/wanted#post",
  verified: "/properties/buy",
  projects: "/projects",
  overseas: "/overseas",
  broker: "/broker-desk",
  agencies: "/agents",
  insights: "/projects",
  maps: "/properties/buy",
};

const services: Service[] = [
  { id: "buy", icon: House, tile: "Buy", dock: "Buy", sub: "Homes, plots & more", title: "Buy property", desc: "Verified homes, plots and commercial properties across top cities.", cta: "Browse homes for sale" },
  { id: "rent", icon: KeyRound, tile: "Rent", dock: "Rent", sub: "Find rental properties", title: "Rent a home", desc: "Houses, portions and flats with real, current availability.", cta: "Browse rentals" },
  { id: "wanted", icon: Target, tile: "Post\nWanted", dock: "Post Wanted", sub: "Tell us what you need", title: "Post a Wanted request", desc: "Tell us what you need. Verified agents come to you.", cta: "Post your request" },
  { id: "verified", icon: ShieldCheck, tile: "Verified\nListings", dock: "Verified Listings", sub: "Reconfirmed every 30 days", title: "Verified listings", desc: "Every listing is reconfirmed by its broker every 30 days.", cta: "See verified listings" },
  { id: "projects", icon: Building2, tile: "New\nProjects", dock: "New Projects", sub: "Latest from top developers", title: "New projects", desc: "Launches from trusted developers, with clear payment plans.", cta: "Explore projects", badge: "New" },
  { id: "overseas", icon: Plane, tile: "Overseas\nInspections", dock: "Overseas", sub: "Dated inspection reports", title: "Overseas inspections", desc: "We visit your property and send you a dated photo report.", cta: "Book an inspection" },
  { id: "broker", icon: Laptop, tile: "Broker\nDesk", dock: "Broker Desk", sub: "CRM for agencies", title: "Broker Desk", desc: "Listings, leads, deals and commissions in one workspace.", cta: "Explore Broker Desk" },
  { id: "agencies", icon: Users, tile: "Agencies\nDirectory", dock: "Agencies", sub: "Search & connect", title: "Agencies directory", desc: "Rated, verified agencies in every major society.", cta: "Find an agency" },
  { id: "insights", icon: ChartColumn, tile: "Market\nInsights", dock: "Insights", sub: "Prices & market trends", title: "Market insights", desc: "Real price trends by society, size and property type.", cta: "View price trends" },
  { id: "maps", icon: MapPinned, tile: "Society\nMaps", dock: "Society Maps", sub: "Explore societies", title: "Society maps", desc: "Explore every sector, block and live listing on the map.", cta: "Open society maps" },
];

const N = services.length;
const TOUR_MS = 5200;

/* Stage geometry: tiles sit on an ellipse around the house, clockwise from the roof apex. */
const STAGE_W = 620;
const STAGE_H = 580;
const CX = 310;
const CY = 292;
const RX = 252;
const RY = 236;
const TILE = 94;
const APEX = { x: 310, y: 122 };
const ROOF_L = { x: 146, y: 254 };
const ROOF_R = { x: 474, y: 254 };

const ring = services.map((_, i) => {
  const a = ((-90 + (360 / N) * i) * Math.PI) / 180;
  return { x: Math.round(CX + RX * Math.cos(a)), y: Math.round(CY + RY * Math.sin(a)) };
});

/** Curved "signal" path from a tile to the roof apex, bowing toward the house centre. */
function signalPath(i: number) {
  const { x, y } = ring[i];
  const qx = (x + APEX.x) / 2 + (CX - (x + APEX.x) / 2) * 0.55;
  const qy = (y + APEX.y) / 2 + (CY - (y + APEX.y) / 2) * 0.55;
  return `M${x} ${y} Q${qx.toFixed(1)} ${qy.toFixed(1)} ${APEX.x} ${APEX.y}`;
}

/* ───────────────────────── section ───────────────────────── */

type Phase = "closed" | "opening" | "open" | "closing";
const OPEN_MS = 1450;
const CLOSE_MS = 900;

/* opposing pairs unfold together (0 & 5, 1 & 6 …) rather than clockwise */
const pairRank = (i: number) => i % (N / 2);

export function UnderOneRoof() {
  const [active, setActive] = useState(0);
  const [dir, setDir] = useState(1);
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>("closed");
  const [openCount, setOpenCount] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(false);
  const [entered, setEntered] = useState(false);
  const [reduce, setReduce] = useState(false);

  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const stepRef = useRef<HTMLButtonElement>(null);
  const dockRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const cardRef = useRef<HTMLDivElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const elapsedRef = useRef(0);
  const activeRef = useRef(0);
  const phaseRef = useRef<Phase>("closed");
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useEffect(() => () => clearTimeout(timerRef.current), []);

  /* reduced motion */
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setReduce(mq.matches);
      if (mq.matches) setPlaying(false);
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  /* entrance (once) + in-view tracking for the tour */
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting);
        if (e.isIntersecting) setEntered(true);
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const resetProgress = () => {
    elapsedRef.current = 0;
    rootRef.current?.style.setProperty("--p", "0");
  };

  const select = useCallback((i: number, d?: number) => {
    const cur = activeRef.current;
    if (cur === i) return;
    setDir(d ?? ((i - cur + N) % N <= N / 2 ? 1 : -1));
    setActive(i);
    resetProgress();
  }, []);

  /* a manual pick restarts the tour's clock from that service; the tour itself keeps running */
  const pick = (i: number, d?: number) => select(i, d);

  /* hover selects too (after a short intent delay so sweeping across tiles doesn't flicker) */
  const hoverPick = (i: number) => (e: ReactPointerEvent) => {
    if (e.pointerType !== "mouse" || phaseRef.current !== "open") return;
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => select(i), 110);
  };
  const hoverCancel = () => clearTimeout(hoverTimer.current);
  useEffect(() => () => clearTimeout(hoverTimer.current), []);

  /* the tour pauses only while the visitor is actually engaged: pointer over the stage, card or dock,
     or keyboard focus inside. Read live from :hover / :focus-visible so it can never get stuck. */
  const engaged = () => {
    const over = [stageRef.current, cardRef.current, dockRef.current].some((el) => el?.matches(":hover"));
    return over || !!rootRef.current?.querySelector(":focus-visible");
  };

  const openUp = (viaKeyboard = false) => {
    if (open) return;
    clearTimeout(timerRef.current);
    setOpen(true);
    setPhase("opening");
    setOpenCount((c) => c + 1);
    resetProgress();
    timerRef.current = setTimeout(() => {
      setPhase("open");
      if (viaKeyboard) dockRefs.current[activeRef.current]?.focus({ preventScroll: true });
    }, reduce ? 0 : OPEN_MS);
  };

  const closeUp = () => {
    if (!open) return;
    clearTimeout(timerRef.current);
    setOpen(false);
    setPhase("closing");
    const root = rootRef.current;
    if (root) {
      const top = root.getBoundingClientRect().top + window.scrollY - 100;
      if (window.scrollY > top) window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
    }
    timerRef.current = setTimeout(() => setPhase("closed"), reduce ? 0 : CLOSE_MS);
    requestAnimationFrame(() => stepRef.current?.focus({ preventScroll: true }));
  };

  /* guided tour: only once the experience has settled open */
  useEffect(() => {
    if (!playing || !inView || phase !== "open" || reduce) return;
    let raf = 0;
    let last = performance.now();
    const tick = (t: number) => {
      const dt = Math.min(64, t - last);
      last = t;
      if (!document.hidden && !engaged()) {
        elapsedRef.current += dt;
        if (elapsedRef.current >= TOUR_MS) {
          elapsedRef.current = 0;
          setDir(1);
          setActive((a) => (a + 1) % N);
        }
        rootRef.current?.style.setProperty("--p", (elapsedRef.current / TOUR_MS).toFixed(4));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, inView, phase, reduce]);

  /* cursor-reactive 3D stage: smoothed tilt + spotlight, written straight to CSS variables.
     Gentle (±2°) while closed, full when open, still while the layout is moving. */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || reduce || !window.matchMedia("(pointer: fine)").matches) return;
    const cur = { tx: 0, ty: 0, sx: CX, sy: CY };
    const tgt = { tx: 0, ty: 0, sx: CX, sy: CY, nx: 0, ny: 0 };
    let raf = 0;
    const loop = () => {
      const p = phaseRef.current;
      const k = p === "open" ? 1 : p === "closed" ? 0.3 : 0;
      tgt.ty = tgt.nx * 7 * k;
      tgt.tx = -tgt.ny * 5 * k;
      cur.tx += (tgt.tx - cur.tx) * 0.09;
      cur.ty += (tgt.ty - cur.ty) * 0.09;
      cur.sx += (tgt.sx - cur.sx) * 0.14;
      cur.sy += (tgt.sy - cur.sy) * 0.14;
      stage.style.setProperty("--tx", `${cur.tx.toFixed(3)}deg`);
      stage.style.setProperty("--ty", `${cur.ty.toFixed(3)}deg`);
      stage.style.setProperty("--sx", `${cur.sx.toFixed(1)}px`);
      stage.style.setProperty("--sy", `${cur.sy.toFixed(1)}px`);
      raf = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      tgt.nx = Math.max(-1.4, Math.min(1.4, (e.clientX - (r.left + r.width / 2)) / (r.width / 2)));
      tgt.ny = Math.max(-1.4, Math.min(1.4, (e.clientY - (r.top + r.height / 2)) / (r.height / 2)));
      const sc = r.width / STAGE_W;
      tgt.sx = (e.clientX - r.left) / sc;
      tgt.sy = (e.clientY - r.top) / sc;
    };
    const onLeave = () => {
      tgt.nx = 0;
      tgt.ny = 0;
      tgt.sx = CX;
      tgt.sy = CY;
    };
    const host = rootRef.current!;
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [reduce]);


  const onDockKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let n = -1;
    if (e.key === "ArrowRight") n = (i + 1) % N;
    else if (e.key === "ArrowLeft") n = (i - 1 + N) % N;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = N - 1;
    if (n < 0) return;
    e.preventDefault();
    pick(n);
    dockRefs.current[n]?.focus();
  };

  /* magnetic tiles: nudge toward the cursor */
  const onTileMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (reduce || phaseRef.current !== "open") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${((e.clientX - (r.left + r.width / 2)) * 0.18).toFixed(1)}px`);
    el.style.setProperty("--my", `${((e.clientY - (r.top + r.height / 2)) * 0.18).toFixed(1)}px`);
  };
  const onTileLeave = (e: ReactPointerEvent<HTMLButtonElement>) => {
    e.currentTarget.style.setProperty("--mx", "0px");
    e.currentTarget.style.setProperty("--my", "0px");
  };

  const s = services[active];

  return (
    <section
      ref={rootRef}
      id="services"
      aria-labelledby="uor-title"
      data-state={open ? "open" : "closed"}
      data-phase={phase}
      className={`uor relative overflow-clip ${entered ? "uor-in" : ""}`}
      style={{ "--p": 0 } as CSSProperties}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) closeUp();
      }}
    >
      {/* ambient sky + drifting light */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="uor-blob absolute top-[-160px] right-[-120px] size-[620px] rounded-full bg-[radial-gradient(closest-side,rgba(246,214,236,0.55),transparent)]" />
        <div className="uor-blob uor-blob-2 absolute top-[180px] left-[-200px] size-[560px] rounded-full bg-[radial-gradient(closest-side,rgba(188,215,251,0.55),transparent)]" />
      </div>

      {/* Islamabad line-art skyline (generated asset) */}
      <div aria-hidden className="uor-skyline pointer-events-none absolute inset-x-0 bottom-0 mx-auto aspect-[1600/268] max-w-[1600px]">
        <Image src="/img/uor-skyline.png" alt="" fill sizes="1600px" className="object-contain object-bottom" />
      </div>

      <div className="uor-wrap relative mx-auto h-full max-w-[1440px]">
        {/* ── copy (shared by both states; slides between them) ── */}
        <div className="uor-copy absolute top-0 left-0 w-[420px]">
          <div className="uor-rise flex items-center gap-3" style={delay(0)}>
            <span className="h-[2px] w-[30px] bg-brand-600" />
            <span className="eyebrow">Zamulk services</span>
          </div>
          <h2 id="uor-title" className="font-display mt-[16px] text-[40px] leading-[1.06] font-extrabold tracking-[-0.02em] text-ink">
            <span className="uor-rise block" style={delay(80)}>
              Click or call,
            </span>
            <span className="uor-rise block" style={delay(160)}>
              <span className="uor-gradient-text">we do it.</span>
            </span>
          </h2>
          <p lang="ur" dir="rtl" className="uor-rise font-urdu mt-[12px] text-left text-[19px] leading-[1.95] text-brand-600" style={delay(260)}>
            کلک کریں یا کال کریں، باقی کام ہمارا
          </p>

          <div className="uor-swapcopy mt-[10px] grid">
            {/* closed: short pitch + inline highlights */}
            <div className="uor-only-closed [grid-area:1/1]">
              <p className="uor-rise max-w-[380px] text-[15px] leading-[1.55] text-[#4b5a70]" style={delay(340)}>
                Buying, renting, inspections, valuations and agency tools. Everything property, under one roof.
              </p>
              <ul className="mt-[22px] flex items-center">
                {[
                  { icon: ShieldCheck, t: "Verified\nlistings" },
                  { icon: Layers, t: "All-in-one\nplatform" },
                  { icon: Zap, t: "Fast &\nreliable" },
                ].map(({ icon: Icon, t }, i) => (
                  <li key={t} className="uor-rise flex items-center" style={delay(440 + i * 90)}>
                    {i > 0 && <span className="mx-[18px] h-[32px] w-px bg-[#d3e0f0]" />}
                    <span className="grid size-[38px] place-items-center rounded-[11px] bg-white shadow-soft">
                      <Icon className="size-[18px] text-brand-600" strokeWidth={1.8} />
                    </span>
                    <span className="ml-[10px] text-[13.5px] leading-[1.2] font-bold whitespace-pre-line text-ink">{t}</span>
                  </li>
                ))}
              </ul>
            </div>
            {/* open: fuller description + stacked feature bullets */}
            <div className="uor-only-open [grid-area:1/1]">
              <p className="max-w-[330px] text-[15px] leading-[1.55] text-[#4b5a70]">
                From buying and renting to investments, inspections and agency tools, Zamulk gives you a complete
                property experience in Pakistan and beyond.
              </p>
              <ul className="mt-[24px] space-y-[16px]">
                {[
                  { icon: ShieldCheck, t: "Verified & reconfirmed", d: "Listings reconfirmed every 30 days" },
                  { icon: Layers, t: "Complete property ecosystem", d: "For buyers, sellers, investors & agencies" },
                  { icon: Zap, t: "Fast, reliable & local", d: "Built for the Pakistani property market" },
                ].map(({ icon: Icon, t, d }, i) => (
                  <li key={t} className="uor-bullet flex items-center gap-[14px]" style={delay(450 + i * 80)}>
                    <span className="grid size-[42px] shrink-0 place-items-center rounded-[12px] bg-white shadow-soft">
                      <Icon className="size-[20px] text-brand-600" strokeWidth={1.8} />
                    </span>
                    <span>
                      <span className="block text-[15px] font-bold text-ink">{t}</span>
                      <span className="block text-[13px] text-muted">{d}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* ── closed-state invitation ── */}
        <div className="uor-invite absolute top-[168px] left-[1092px] w-[300px] border-l border-[#d3e0f0] pl-[34px]">
          <div className="uor-rise flex min-h-[44px] items-start gap-[8px] text-[14px] leading-snug text-[#4b5a70]" style={delay(500)}>
            <Sparkles className="mt-[2px] size-[16px] shrink-0 text-brand-600" strokeWidth={2} />
            <Typewriter phrases={["Assalam o Alaikum! How can Zamulk help today?", "Find me a 10 marla house in Bahria…", "Inspect my plot while I’m abroad…", "What is my house worth today?"]} />
          </div>
          <button
            ref={stepRef}
            type="button"
            aria-expanded={open}
            aria-controls="uor-experience"
            onClick={(e) => openUp(e.detail === 0)}
            className="uor-step uor-rise group mt-[4px] flex items-center gap-[14px] text-left"
            style={delay(580)}
          >
            <span className="font-display text-[30px] leading-none font-extrabold tracking-[-0.02em] text-ink italic">Tap to see</span>
            <span className="uor-step-arrow grid size-[38px] place-items-center rounded-full bg-brand-600 text-white">
              <ArrowRight className="size-[18px]" strokeWidth={2.4} />
            </span>
          </button>
          <div className="uor-rise mt-[10px] text-[13px] text-muted" style={delay(660)}>
            {N} services, one tap away
          </div>
        </div>

        {/* ── 3D stage (villa + roof are shared between states; tiles live inside the house when closed) ── */}
        <div className="uor-stage-pos absolute top-0 left-0" style={{ width: STAGE_W, height: STAGE_H }}>
          <div
            ref={stageRef}
            className="uor-stage relative h-full w-full"
            onClick={() => {
              if (!open) openUp();
            }}
          >
            <div className="uor-3d absolute inset-0">
              {/* soft halo + cursor spotlight */}
              <div aria-hidden className="uor-layer absolute inset-0 [--z:-60px]">
                <div className="uor-halo absolute top-[70px] left-[80px] size-[460px] rounded-full bg-[radial-gradient(closest-side,rgba(120,180,250,0.32),rgba(120,180,250,0.08)_60%,transparent)]" />
                <div className="uor-spot absolute inset-0" />
              </div>

              {/* blueprint guides */}
              <svg aria-hidden viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} className="uor-guides uor-layer absolute inset-0 overflow-visible [--z:-30px]">
                <ellipse className="uor-orbit" cx={CX} cy={CY} rx={RX} ry={RY} fill="none" stroke="#9fc3ef" strokeWidth="1" strokeDasharray="3 7" />
                <path d="M96 470 H524" stroke="#b9d2f1" strokeWidth="1" strokeDasharray="2 6" />
              </svg>

              {/* roof (drawn in SVG so it can be built, lifted and lit) */}
              <svg aria-hidden viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} className="uor-layer absolute inset-0 overflow-visible [--z:10px]">
                <defs>
                  <linearGradient id="uor-roof" x1="0" x2="1" y1="0" y2="0">
                    <stop offset="0" stopColor="#5fb2fb" />
                    <stop offset="0.5" stopColor="#2a86f0" />
                    <stop offset="1" stopColor="#5fb2fb" />
                  </linearGradient>
                  <filter id="uor-glow" x="-30%" y="-60%" width="160%" height="220%">
                    <feGaussianBlur stdDeviation="9" />
                  </filter>
                  <filter id="uor-soft" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="2.2" />
                  </filter>
                </defs>

                {/* faint standing connection from the active tile (sits behind the house) */}
                <path d={signalPath(active)} fill="none" stroke="#7fb6f2" strokeWidth="1.3" strokeDasharray="3 5" className="uor-link" key={`l${active}-${openCount}`} />

                <g className="uor-roofgrp">
                  {[ROOF_L, ROOF_R].map((end, k) => {
                    const d = `M${APEX.x} ${APEX.y} L${end.x} ${end.y}`;
                    return (
                      <g key={k}>
                        <path d={d} pathLength={1} className="uor-roof uor-roof-glow" stroke="#43b3f3" strokeWidth="22" strokeLinecap="round" filter="url(#uor-glow)" />
                        <path d={d} pathLength={1} className="uor-roof" transform="translate(0 6)" stroke="#1260c4" strokeWidth="16" strokeLinecap="round" />
                        <path d={d} pathLength={1} className="uor-roof" stroke="url(#uor-roof)" strokeWidth="16" strokeLinecap="round" />
                        <path d={d} pathLength={1} className="uor-roof" transform="translate(0 -4.5)" stroke="#fff" strokeOpacity="0.75" strokeWidth="2" strokeLinecap="round" />
                        <path key={`g${active}-${openCount}`} d={d} pathLength={1} className="uor-gleam" stroke="#fff" strokeWidth="9" strokeLinecap="round" filter="url(#uor-soft)" />
                      </g>
                    );
                  })}
                  {/* the logo's 4-pane window under the apex */}
                  <g transform={`translate(${APEX.x - 13} ${APEX.y + 34})`}>
                    {[0, 1, 2, 3].map((p) => (
                      <rect
                        key={p}
                        className="uor-pane"
                        x={(p % 2) * 14}
                        y={Math.floor(p / 2) * 14}
                        width="11"
                        height="11"
                        rx="2.5"
                        style={{ "--i": p } as CSSProperties}
                      />
                    ))}
                  </g>
                </g>
              </svg>

              {/* the Zamulk emblem on its pedestal */}
              <div className="uor-layer uor-villa absolute top-[226px] left-[140px] h-[238px] w-[340px] [--z:40px]">
                <ZamulkEmblem pulse={`${active}-${openCount}`} />
              </div>

              {/* signal: traced from the active tile up to the roof apex */}
              <svg aria-hidden viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} className="uor-sigwrap uor-layer pointer-events-none absolute inset-0 overflow-visible [--z:60px]">
                <g key={`s${active}-${openCount}`}>
                  <path d={signalPath(active)} pathLength={1} fill="none" stroke="#43b3f3" strokeWidth="7" strokeLinecap="round" filter="url(#uor-soft)" className="uor-signal" />
                  <path d={signalPath(active)} pathLength={1} fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" className="uor-signal" />
                </g>
              </svg>

              {/* service tiles (mouse targets; the dock below is the keyboard tab list) */}
              <div id="uor-experience" className="uor-layer absolute inset-0 [--z:70px]" inert={!open}>
                {services.map((sv, i) => {
                  const { x, y } = ring[i];
                  const Icon = sv.icon;
                  const on = i === active;
                  return (
                    <button
                      key={sv.id}
                      type="button"
                      tabIndex={-1}
                      aria-hidden
                      onClick={() => pick(i)}
                      onPointerEnter={hoverPick(i)}
                      onPointerMove={onTileMove}
                      onPointerLeave={(e) => {
                        hoverCancel();
                        onTileLeave(e);
                      }}
                      className={`uor-tile group absolute grid place-items-center rounded-[22px] text-center ${on ? "is-on" : ""}`}
                      style={
                        {
                          left: x - TILE / 2,
                          top: y - TILE / 2,
                          width: TILE,
                          height: TILE,
                          "--fx": `${CX - x}px`,
                          "--fy": `${CY + 40 - y}px`,
                          "--din": `${240 + pairRank(i) * 55}ms`,
                          "--dout": `${100 + (N / 2 - 1 - pairRank(i)) * 25}ms`,
                        } as CSSProperties
                      }
                    >
                      <span className="flex flex-col items-center">
                        <Icon className="uor-tile-icon size-[26px]" strokeWidth={1.7} />
                        <span className="uor-tile-label mt-[6px] text-[12.5px] leading-[1.12] font-bold whitespace-pre-line">{sv.tile}</span>
                      </span>
                      {sv.badge && (
                        <span className="absolute -top-[7px] -right-[8px] rounded-full bg-brand-600 px-[7px] py-[1px] text-[10.5px] font-bold text-white shadow-soft">
                          {sv.badge}
                        </span>
                      )}
                      {on && <span aria-hidden className="uor-tile-progress absolute inset-x-[16px] bottom-[9px] h-[3px] rounded-full" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* ── minimise ── */}
        <button
          type="button"
          aria-expanded={open}
          aria-controls="uor-experience"
          onClick={closeUp}
          inert={!open}
          className="uor-min absolute top-[24px] right-[30px] flex h-[32px] items-center gap-[7px] rounded-[8px] border border-line bg-white px-[12px] text-[13px] font-semibold text-ink shadow-soft"
        >
          <ChevronUp className="size-[16px]" strokeWidth={2.2} /> Minimise
        </button>

        {/* ── live preview ── */}
        <div
          id="uor-panel"
          role="tabpanel"
          aria-labelledby={`uor-tab-${s.id}`}
          inert={!open}
          ref={cardRef}
          className="uor-card absolute top-[78px] left-[1058px] flex h-[540px] w-[352px] flex-col overflow-hidden rounded-[22px] border border-white bg-white/95 p-[22px] shadow-[0_24px_60px_-24px_rgba(11,31,58,0.28)]"
        >
          <div key={`${active}-${openCount}`} className="uor-swap flex min-h-0 flex-1 flex-col" style={{ "--dx": `${dir * 16}px` } as CSSProperties}>
            <div className="uor-s flex items-start gap-[14px]" style={delay(0)}>
              <span className="grid size-[48px] shrink-0 place-items-center rounded-[14px] bg-brand-50">
                <s.icon className="size-[24px] text-brand-600" strokeWidth={1.8} />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2">
                  <span className="text-[20px] leading-tight font-extrabold tracking-[-0.01em] text-ink">{s.title}</span>
                  <span className="text-[12px] font-semibold text-muted tabular-nums">
                    {String(active + 1).padStart(2, "0")} / {N}
                  </span>
                </span>
                <span className="mt-[3px] block text-[13.5px] leading-[1.4] text-muted">{s.desc}</span>
              </span>
            </div>
            <div className="mt-[16px] h-px bg-line" />
            <div className="relative mt-[16px] min-h-0 flex-1">
              <Preview id={s.id} />
            </div>
            <a href={CTA_HREF[s.id] ?? "/properties/buy"} className="uor-s btn-primary mt-[14px] flex h-[42px] items-center justify-center gap-2 rounded-[11px] text-[14px] font-semibold" style={delay(420)}>
              {s.cta} <ArrowRight className="size-[16px]" strokeWidth={2.2} />
            </a>
          </div>

          {/* controls */}
          <div className="mt-[14px] flex items-center gap-[10px] border-t border-line pt-[12px]">
            <button type="button" aria-label="Previous service" onClick={() => pick((active - 1 + N) % N, -1)} className="uor-ctl">
              <ChevronLeft className="size-[17px]" strokeWidth={2.2} />
            </button>
            <div className="flex flex-1 items-center justify-center gap-[5px]" aria-hidden>
              {services.map((sv, i) => (
                <span key={sv.id} className={`uor-dot ${i === active ? "is-on" : ""}`} />
              ))}
            </div>
            <button
              type="button"
              aria-label={playing ? "Pause tour" : "Play tour"}
              aria-pressed={playing}
              onClick={() => {
                setPlaying((p) => !p);
                resetProgress();
              }}
              className="uor-ctl"
            >
              {playing ? <Pause className="size-[15px]" strokeWidth={2.4} /> : <Play className="size-[15px]" strokeWidth={2.4} />}
            </button>
            <button type="button" aria-label="Next service" onClick={() => pick((active + 1) % N, 1)} className="uor-ctl">
              <ChevronRight className="size-[17px]" strokeWidth={2.2} />
            </button>
          </div>
        </div>

        {/* ── dock (the accessible tab list) ── */}
        <div
          role="tablist"
          aria-label="Zamulk services"
          inert={!open}
          className="uor-dock absolute inset-x-[30px] top-[666px] grid grid-cols-10 rounded-[20px] border border-white bg-white/90 px-[8px] py-[10px] shadow-card"
          ref={dockRef}
        >
          {services.map((sv, i) => {
            const Icon = sv.icon;
            const on = i === active;
            return (
              <button
                key={sv.id}
                ref={(el) => {
                  dockRefs.current[i] = el;
                }}
                id={`uor-tab-${sv.id}`}
                role="tab"
                type="button"
                aria-selected={on}
                aria-controls="uor-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => pick(i)}
                onPointerEnter={hoverPick(i)}
                onPointerLeave={hoverCancel}
                onKeyDown={(e) => onDockKey(e, i)}
                className={`uor-dock-item group relative flex flex-col items-center rounded-[14px] px-[6px] pt-[10px] pb-[12px] text-center ${on ? "is-on" : ""}`}
              >
                {i > 0 && <span aria-hidden className="absolute top-[18px] bottom-[18px] left-0 w-px bg-line" />}
                <Icon className="fx-lift size-[22px] text-brand-600" strokeWidth={1.7} />
                <span className="uor-dock-label mt-[7px] text-[13px] leading-tight font-bold text-ink transition-colors">{sv.dock}</span>
                <span className="mt-[2px] text-[11.5px] leading-tight whitespace-nowrap text-muted">{sv.sub}</span>
                {on && <span aria-hidden className="uor-dock-progress absolute inset-x-[22px] bottom-[3px] h-[2px] rounded-full" />}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── previews ───────────────────────── */

function Preview({ id }: { id: string }) {
  switch (id) {
    case "buy":
      return <BuyPreview />;
    case "rent":
      return <RentPreview />;
    case "wanted":
      return <WantedPreview />;
    case "verified":
      return <VerifiedPreview />;
    case "projects":
      return <ProjectsPreview />;
    case "overseas":
      return <OverseasPreview />;
    case "broker":
      return <BrokerPreview />;
    case "agencies":
      return <AgenciesPreview />;
    case "insights":
      return <InsightsPreview />;
    default:
      return <MapsPreview />;
  }
}

const buyTabs = [
  { k: "Residential", img: "/img/listing-1.jpg", title: "10 Marla House – DHA Lahore", loc: "DHA Phase 6, Lahore", specs: ["5 Beds", "6 Baths", "10 Marla"], price: "PKR 6.75 Crore" },
  { k: "Plot", img: "/img/locality-bahria.jpg", title: "1 Kanal Plot – Bahria Town", loc: "Bahria Town Phase 8, Rawalpindi", specs: ["Corner", "Possession", "1 Kanal"], price: "PKR 1.95 Crore" },
  { k: "Commercial", img: "/img/project-2.jpg", title: "Ground-floor Shop – Blue Area", loc: "Jinnah Avenue, Islamabad", specs: ["Frontage", "Rented", "420 sq ft"], price: "PKR 3.40 Crore" },
];

function BuyPreview() {
  const [tab, setTab] = useState(0);
  const [liked, setLiked] = useState(false);
  const l = buyTabs[tab];
  const icons = [BedDouble, Bath, Ruler];
  return (
    <div className="flex h-full flex-col">
      <div className="uor-s flex gap-[6px]" style={delay(60)}>
        {buyTabs.map((t, i) => (
          <button
            key={t.k}
            type="button"
            onClick={() => setTab(i)}
            className={`h-[30px] flex-1 rounded-[8px] text-[12.5px] font-semibold transition-colors ${i === tab ? "bg-brand-600 text-white" : "bg-[#f1f5fb] text-ink hover:bg-brand-50"}`}
          >
            {t.k}
          </button>
        ))}
      </div>
      <div key={tab} className="uor-s mt-[12px] overflow-hidden rounded-[14px] border border-line" style={delay(tab ? 0 : 140)}>
        <div className="uor-photo relative h-[128px]">
          <Image src={l.img} alt={l.title} fill sizes="360px" className="object-cover" />
          <span className="absolute top-[10px] left-[10px] inline-flex items-center gap-[5px] rounded-full bg-white/95 px-[9px] py-[3px] text-[11.5px] font-semibold text-verified-dark">
            <ShieldCheck className="size-[13px]" strokeWidth={2.2} /> Verified
          </span>
          <button
            type="button"
            aria-label="Save listing"
            aria-pressed={liked}
            onClick={() => setLiked((v) => !v)}
            className="absolute top-[8px] right-[8px] grid size-[30px] place-items-center rounded-full bg-white/90"
          >
            <Heart className={`size-[15px] ${liked ? "heart-pop fill-[#ef4444] text-[#ef4444]" : "text-ink"}`} strokeWidth={2} />
          </button>
        </div>
        <div className="px-[14px] py-[11px]">
          <div className="text-[15px] font-bold text-ink">{l.title}</div>
          <div className="mt-[3px] flex items-center gap-[5px] text-[12.5px] text-muted">
            <MapPin className="size-[13px]" /> {l.loc}
          </div>
          <div className="mt-[8px] flex gap-[14px] text-[12.5px] text-ink">
            {l.specs.map((sp, i) => {
              const I = icons[i];
              return (
                <span key={sp} className="flex items-center gap-[5px]">
                  <I className="size-[14px] text-muted" strokeWidth={1.8} /> {sp}
                </span>
              );
            })}
          </div>
          <div className="mt-[8px] text-[18px] font-extrabold text-brand-600">{l.price}</div>
        </div>
      </div>
    </div>
  );
}

function RentPreview() {
  return (
    <div className="flex h-full flex-col">
      <div className="uor-s uor-photo relative h-[160px] overflow-hidden rounded-[14px]" style={delay(80)}>
        <Image src="/img/listing-2.jpg" alt="Upper portion for rent in DHA Lahore" fill sizes="360px" className="object-cover" />
        <span className="absolute bottom-[10px] left-[10px] rounded-full bg-navy-900/80 px-[10px] py-[3px] text-[11.5px] font-semibold text-white">
          Available from 1 Jan
        </span>
      </div>
      <div className="uor-s mt-[12px]" style={delay(160)}>
        <div className="text-[15px] font-bold text-ink">Upper portion · 10 Marla</div>
        <div className="mt-[3px] flex items-center gap-[5px] text-[12.5px] text-muted">
          <MapPin className="size-[13px]" /> DHA Phase 5, Lahore
        </div>
      </div>
      <div className="uor-s mt-[10px] flex items-end gap-[6px]" style={delay(240)}>
        <CountUp to={85000} prefix="PKR " duration={1100} className="text-[24px] leading-none font-extrabold text-brand-600 tabular-nums" />
        <span className="pb-[2px] text-[13px] text-muted">/ month</span>
      </div>
      <div className="uor-s mt-[12px] flex flex-wrap gap-[6px]" style={delay(320)}>
        {["3 Beds", "Separate gate", "Family", "Gas & water"].map((c) => (
          <span key={c} className="rounded-full bg-[#f1f5fb] px-[10px] py-[4px] text-[12px] font-medium text-ink">
            {c}
          </span>
        ))}
      </div>
    </div>
  );
}

function WantedPreview() {
  const rows = [
    { k: "Property", v: "House · 5 Marla" },
    { k: "Area", v: "Bahria Town Phase 8" },
    { k: "Budget", v: "Up to PKR 2 Crore" },
  ];
  return (
    <div className="flex h-full flex-col">
      <div className="uor-s rounded-[14px] border border-line bg-[#f8fbff] p-[14px]" style={delay(60)}>
        <div className="text-[12px] font-bold tracking-[0.1em] text-brand-600 uppercase">I’m looking for</div>
        <div className="mt-[10px] space-y-[8px]">
          {rows.map((r, i) => (
            <div key={r.k} className="uor-field flex items-center justify-between rounded-[9px] bg-white px-[12px] py-[8px] shadow-soft" style={delay(200 + i * 220)}>
              <span className="text-[12.5px] text-muted">{r.k}</span>
              <span className="uor-type text-[13.5px] font-semibold text-ink" style={delay(320 + i * 220)}>
                {r.v}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="uor-s mt-[14px] flex items-center gap-[12px]" style={delay(900)}>
        <div className="flex -space-x-[10px]">
          {["/img/avatar-1.jpg", "/img/avatar-2.jpg", "/img/avatar-3.jpg"].map((a, i) => (
            <span key={a} className="uor-pop relative size-[34px] overflow-hidden rounded-full border-2 border-white" style={delay(1000 + i * 140)}>
              <Image src={a} alt="" fill sizes="34px" className="object-cover" />
            </span>
          ))}
        </div>
        <div>
          <div className="text-[14px] font-bold text-ink">3 verified agents responded</div>
          <div className="text-[12.5px] text-muted">Average reply in 18 minutes</div>
        </div>
      </div>
    </div>
  );
}

function VerifiedPreview() {
  const steps = [
    { t: "Listed by broker", d: "12 Oct 2026" },
    { t: "Reconfirmed", d: "9 Nov 2026" },
    { t: "Reconfirmed · still available", d: "6 Dec 2026 · 3 days ago" },
  ];
  return (
    <div className="flex h-full flex-col">
      <div className="uor-s uor-photo relative h-[128px] overflow-hidden rounded-[14px]" style={delay(80)}>
        <Image src="/img/listing-3.jpg" alt="Verified house listing" fill sizes="360px" className="object-cover" />
        <span className="uor-pop absolute top-[10px] left-[10px] inline-flex items-center gap-[5px] rounded-full bg-white/95 px-[9px] py-[3px] text-[11.5px] font-semibold text-verified-dark" style={delay(700)}>
          <ShieldCheck className="size-[13px]" strokeWidth={2.2} /> Verified
        </span>
      </div>
      <ol className="mt-[14px] space-y-[11px]">
        {steps.map((st, i) => (
          <li key={st.t} className="uor-s flex items-center gap-[12px]" style={delay(220 + i * 200)}>
            <span className="grid size-[26px] shrink-0 place-items-center rounded-full bg-[#e3f6e9]">
              <svg viewBox="0 0 24 24" className="uor-check size-[14px]" style={delay(360 + i * 200)}>
                <path d="M5 12.5l4.2 4L19 7" fill="none" stroke="#0f7a3a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
              </svg>
            </span>
            <span className="flex-1 text-[13.5px] font-semibold text-ink">{st.t}</span>
            <span className="text-[12px] text-muted">{st.d}</span>
          </li>
        ))}
      </ol>
      <div className="uor-s mt-[12px] rounded-[10px] bg-[#f1f5fb] px-[12px] py-[8px] text-[12.5px] text-muted" style={delay(900)}>
        Not reconfirmed in 30 days? It’s removed automatically.
      </div>
    </div>
  );
}

function ProjectsPreview() {
  const plan = [
    { t: "Booking", v: "20%", w: 20 },
    { t: "36 monthly instalments", v: "60%", w: 60 },
    { t: "On possession", v: "20%", w: 20 },
  ];
  return (
    <div className="flex h-full flex-col">
      <div className="uor-s uor-photo relative h-[140px] overflow-hidden rounded-[14px]" style={delay(80)}>
        <Image src="/img/project-1.jpg" alt="Skyline Residences development" fill sizes="360px" className="object-cover" />
        <span className="absolute top-[10px] left-[10px] rounded-full bg-brand-600 px-[9px] py-[2px] text-[11.5px] font-bold text-white">New launch</span>
      </div>
      <div className="uor-s mt-[12px] flex items-end justify-between" style={delay(160)}>
        <div>
          <div className="text-[15px] font-bold text-ink">Skyline Residences</div>
          <div className="mt-[2px] flex items-center gap-[5px] text-[12.5px] text-muted">
            <MapPin className="size-[13px]" /> Gulberg Greens, Islamabad
          </div>
        </div>
        <div className="text-right">
          <div className="text-[11.5px] text-muted">Starting from</div>
          <div className="text-[17px] font-extrabold text-brand-600">PKR 85 Lakh</div>
        </div>
      </div>
      <div className="uor-s mt-[14px]" style={delay(260)}>
        <div className="flex h-[8px] gap-[3px] overflow-hidden rounded-full">
          {plan.map((p, i) => (
            <span key={p.t} className="uor-grow h-full rounded-full" style={{ width: `${p.w}%`, background: ["#1875e5", "#50a3fb", "#a9d0fb"][i], ...delay(380 + i * 220) } as CSSProperties} />
          ))}
        </div>
        <div className="mt-[9px] grid grid-cols-3 gap-[6px]">
          {plan.map((p, i) => (
            <div key={p.t} className="uor-s" style={delay(480 + i * 160)}>
              <div className="text-[14px] font-extrabold text-ink">{p.v}</div>
              <div className="text-[11.5px] leading-tight text-muted">{p.t}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function OverseasPreview() {
  return (
    <div className="flex h-full flex-col">
      <div className="uor-report uor-s rounded-[14px] border border-line bg-white p-[10px] shadow-soft" style={delay(80)}>
        <div className="grid h-[132px] grid-cols-[1.7fr_1fr] gap-[6px]">
          <div className="relative overflow-hidden rounded-[9px]">
            <Image src="/img/inspection-house.jpg" alt="Inspected house" fill sizes="220px" className="object-cover" />
          </div>
          <div className="grid gap-[6px]">
            <div className="relative overflow-hidden rounded-[9px]">
              <Image src="/img/interior-1.jpg" alt="" fill sizes="120px" className="object-cover" />
            </div>
            <div className="relative overflow-hidden rounded-[9px]">
              <Image src="/img/interior-2.jpg" alt="" fill sizes="120px" className="object-cover" />
            </div>
          </div>
        </div>
        <div className="mt-[9px] flex items-center justify-between px-[2px] text-[12.5px]">
          <span className="flex items-center gap-[6px] text-ink">
            <CalendarCheck className="size-[14px] text-brand-600" /> Visited 22 Nov 2026 · 10:40 AM
          </span>
          <span className="uor-stamp rounded-[6px] border border-verified/40 px-[6px] py-[1px] text-[11px] font-bold text-verified-dark uppercase" style={delay(900)}>
            Dated
          </span>
        </div>
      </div>
      <div className="mt-[12px] grid grid-cols-3 gap-[8px]">
        {["Structure", "Utilities", "Occupancy"].map((c, i) => (
          <div key={c} className="uor-s flex items-center gap-[7px] rounded-[10px] bg-[#f1f5fb] px-[10px] py-[8px]" style={delay(420 + i * 160)}>
            <Check className="size-[14px] text-verified-dark" strokeWidth={3} />
            <span className="text-[12.5px] font-semibold text-ink">{c}</span>
          </div>
        ))}
      </div>
      <div className="uor-s mt-[10px] text-[12.5px] text-muted" style={delay(900)}>
        <MapPin className="mr-[4px] inline size-[13px]" /> Bahria Town Phase 8 · report sent to Dubai
      </div>
    </div>
  );
}

function BrokerPreview() {
  const kpis = [
    { k: "Active listings", el: <CountUp to={124} duration={1100} /> },
    { k: "New leads", el: <CountUp to={38} duration={1100} /> },
    { k: "Commission", el: <CountUp to={4.8} decimals={1} prefix="PKR " suffix=" L" duration={1100} /> },
  ];
  const pipe = [
    { k: "New", v: 38 },
    { k: "Viewing", v: 16 },
    { k: "Offer", v: 8 },
    { k: "Closed", v: 4 },
  ];
  return (
    <div className="flex h-full flex-col">
      <div className="uor-s flex items-center justify-between" style={delay(60)}>
        <span className="text-[13px] font-bold text-ink">Agency overview</span>
        <span className="rounded-full bg-[#f1f5fb] px-[9px] py-[2px] text-[11.5px] text-muted">This month</span>
      </div>
      <div className="mt-[10px] grid grid-cols-3 gap-[8px]">
        {kpis.map((k, i) => (
          <div key={k.k} className="uor-s rounded-[12px] border border-line px-[10px] py-[10px]" style={delay(140 + i * 90)}>
            <div className="text-[11.5px] text-muted">{k.k}</div>
            <div className="mt-[3px] text-[18px] font-extrabold text-ink tabular-nums">{k.el}</div>
          </div>
        ))}
      </div>
      <div className="uor-s mt-[14px] text-[13px] font-bold text-ink" style={delay(380)}>
        Leads pipeline
      </div>
      <div className="mt-[8px] space-y-[8px]">
        {pipe.map((p, i) => (
          <div key={p.k} className="uor-s flex items-center gap-[10px]" style={delay(420 + i * 80)}>
            <span className="w-[54px] text-[12.5px] text-muted">{p.k}</span>
            <span className="h-[10px] flex-1 overflow-hidden rounded-full bg-[#eef3fa]">
              <span className="uor-grow block h-full rounded-full bg-[linear-gradient(90deg,#1875e5,#43b3f3)]" style={{ width: `${(p.v / 38) * 100}%`, ...delay(520 + i * 110) } as CSSProperties} />
            </span>
            <span className="w-[22px] text-right text-[13px] font-bold text-ink tabular-nums">{p.v}</span>
          </div>
        ))}
      </div>
      <div className="uor-s mt-[12px] text-[12.5px] text-muted" style={delay(900)}>
        Plans from <span className="font-bold text-ink">PKR 2,500/month</span>
      </div>
    </div>
  );
}

const agencyList = [
  { name: "Premium Estate", logo: "premium-estate", area: "DHA Lahore", rating: "4.9", listings: 120 },
  { name: "Bahria Associates", logo: "bahria-associates", area: "Bahria Town, Rawalpindi", rating: "4.7", listings: 86 },
  { name: "Capital Realtors", logo: "capital-realtors", area: "Gulberg, Islamabad", rating: "4.9", listings: 104 },
];

function AgenciesPreview() {
  return (
    <div className="space-y-[10px]">
      {agencyList.map((a, i) => (
        <div key={a.name} className="uor-s flex items-center gap-[12px] rounded-[14px] border border-line px-[12px] py-[11px]" style={delay(80 + i * 130)}>
          <span className="relative grid size-[46px] shrink-0 place-items-center overflow-hidden rounded-[12px] bg-[#eef1f6]">
            <Image src={`/img/agencies/${a.logo}.png`} alt="" width={36} height={36} className="object-contain" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-[5px] text-[14px] font-bold text-ink">
              {a.name}
              <ShieldCheck className="size-[14px] text-brand-600" strokeWidth={2.2} />
            </span>
            <span className="block text-[12px] text-muted">{a.area}</span>
          </span>
          <span className="text-right">
            <span className="flex items-center justify-end gap-[3px] text-[13px] font-bold text-ink">
              <Star className="size-[13px] fill-[#f5b400] text-[#f5b400]" /> {a.rating}
            </span>
            <span className="block text-[11.5px] text-muted">{a.listings} listings</span>
          </span>
        </div>
      ))}
    </div>
  );
}

const trend = [6.9, 7.0, 7.1, 7.05, 7.3, 7.5, 7.45, 7.7, 7.9, 8.1, 8.05, 8.4];

function InsightsPreview() {
  const W = 356;
  const H = 150;
  const min = 6.7;
  const max = 8.6;
  const pts = trend.map((v, i) => [(i / (trend.length - 1)) * W, H - ((v - min) / (max - min)) * H] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const area = `${line} L${W} ${H} L0 ${H} Z`;
  const [lx, ly] = pts[pts.length - 1];
  return (
    <div className="flex h-full flex-col">
      <div className="uor-s flex items-end justify-between" style={delay(60)}>
        <div>
          <div className="text-[12.5px] text-muted">DHA Lahore · 10 Marla house, avg.</div>
          <div className="mt-[2px] text-[22px] font-extrabold text-ink">PKR 8.4 Crore</div>
        </div>
        <span className="inline-flex items-center gap-[4px] rounded-full bg-[#e3f6e9] px-[9px] py-[3px] text-[12.5px] font-bold text-verified-dark">
          <TrendingUp className="size-[14px]" strokeWidth={2.4} /> +12.2%
        </span>
      </div>
      <div className="uor-s relative mt-[14px]" style={delay(140)}>
        <svg viewBox={`-6 -14 ${W + 12} ${H + 22}`} className="w-full overflow-visible">
          <defs>
            <linearGradient id="uor-area" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#1875e5" stopOpacity="0.22" />
              <stop offset="1" stopColor="#1875e5" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((g) => (
            <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} stroke="#e3eaf3" strokeDasharray="3 5" />
          ))}
          <path d={area} fill="url(#uor-area)" className="uor-area" />
          <path d={line} pathLength={1} fill="none" stroke="#1875e5" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="uor-line" />
          <circle cx={lx} cy={ly} r="10" fill="#1875e5" opacity="0.15" className="uor-ping" />
          <circle cx={lx} cy={ly} r="4.5" fill="#fff" stroke="#1875e5" strokeWidth="2.5" className="uor-end" />
        </svg>
        <div className="mt-[6px] flex justify-between text-[11px] text-muted">
          {["Jan", "Mar", "May", "Jul", "Sep", "Dec"].map((m) => (
            <span key={m}>{m}</span>
          ))}
        </div>
      </div>
      <div className="uor-s mt-[12px] grid grid-cols-2 gap-[8px]" style={delay(700)}>
        {[
          { k: "Bahria Town Ph 8", v: "+9.4%" },
          { k: "Gulberg Islamabad", v: "+14.1%" },
        ].map((r) => (
          <div key={r.k} className="rounded-[10px] bg-[#f1f5fb] px-[10px] py-[7px]">
            <div className="text-[11.5px] text-muted">{r.k}</div>
            <div className="text-[14px] font-bold text-ink">{r.v}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

const blocks = [
  { id: "A", x: 12, y: 10, w: 96, h: 56 },
  { id: "B", x: 120, y: 10, w: 110, h: 56 },
  { id: "C", x: 242, y: 10, w: 102, h: 56 },
  { id: "D", x: 12, y: 86, w: 96, h: 62 },
  { id: "E", x: 242, y: 86, w: 102, h: 62 },
  { id: "F", x: 12, y: 168, w: 150, h: 40 },
  { id: "G", x: 182, y: 168, w: 162, h: 40 },
];

function MapsPreview() {
  const [pick, setPick] = useState("E");
  const b = blocks.find((x) => x.id === pick)!;
  return (
    <div className="flex h-full flex-col">
      <div className="uor-s flex items-center justify-between" style={delay(60)}>
        <span className="text-[13px] font-bold text-ink">Bahria Town Phase 8</span>
        <span className="text-[12px] text-muted">Tap a sector</span>
      </div>
      <div className="uor-s relative mt-[10px] overflow-hidden rounded-[14px] border border-line bg-[#f4f8fd]" style={delay(140)}>
        <svg viewBox="0 0 356 218" className="block w-full">
          <rect x="120" y="86" width="110" height="62" rx="10" fill="#dff1e4" />
          <text x="175" y="121" textAnchor="middle" fontSize="11" fill="#3f8a57" fontWeight="600">
            Central park
          </text>
          {blocks.map((bl, i) => (
            <g key={bl.id} className="uor-block cursor-pointer" style={delay(200 + i * 60)} onClick={() => setPick(bl.id)}>
              <rect
                x={bl.x}
                y={bl.y}
                width={bl.w}
                height={bl.h}
                rx="9"
                fill={bl.id === pick ? "#1875e5" : "#fff"}
                stroke={bl.id === pick ? "#1875e5" : "#d5e3f4"}
                style={{ transition: "fill .3s, stroke .3s" }}
              />
              <text x={bl.x + bl.w / 2} y={bl.y + bl.h / 2 + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill={bl.id === pick ? "#fff" : "#0e1726"} style={{ transition: "fill .3s" }}>
                Sector {bl.id}
              </text>
            </g>
          ))}
          <path d="M0 76 H356 M114 0 V218 M236 0 V218 M0 158 H356" stroke="#fff" strokeWidth="7" />
          <path d="M0 76 H356 M114 0 V218 M236 0 V218 M0 158 H356" stroke="#c9d9ee" strokeWidth="1" strokeDasharray="4 6" />
        </svg>
        <span key={pick} className="uor-pin absolute" style={{ left: `${((b.x + b.w / 2) / 356) * 100}%`, top: `${((b.y + b.h / 2) / 218) * 100}%` }}>
          <MapPin className="size-[26px] -translate-x-1/2 -translate-y-[110%] fill-white text-brand-600" strokeWidth={2.2} />
        </span>
      </div>
      <div key={`i${pick}`} className="uor-s mt-[10px] flex items-center justify-between rounded-[10px] bg-[#f1f5fb] px-[12px] py-[8px] text-[12.5px]" style={delay(pick === "E" ? 600 : 0)}>
        <span className="font-bold text-ink">Sector {pick}</span>
        <span className="text-muted">
          {90 + b.w} plots · {Math.round(b.w / 4)} live listings
        </span>
      </div>
    </div>
  );
}
