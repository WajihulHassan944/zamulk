import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, MapPin, Star, Tag } from "lucide-react";
import { Icon } from "./kit";
import { WhatsAppIcon } from "../icons";
import { delay } from "../motion-utils";
import { CONTACT } from "@/lib/site";
import type { Business, Category, Product, Provider } from "@/lib/market";

const wa = (text: string) => `${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;

export function CategoryRail({ cats, base, active, allLabel = "All" }: { cats: Category[]; base: string; active?: string; allLabel?: string }) {
  return (
    <div className="swipe-row flex gap-[8px] overflow-x-auto pb-[4px]">
      <Link href={base} aria-current={!active ? "page" : undefined} className={`flex h-[40px] shrink-0 items-center rounded-full border px-[15px] text-[13.5px] font-semibold transition ${!active ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-white text-ink hover:border-brand-300"}`}>
        {allLabel}
      </Link>
      {cats.map((c) => (
        <Link key={c.slug} href={`${base}/${c.slug}`} aria-current={active === c.slug ? "page" : undefined} className={`flex h-[40px] shrink-0 items-center gap-[7px] rounded-full border px-[14px] text-[13.5px] font-semibold transition ${active === c.slug ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-white text-ink hover:border-brand-300"}`}>
          <Icon name={c.icon} className="size-[15px]" /> {c.label}
        </Link>
      ))}
    </div>
  );
}

export function CategoryTiles({ cats, base, counts, noun = "listed" }: { cats: Category[]; base: string; counts?: Record<string, number>; noun?: string }) {
  return (
    <div className="grid grid-cols-1 gap-[12px] sm:grid-cols-2 lg:grid-cols-4">
      {cats.map((c, i) => (
        <Link key={c.slug} href={`${base}/${c.slug}`} className="card hover-lift group flex flex-col p-[16px]" data-reveal style={delay(i * 50)}>
          <span className="flex items-center justify-between">
            <span className="grid size-[46px] place-items-center rounded-[14px] bg-[linear-gradient(135deg,#e8f2ff,#cfe4ff)] text-brand-600 shadow-[inset_0_-6px_14px_rgb(24_117_229/0.1)] transition group-hover:scale-105">
              <Icon name={c.icon} className="size-[22px]" />
            </span>
            <span className="grid size-[30px] place-items-center rounded-full bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white">
              <ArrowRight className="size-[14px]" />
            </span>
          </span>
          <span className="mt-[12px] block text-[15px] font-bold text-ink group-hover:text-brand-700">{c.label}</span>
          <span className="mt-[2px] block text-[13px] leading-snug text-muted">{c.blurb}</span>
          {counts && (
            <span className="mt-auto pt-[10px] text-[12.5px] font-semibold text-brand-700">
              {counts[c.slug] ? `${counts[c.slug]} verified ${noun}` : "Verifying partners now"}
            </span>
          )}
        </Link>
      ))}
    </div>
  );
}

const pkr = (n: number) => `PKR ${n.toLocaleString("en-PK")}`;

export function ProductCard({ p, i = 0 }: { p: Product; i?: number }) {
  return (
    <div className="card group flex flex-col overflow-hidden" data-reveal style={delay(i * 50)}>
      <span className="relative block aspect-[4/3] overflow-hidden">
        <Image src={p.img} alt={p.name} fill sizes="(min-width:1280px) 320px, (min-width:640px) 45vw, 92vw" className="object-cover transition duration-700 group-hover:scale-[1.04]" />
        {p.badge && <span className="absolute top-[10px] left-[10px] rounded-full bg-white/92 px-[9px] py-[4px] text-[11px] font-bold text-brand-700 backdrop-blur">{p.badge}</span>}
      </span>
      <span className="flex flex-1 flex-col p-[14px]">
        <span className="text-[15px] leading-snug font-bold text-ink">{p.name}</span>
        <span className="mt-[3px] flex items-center gap-[6px] text-[12.5px] text-muted">
          <BadgeCheck className="size-[13px] text-verified" /> {p.vendor} · {p.city}
        </span>
        <span className="mt-auto flex items-end justify-between pt-[12px]">
          <span>
            <span className="block text-[17px] font-extrabold text-brand-700">{pkr(p.price)}</span>
            {p.unit && <span className="text-[11.5px] text-muted">{p.unit}</span>}
          </span>
          <span className="flex items-center gap-[3px] text-[12.5px] font-bold text-ink">
            <Star className="size-[13px] fill-[#f59e0b] text-[#f59e0b]" /> {p.rating}
          </span>
        </span>
        <a href={wa(`Hi Zamulk, I’m interested in “${p.name}” from ${p.vendor}.`)} target="_blank" rel="noreferrer" className="mt-[12px] flex h-[40px] items-center justify-center gap-[7px] rounded-[10px] border border-line text-[13.5px] font-semibold text-ink transition hover:border-[#25d366] hover:bg-[#25d366] hover:text-white">
          <WhatsAppIcon className="size-[15px]" /> Enquire
        </a>
      </span>
    </div>
  );
}

