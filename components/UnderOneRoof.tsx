"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Phone, Volume2, VolumeX, X } from "lucide-react";
import { WhatsAppIcon } from "./icons";
import { CONTACT } from "@/lib/site";
import { closeSound, hoverSound, openSound, pressSound, setSound, useSoundOn } from "@/lib/sound";
import { TONE } from "./home/tones";
import { IconAssessment, IconBroker, IconGavel, IconHome, IconKey, IconOverseas, IconProjects, IconTour } from "./home/ToolIcons";

type Tone = (typeof TONE)[keyof typeof TONE];
type Service = { id: string; label: string; title: string; desc: string; cta: string; href: string; icon: (p: { dark: string; light: string }) => React.ReactElement; tone: Tone };

const SERVICES: Service[] = [
  { id: "buy", label: "Buy or rent", title: "Buy or rent", desc: "Verified homes, plots and shops.", cta: "Browse homes", href: "/properties/buy", icon: IconHome, tone: TONE.sky },
  { id: "sell", label: "Sell", title: "Sell your property", desc: "List it free and hear from buyers.", cta: "Add property", href: "/add-property", icon: IconKey, tone: TONE.mint },
  { id: "projects", label: "New projects", title: "New projects", desc: "Approved launches with payment plans.", cta: "See projects", href: "/projects", icon: IconProjects, tone: TONE.lilac },
  { id: "auction", label: "Auction", title: "Auction room", desc: "Bid online. The highest offer wins.", cta: "See the lots", href: "/auction-room", icon: IconGavel, tone: TONE.sand },
  { id: "value", label: "Price check", title: "Price check", desc: "What a property is worth today.", cta: "Check a price", href: "/property-assessment", icon: IconAssessment, tone: TONE.mint },
  { id: "overseas", label: "Overseas", title: "Overseas inspections", desc: "We visit and send you a dated report.", cta: "Book a visit", href: "/overseas", icon: IconOverseas, tone: TONE.teal },
  { id: "agents", label: "Agents", title: "Find an agent", desc: "Verified agents who reply fast.", cta: "See agents", href: "/agents", icon: IconBroker, tone: TONE.rose },
  { id: "tours", label: "360° tours", title: "360° tours", desc: "Walk through a home from anywhere.", cta: "See how it works", href: "/vision360", icon: IconTour, tone: TONE.lilac },
];

const N = SERVICES.length;
const R = 40; // orbit radius, % of the stage
const TOUR_MS = 4800;
const pos = (i: number) => {
  const a = ((-90 + (360 / N) * i) * Math.PI) / 180;
  return { x: 50 + R * Math.cos(a), y: 50 + R * Math.sin(a) };
};

