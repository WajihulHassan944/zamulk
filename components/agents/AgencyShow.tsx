"use client";

import Image from "next/image";
import { CalendarDays, Check, Clock3, Languages } from "lucide-react";
import { PhotoSet } from "../ui/Photos";
import { pageOf, useChanges, type Values } from "@/lib/changes";

const text = (v: Values[string]) => (typeof v === "string" ? v : "");
const list = (v: Values[string]) => (Array.isArray(v) ? v : []);
/** An uploaded photo is still in the browser, so it is shown as it is. */
export const Pic = ({ src, alt, sizes, className = "" }: { src: string; alt: string; sizes: string; className?: string }) => <Image src={src} alt={alt} fill sizes={sizes} unoptimized={src.startsWith("data:")} className={`object-cover ${className}`} />;

/** What the agency says about itself. The same block is the preview in its dashboard. */
export function AgencyWords({ v, name }: { v: Values; name: string }) {
  const facts = [[Clock3, text(v.hours)], [CalendarDays, text(v.since) && `Working since ${text(v.since)}`], [Languages, list(v.langs).join(", ")]] as const;
  return (
    <div>
      {text(v.about) && <p className="max-w-[720px] text-[15px] leading-[1.7] whitespace-pre-line text-ink">{text(v.about)}</p>}
      {list(v.services).length > 0 && (
        <ul className="mt-[14px] flex flex-wrap gap-x-[20px] gap-y-[8px] text-[14px] text-ink">
          {list(v.services).map((s) => (
            <li key={s} className="flex items-center gap-[7px]">
              <Check aria-hidden className="size-[15px] text-brand-600" strokeWidth={2.4} /> {s}
            </li>
          ))}
        </ul>
      )}
      {facts.some(([, t]) => t) && (
        <ul className="mt-[14px] flex flex-wrap gap-x-[24px] gap-y-[8px] text-[14px] text-muted">
          {facts.map(([I, t]) => t && (
            <li key={t} className="flex items-center gap-[8px]">
              <I aria-hidden className="size-[16px]" strokeWidth={1.8} /> {t}
            </li>
          ))}
        </ul>
      )}
      {list(v.gallery).length > 0 && <PhotoSet photos={list(v.gallery)} title={`${name} office`} className="mt-[20px] max-w-[720px]" />}
    </div>
  );
}

/** The agency's cover photo: its own once approved, the office until then. */
export function AgencyCover({ slug, office, name }: { slug: string; office: string; name: string }) {
  const cover = text(pageOf(useChanges(), slug).cover);
  return cover ? <Pic src={cover} alt={name} sizes="(min-width: 1024px) 700px, 100vw" /> : <Image src={office} alt={`The ${name} office`} fill priority sizes="(min-width: 1024px) 700px, 100vw" className="object-cover" />;
}

export function AgencyAbout({ slug, name }: { slug: string; name: string }) {
  const v = pageOf(useChanges(), slug);
  if (!text(v.about) && !list(v.services).length && !list(v.gallery).length) return null;
  return (
    <section className="mt-[30px] border-t border-line pt-[26px]">
      <h2 className="font-display mb-[12px] text-[21px] font-bold text-ink lg:text-[25px]">About {name}</h2>
      <AgencyWords v={v} name={name} />
    </section>
  );
}
