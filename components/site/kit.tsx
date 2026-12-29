import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight,
  BedDouble,
  Box,
  Clapperboard,
  ChevronRight,
  Footprints,
  Hammer,
  HardHat,
  Hotel,
  KeyRound,
  Lamp,
  Landmark,
  Layers,
  Map,
  Megaphone,
  Orbit,
  PartyPopper,
  Radio,
  RadioTower,
  Refrigerator,
  Rotate3d,
  ShieldCheck,
  Sofa,
  Sun,
  Video,
  Wrench,
  Bath,
  BookOpen,
  Calculator,
  MapPin,
  Ruler,
  type LucideIcon,
} from "lucide-react";
import { WhatsAppIcon } from "../icons";

const ICONS: Record<string, LucideIcon> = {
  Bath, BedDouble, Box, Clapperboard, Footprints, Hammer, HardHat, Hotel, KeyRound, Lamp, Landmark, Layers, Map, Megaphone, Orbit, PartyPopper, Radio, RadioTower, Refrigerator, Rotate3d, ShieldCheck, Sofa, Sun, Video, Wrench,
};

/** Resolves a data-file icon name to its lucide component. */
export function Icon({ name, className, strokeWidth = 1.8 }: { name: string; className?: string; strokeWidth?: number }) {
  const I = ICONS[name] ?? Layers;
  return <I className={className} strokeWidth={strokeWidth} />;
}

export type Crumb = [label: string, href?: string];