export function ProviderCard({ p, i = 0 }: { p: Provider; i?: number }) {
  return (
    <div className="card group flex gap-[14px] p-[14px]" data-reveal style={delay(i * 50)}>
      <span className="relative size-[96px] shrink-0 overflow-hidden rounded-[14px] sm:size-[112px]">
        <Image src={p.img} alt="" fill sizes="112px" className="object-cover transition duration-700 group-hover:scale-[1.05]" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-start justify-between gap-[8px]">
          <span className="min-w-0">
            <span className="flex items-center gap-[6px] text-[15px] leading-snug font-bold text-ink">
              {p.name} <BadgeCheck className="size-[15px] shrink-0 text-verified" aria-label="Verified" />
            </span>
            <span className="mt-[2px] block text-[13px] leading-snug text-muted">{p.tagline}</span>
          </span>
          <span className="flex shrink-0 items-center gap-[3px] rounded-full bg-[#fff8e6] px-[8px] py-[3px] text-[12.5px] font-bold text-ink">
            <Star className="size-[13px] fill-[#f59e0b] text-[#f59e0b]" /> {p.rating}
          </span>
        </span>
        <span className="mt-[8px] flex flex-wrap items-center gap-[8px] text-[12px]">
          <span className="flex items-center gap-[4px] text-ink">
            <MapPin className="size-[12px] text-brand-600" /> {p.city}
          </span>
          <span className="text-muted">{p.reviews.toLocaleString("en-PK")} reviews</span>
          {p.offer && (
            <span className="flex items-center gap-[4px] rounded-full bg-[#fff4e5] px-[8px] py-[2px] font-bold text-[#b45309]">
              <Tag className="size-[11px]" /> {p.offer}
            </span>
          )}
        </span>
        <span className="mt-auto pt-[10px]">
          <a href={wa(`Hi Zamulk, please connect me with ${p.name}.`)} target="_blank" rel="noreferrer" className="flex h-[36px] w-fit items-center gap-[6px] rounded-[10px] border border-line px-[12px] text-[13px] font-semibold text-ink transition hover:border-[#25d366] hover:bg-[#25d366] hover:text-white">
            <WhatsAppIcon className="size-[14px]" /> Get a quote
          </a>
        </span>
      </span>
    </div>
  );
}

export function BusinessCard({ b, i = 0 }: { b: Business; i?: number }) {
  return (
    <div className="card group flex flex-col overflow-hidden" data-reveal style={delay(i * 50)}>
      <span className="relative block aspect-[16/10] overflow-hidden">
        <Image src={b.img} alt={b.name} fill sizes="(min-width:1280px) 420px, (min-width:640px) 45vw, 92vw" className="object-cover transition duration-700 group-hover:scale-[1.04]" />
        <span className="absolute top-[10px] right-[10px] flex items-center gap-[3px] rounded-full bg-white/92 px-[9px] py-[4px] text-[12px] font-bold text-ink backdrop-blur">
          <Star className="size-[12px] fill-[#f59e0b] text-[#f59e0b]" /> {b.rating}
        </span>
      </span>
      <span className="flex flex-1 flex-col p-[14px]">
        <span className="text-[15px] font-bold text-ink">{b.name}</span>
        <span className="mt-[2px] flex items-center gap-[5px] text-[12.5px] text-muted">
          <MapPin className="size-[12px]" /> {b.area}, {b.city}
        </span>
        <span className="mt-[10px] flex flex-wrap gap-[6px]">
          {b.perks.map((x) => (
            <span key={x} className="rounded-full bg-page px-[9px] py-[3px] text-[11.5px] font-semibold text-ink">
              {x}
            </span>
          ))}
        </span>
        <span className="mt-auto flex items-center justify-between pt-[12px]">
          <span className="text-[12.5px] text-muted">
            From <b className="text-[16px] text-brand-700">{pkr(b.from)}</b> / {b.unit}
          </span>
          <a href={wa(`Hi Zamulk, I’d like to book ${b.name} (${b.city}).`)} target="_blank" rel="noreferrer" className="flex h-[36px] items-center gap-[6px] rounded-[10px] bg-[#25d366] px-[12px] text-[13px] font-semibold text-white transition hover:brightness-105">
            <WhatsAppIcon className="size-[14px]" /> Book
          </a>
        </span>
      </span>
    </div>
  );
}