/** "Click or call, we do it": tap the mark and the services open in a circle around it. */
export function UnderOneRoof() {
  const [open, setOpen] = useState(false);
  /* whole steps round the circle, never wrapped, so the coloured part of the skyline always takes the short way */
  const [turn, setTurn] = useState(0);
  const active = ((turn % N) + N) % N;
  const [hold, setHold] = useState(false);
  const [reduce, setReduce] = useState(false);
  const sound = useSoundOn();
  const holdTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduce(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  /* a gentle tour while open; any hover, focus or pick pauses it */
  useEffect(() => {
    if (!open || hold || reduce) return;
    const t = setInterval(() => setTurn((t) => t + 1), TOUR_MS);
    return () => clearInterval(t);
  }, [open, hold, reduce]);
  useEffect(() => () => clearTimeout(holdTimer.current), []);

  const pick = (i: number) => {
    setTurn((t) => {
      const step = (((i - t) % N) + N) % N;
      return t + (step > N / 2 ? step - N : step);
    });
    setHold(true);
    clearTimeout(holdTimer.current);
    holdTimer.current = setTimeout(() => setHold(false), 12000);
  };

  const s = SERVICES[active];
  const p = pos(active);
  const tel = `tel:${CONTACT.phones[0].replace(/\s/g, "")}`;

  return (
    <section id="services" className="mx-auto max-w-[1440px] px-[16px] sec-gap sm:px-[24px] lg:px-[30px] xl:px-[44px]" aria-labelledby="orb-title">
      <div className="grid items-center gap-[28px] overflow-hidden rounded-[28px] bg-[linear-gradient(160deg,#f3f8ff_0%,#ffffff_55%,#f4fbf7_100%)] px-[18px] py-[30px] ring-1 ring-brand-600/10 sm:px-[30px] lg:grid-cols-[0.85fr_1.15fr] lg:gap-[20px] lg:px-[64px] lg:py-[36px]">
        {/* copy */}
        <div data-reveal className="max-w-[480px]">
          <h2 id="orb-title" className="text-[30px] leading-[1.15] font-medium tracking-[-0.01em] text-ink lg:text-[40px]">
            Click or call, <span className="text-brand-600">we do it.</span>
          </h2>
          <p lang="ur" dir="rtl" className="font-urdu mt-[10px] text-left text-[18px] leading-[1.9] text-brand-600/80">کلک کریں یا کال کریں، باقی کام ہمارا</p>
          <p className="mt-[6px] text-[14px] leading-relaxed text-muted lg:text-[15px]">
            Pick a service, or call us and we’ll handle it for you.
          </p>
          <div className="mt-[22px] flex flex-wrap gap-[10px]">
            <a href={tel} onPointerEnter={(e) => e.pointerType === "mouse" && hoverSound()} onClick={pressSound} className="inline-flex h-[46px] items-center gap-[8px] rounded-[12px] bg-brand-600 px-[18px] text-[14px] font-semibold text-white transition hover:bg-brand-700">
              <Phone className="size-[17px]" /> Call {CONTACT.phones[0]}
            </a>
            <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer" onPointerEnter={(e) => e.pointerType === "mouse" && hoverSound(2)} onClick={pressSound} className="inline-flex h-[46px] items-center gap-[8px] rounded-[12px] bg-white px-[18px] text-[14px] font-semibold text-ink ring-1 ring-line transition hover:ring-[#25d366]">
              <WhatsAppIcon className="size-[18px] text-[#25d366]" /> WhatsApp
            </a>
          </div>
          <p className="mt-[12px] text-[12.5px] text-muted">{CONTACT.hours}</p>
        </div>

        {/* orbit */}
        <div
          className="orb relative mx-auto aspect-square w-full max-w-[480px]"
          data-open={open}
          onPointerEnter={() => setHold(true)}
          onPointerLeave={() => setHold(false)}
          onFocusCapture={() => setHold(true)}
          onBlurCapture={() => setHold(false)}
        >
          {/* Pakistan's skyline, drawn round the ring; the part beside the chosen service keeps its colour */}
          <div data-reveal="fade" className="sky pointer-events-none absolute inset-0" aria-hidden>
            <div className="sky-art absolute inset-0">
              <Image src="/img/skyline-ring.webp" alt="" fill sizes="(min-width: 640px) 680px, 120vw" className="sky-base object-contain" />
              <Image
                src="/img/skyline-ring.webp"
                alt=""
                fill
                sizes="(min-width: 640px) 680px, 120vw"
                className="sky-lit object-contain"
                style={{ "--sky-at": `${(360 / N) * turn}deg` } as React.CSSProperties}
              />
            </div>
          </div>

          {/* rings and the spoke to the chosen service */}
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
            <circle cx="50" cy="50" r={R} fill="none" stroke="#d3e4fa" strokeWidth="0.3" strokeDasharray="0.8 1.2" className="orb-ring" />
            <circle cx="50" cy="50" r="31" fill="none" stroke="#e6effa" strokeWidth="0.25" />
            <line x1="50" y1="50" x2={p.x} y2={p.y} stroke="#1875e5" strokeWidth="0.35" strokeLinecap="round" className="orb-spoke" pathLength={1} key={active} />
          </svg>

          {/* service tiles */}
          <div role="tablist" aria-label="Zamulk services" aria-hidden={!open}>
            {SERVICES.map((sv, i) => {
              const q = pos(i);
              const on = i === active;
              const Icon = sv.icon;
              return (
                <button
                  key={sv.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls="orb-detail"
                  tabIndex={open ? 0 : -1}
                  onClick={() => (pressSound(), pick(i))}
                  onPointerEnter={(e) => {
                    if (!open || e.pointerType !== "mouse") return;
                    hoverSound(i);
                    pick(i);
                  }}
                  className="orb-tile group absolute flex flex-col items-center"
                  style={{ left: open ? `${q.x}%` : "50%", top: open ? `${q.y}%` : "50%", transitionDelay: open ? `${80 + (i % (N / 2)) * 55}ms` : "0ms" }}
                >
                  <span className={`grid size-[44px] place-items-center rounded-[14px] bg-white shadow-[0_6px_18px_-10px_rgb(14_23_38/0.35)] ring-1 transition sm:size-[60px] sm:rounded-[18px] ${on ? "scale-[1.08] ring-2 ring-brand-600" : "ring-line group-hover:ring-brand-600/40"}`}>
                    <span className={`grid size-[34px] place-items-center rounded-[10px] sm:size-[46px] sm:rounded-[13px] ${sv.tone.bg}`}>
                      <span className="block size-[24px] sm:size-[32px]">
                        <Icon dark={sv.tone.dark} light={sv.tone.light} />
                      </span>
                    </span>
                  </span>
                  <span className={`absolute top-full mt-[3px] rounded-full bg-white/85 px-[6px] py-[1px] text-[10.5px] font-medium whitespace-nowrap sm:mt-[5px] sm:text-[12.5px] ${on ? "text-brand-600" : "text-ink/80"}`}>{sv.label}</span>
                </button>
              );
            })}
          </div>

          <button type="button" aria-pressed={sound} onClick={() => (setSound(!sound), sound || pressSound())} title={sound ? "Turn sound off" : "Turn sound on"} aria-label="Sound" className="absolute right-0 bottom-0 z-[3] grid size-[38px] place-items-center rounded-full bg-white/90 text-ink/60 ring-1 ring-line transition hover:text-brand-600">
            {sound ? <Volume2 className="size-[17px]" strokeWidth={1.9} /> : <VolumeX className="size-[17px]" strokeWidth={1.9} />}
          </button>

          {/* centre: the mark, then the chosen service */}
          <div className="absolute top-1/2 left-1/2 grid aspect-square w-[50%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-center shadow-[0_24px_60px_-30px_rgb(24_117_229/0.45)] ring-1 ring-brand-600/10">
            {!open ? (
              <button type="button" onPointerEnter={(e) => e.pointerType === "mouse" && hoverSound(4)} onClick={() => (openSound(), setOpen(true))} className="orb-invite group grid h-full w-full place-items-center rounded-full" aria-expanded={false} aria-controls="orb-detail">
                <span className="flex flex-col items-center">
                  <Image src="/brand/zamulk-logo.png" alt="Zamulk" width={120} height={110} className="h-auto w-[64px] sm:w-[92px]" />
                  <span className="mt-[10px] inline-flex items-center gap-[6px] rounded-full bg-brand-600 px-[14px] py-[7px] text-[12.5px] font-semibold text-white transition group-hover:bg-brand-700 sm:text-[13.5px]">
                    Tap to see <ArrowRight className="size-[15px] transition-transform group-hover:translate-x-[2px]" />
                  </span>
                  <span className="mt-[6px] hidden text-[12px] text-muted sm:block">{N} services</span>
                </span>
              </button>
            ) : (
              <div id="orb-detail" role="tabpanel" aria-live="polite" className="relative flex h-full w-full flex-col items-center justify-center px-[14%]">
                <div key={s.id} className="orb-detail flex flex-col items-center">
                  <span className={`grid size-[38px] place-items-center rounded-[12px] sm:size-[48px] sm:rounded-[14px] ${s.tone.bg}`}>
                    <span className="block size-[26px] sm:size-[32px]">
                      <s.icon dark={s.tone.dark} light={s.tone.light} />
                    </span>
                  </span>
                  <h3 className="mt-[8px] text-[14px] leading-tight font-semibold text-ink sm:mt-[12px] sm:text-[18px]">{s.title}</h3>
                  <p className="mt-[6px] hidden text-[13px] leading-snug text-muted sm:block">{s.desc}</p>
                  <Link href={s.href} onClick={pressSound} className="mt-[8px] inline-flex items-center gap-[5px] text-[12px] font-semibold text-brand-600 hover:underline sm:mt-[12px] sm:text-[13.5px]">
                    {s.cta} <ArrowRight className="size-[14px]" strokeWidth={2.4} />
                  </Link>
                </div>
                <button type="button" onClick={() => (closeSound(), setOpen(false))} aria-label="Close services" className="absolute top-[11%] right-[16%] grid size-[26px] place-items-center rounded-full text-muted transition hover:bg-page hover:text-ink">
                  <X className="size-[15px]" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