export function Crumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="hero-rise flex flex-wrap items-center gap-[6px] text-[12.5px] text-muted">
      <Link href="/" className="hover:text-brand-600">
        Home
      </Link>
      {items.map(([label, href]) => (
        <span key={label} className="flex items-center gap-[6px]">
          <ChevronRight className="size-[13px]" />
          {href ? (
            <Link href={href} className="hover:text-brand-600">
              {label}
            </Link>
          ) : (
            <span className="font-semibold text-ink" aria-current="page">
              {label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}

/** The plain top of a page: where you are, what this is, one line about it. */
export function PageHead({ title, sub, crumbs, children }: { title: string; sub?: string; crumbs?: Crumb[]; children?: ReactNode }) {
  return (
    <Wrap className="pt-[20px] lg:pt-[30px]">
      {crumbs && <Crumbs items={crumbs} />}
      <h1 className="font-display mt-[12px] text-[28px] leading-tight font-bold text-ink lg:text-[40px]">{title}</h1>
      {sub && <p className="mt-[8px] max-w-[680px] text-[15px] leading-relaxed text-muted">{sub}</p>}
      {children}
    </Wrap>
  );
}

/**
 * Shared page hero: soft brand gradient, skyline line-art, staggered headline. `aside` fills the
 * right column on large screens and stacks under the copy on phones.
 */
export function PageHero({
  eyebrow,
  title,
  accent,
  sub,
  crumbs,
  aside,
  children,
  compact,
  photo,
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  sub: string;
  crumbs?: Crumb[];
  aside?: ReactNode;
  children?: ReactNode;
  compact?: boolean;
  /** Optional landmark photo that fades in from the right (desktop) */
  photo?: string;
}) {
  return (
    <section className="relative overflow-hidden bg-[linear-gradient(180deg,#eaf3fe_0%,#ffffff_100%)]">
      {photo ? (
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[62%] lg:block">
          <Image src={photo} alt="" fill priority sizes="62vw" className="hero-settle object-cover object-center opacity-95 [mask-image:linear-gradient(90deg,transparent,#000_38%),linear-gradient(0deg,transparent,#000_22%)] [mask-composite:intersect]" />
        </div>
      ) : (
        <Image src="/img/uor-skyline.png" alt="" width={1600} height={268} priority className="pointer-events-none absolute right-0 bottom-0 w-full opacity-40 lg:w-[72%]" />
      )}
      <div className={`relative mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-[28px] px-[18px] pt-[22px] sm:px-[32px] lg:px-[44px] ${aside ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]" : ""} ${compact ? "pb-[36px] lg:pb-[44px]" : "pb-[44px] lg:pt-[30px] lg:pb-[60px]"}`}>
        <div className="min-w-0">
          {crumbs && <Crumbs items={crumbs} />}
          <div className="hero-rise mt-[16px] flex w-fit items-center gap-[7px] rounded-full bg-brand-100/70 px-[11px] py-[4px] text-[12.5px] font-semibold text-brand-700">
            <span className="size-[7px] rounded-full bg-brand-600" /> {eyebrow}
          </div>
          <h1 className="font-display mt-[12px] max-w-[640px] text-[32px] leading-[1.08] font-extrabold text-ink sm:text-[40px] xl:text-[46px]">
            <span className="mask-line" style={{ display: "inline-block", verticalAlign: "bottom" }}>
              <span>{title}</span>
            </span>
            {accent && (
              <>
                {" "}
                <span className="mask-line" style={{ display: "inline-block", verticalAlign: "bottom" }}>
                  <span className="text-brand-600" style={{ animationDelay: "0.1s" }}>
                    {accent}
                  </span>
                </span>
              </>
            )}
          </h1>
          <p className="hero-rise mt-[10px] max-w-[560px] text-[14.5px] leading-relaxed text-[#3d4b60] lg:text-[16px]" style={{ animationDelay: "0.25s" }}>
            {sub}
          </p>
          {children && (
            <div className="hero-rise mt-[18px]" style={{ animationDelay: "0.35s" }}>
              {children}
            </div>
          )}
        </div>
        {aside && (
          <div className="hero-rise min-w-0" style={{ animationDelay: "0.3s" }}>
            {aside}
          </div>
        )}
      </div>
    </section>
  );
}

/**
 * Section title used on every secondary page: blue dash + title (one size everywhere).
 * `eyebrow` is accepted for older call sites but no longer shown, so all pages read the same.
 */
export function SectionHead({ title, sub, action, id }: { eyebrow?: string; title: string; sub?: string; action?: ReactNode; id?: string; dash?: boolean }) {
  return (
    <div id={id} className="flex scroll-mt-[100px] flex-wrap items-end justify-between gap-[12px]" data-reveal>
      <div className="min-w-0">
        <h2 className="font-display flex items-center gap-[12px] text-[21px] leading-tight font-extrabold text-ink lg:text-[25px]">
          <span className="h-[3px] w-[24px] shrink-0 rounded-full bg-brand-500" />
          {title}
        </h2>
        {sub && <p className="mt-[6px] max-w-[640px] text-[14px] leading-relaxed text-muted">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

/** Page body container with consistent gutters. */
export function Wrap({ children, className = "", narrow }: { children: ReactNode; className?: string; narrow?: boolean }) {
  return <div className={`mx-auto px-[18px] sm:px-[32px] lg:px-[44px] ${narrow ? "max-w-[1100px]" : "max-w-[1440px]"} ${className}`}>{children}</div>;
}

/** Closing band used across the secondary pages. */
export function HelpBand({ title = "Need a hand? Talk to a real person.", sub = "Our team replies on WhatsApp within minutes, 9am–9pm, seven days a week." }: { title?: string; sub?: string }) {
  return (
    <Wrap className="mt-[56px] lg:mt-[72px]">
      <div className="relative overflow-hidden rounded-[22px] bg-[linear-gradient(110deg,#0b1f44,#123a7a_60%,#1765c9)] px-[22px] py-[26px] text-white sm:px-[34px] lg:flex lg:items-center lg:gap-[30px] lg:py-[30px]" data-reveal>
        <Image src="/img/uor-skyline.png" alt="" width={1600} height={268} className="pointer-events-none absolute right-0 bottom-0 h-[86px] w-auto max-w-none opacity-[0.22] brightness-0 invert lg:h-[110px]" />
        <div className="min-w-0 flex-1">
          <div className="font-display text-[21px] font-extrabold lg:text-[25px]">{title}</div>
          <p className="mt-[6px] text-[14px] text-white/80">{sub}</p>
        </div>
        <div className="relative mt-[16px] flex flex-wrap gap-[10px] lg:mt-0 lg:mr-[220px]">
          <a href="https://wa.me/92518731288" target="_blank" rel="noreferrer" className="flex h-[46px] items-center gap-[8px] rounded-[12px] bg-[#25d366] px-[18px] text-[14px] font-semibold text-white transition hover:brightness-105">
            <WhatsAppIcon className="size-[18px]" /> WhatsApp us
          </a>
          <Link href="/contact-us" className="flex h-[46px] items-center gap-[8px] rounded-[12px] border border-white/40 px-[18px] text-[14px] font-semibold transition hover:bg-white/10">
            Contact us <ArrowRight className="size-[16px]" />
          </Link>
        </div>
      </div>
    </Wrap>
  );
}

const TOOLS: [LucideIcon, string, string, string][] = [
  [Ruler, "Area calculator", "Convert Marla, Kanal, sq ft and acres, or size a plot from its dimensions.", "/calculate-area"],
  [MapPin, "Measure a plot on the map", "Tap the corners of a plot on a society map to get its exact area.", "/calculate-area-on-maps"],
  [Calculator, "Free price assessment", "Find out what a property is worth from recent deals nearby.", "/property-assessment"],
  [BookOpen, "Property glossary", "Marla, NOC, fard, intiqal and more, in plain English.", "/glossary"],
];

/** "Related tools" row shared by every tool page; leaves out the page you are on. */
export function RelatedTools({ current }: { current: string }) {
  return (
    <Wrap className="mt-[40px]">
      <SectionHead title="Related tools" />
      <div className="mt-[14px] grid grid-cols-1 gap-[12px] md:grid-cols-3">
        {TOOLS.filter((t) => t[3] !== current)
          .slice(0, 3)
          .map(([I, t, d, h], i) => (
            <Link key={h} href={h} className="card hover-lift group flex items-center gap-[14px] p-[16px]" data-reveal style={{ transitionDelay: `${i * 60}ms` }}>
              <span className="grid size-[60px] shrink-0 place-items-center rounded-[18px] bg-[linear-gradient(135deg,#e8f2ff,#cfe4ff)] text-brand-600 shadow-[inset_0_-6px_14px_rgb(24_117_229/0.12)] transition group-hover:scale-105">
                <I className="size-[26px]" strokeWidth={1.6} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-bold text-ink group-hover:text-brand-700">{t}</span>
                <span className="mt-[2px] block text-[13px] leading-snug text-muted">{d}</span>
              </span>
              <span className="grid size-[34px] shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white">
                <ArrowRight className="size-[16px]" />
              </span>
            </Link>
          ))}
      </div>
    </Wrap>
  );
}

/** Four small trust facts in white tiles, used under secondary-page heroes. */
export function TrustStrip({ items }: { items: readonly (readonly [LucideIcon, string, string])[] }) {
  return (
    <div className="grid grid-cols-1 gap-[8px] sm:grid-cols-2 sm:gap-[10px] lg:grid-cols-4">
      {items.map(([I, v, l], i) => (
        <div key={l} className="card flex items-center gap-[12px] px-[14px] py-[11px] sm:py-[14px]" data-reveal style={{ transitionDelay: `${i * 50}ms` }}>
          <span className="grid size-[42px] shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600">
            <I className="size-[20px]" strokeWidth={1.8} />
          </span>
          <span className="min-w-0">
            <span className="font-display block text-[17px] leading-tight font-extrabold text-ink">{v}</span>
            <span className="block truncate text-[12.5px] text-muted">{l}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

/** Numbered "how it works" steps. */
export function Steps({ steps }: { steps: readonly (readonly [LucideIcon, string, string])[] }) {
  return (
    <ol className={`grid grid-cols-1 gap-[12px] ${steps.length === 4 ? "sm:grid-cols-2 xl:grid-cols-4" : "md:grid-cols-3"}`}>
      {steps.map(([I, t, d], i) => (
        <li key={t} className="card relative flex gap-[14px] p-[18px]" data-reveal style={{ transitionDelay: `${i * 70}ms` }}>
          <span className="relative grid size-[46px] shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600">
            <I className="size-[21px]" strokeWidth={1.8} />
            <span className="absolute -top-[4px] -right-[4px] grid size-[20px] place-items-center rounded-full bg-brand-600 text-[11px] font-bold text-white ring-2 ring-white">{i + 1}</span>
          </span>
          <span>
            <span className="block text-[15px] font-bold text-ink">{t}</span>
            <span className="mt-[3px] block text-[13.5px] leading-relaxed text-muted">{d}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
