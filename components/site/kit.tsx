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
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  sub: string;
  crumbs?: Crumb[];
  aside?: ReactNode;
  children?: ReactNode;
  compact?: boolean;
}) {
  return (
    <section className="relative overflow-hidden bg-[linear-gradient(180deg,#eaf3fe_0%,#f5f8fc_100%)]">
      <Image src="/img/uor-skyline.png" alt="" width={1600} height={268} priority className="pointer-events-none absolute right-0 bottom-0 w-full opacity-40 lg:w-[72%]" />
      <div className={`relative mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-[28px] px-[18px] pt-[22px] sm:px-[32px] lg:px-[44px] ${aside ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]" : ""} ${compact ? "pb-[36px] lg:pb-[44px]" : "pb-[44px] lg:pt-[30px] lg:pb-[60px]"}`}>
        <div className="min-w-0">
          {crumbs && <Crumbs items={crumbs} />}
          <div className="hero-rise mt-[16px] flex items-center gap-[10px] text-[12px] font-bold tracking-[0.16em] text-brand-600 uppercase">
            <span className="h-[2px] w-[26px] rounded bg-brand-600" /> {eyebrow}
          </div>
          <h1 className="font-display mt-[12px] text-[29px] leading-[1.08] font-extrabold text-ink sm:text-[38px] xl:text-[46px] xl:leading-[1.06]">
            <span className="mask-line">
              <span>{title}</span>
            </span>
            {accent && (
              <span className="mask-line">
                <span className="text-brand-600" style={{ animationDelay: "0.1s" }}>
                  {accent}
                </span>
              </span>
            )}
          </h1>
          <p className="hero-rise mt-[12px] max-w-[560px] text-[14px] leading-relaxed text-[#3d4b60] lg:text-[15px]" style={{ animationDelay: "0.25s" }}>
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

export function SectionHead({ eyebrow, title, sub, action, id }: { eyebrow?: string; title: string; sub?: string; action?: ReactNode; id?: string }) {
  return (
    <div id={id} className="flex scroll-mt-[100px] flex-wrap items-end justify-between gap-[12px]" data-reveal>
      <div className="min-w-0">
        {eyebrow && <div className="text-[11.5px] font-bold tracking-[0.16em] text-brand-600 uppercase">{eyebrow}</div>}
        <h2 className="font-display mt-[6px] text-[23px] leading-tight font-extrabold text-ink lg:text-[30px]">{title}</h2>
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
      <div className="relative overflow-hidden rounded-[22px] bg-[linear-gradient(120deg,#0f2a5a,#1765c9)] px-[22px] py-[26px] text-white sm:px-[34px] lg:flex lg:items-center lg:gap-[30px] lg:py-[30px]" data-reveal>
        <Image src="/brand/zamulk-logo-white.png" alt="" width={151} height={138} className="pointer-events-none absolute -right-[20px] -bottom-[30px] h-[170px] w-auto opacity-[0.08]" />
        <div className="min-w-0 flex-1">
          <div className="font-display text-[21px] font-extrabold lg:text-[25px]">{title}</div>
          <p className="mt-[6px] text-[14px] text-white/80">{sub}</p>
        </div>
        <div className="mt-[16px] flex flex-wrap gap-[10px] lg:mt-0">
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
