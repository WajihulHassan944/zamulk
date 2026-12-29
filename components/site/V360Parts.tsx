import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarCheck, Camera, CheckCircle2, Rocket, Share2 } from "lucide-react";
import { Icon } from "./kit";
import { delay } from "../motion-utils";
import { CONTACT } from "@/lib/site";
import type { V360 } from "@/lib/market";

export const V360_GROUPS: { title: string; slugs: string[] }[] = [
  { title: "Virtual tours", slugs: ["360-virtual-tour", "360-tour", "360-videos", "vactual-tour"] },
  { title: "3D, video & marketing", slugs: ["2d-3d-videos", "3d-modeling", "digital-marketing"] },
  { title: "Mapping, GIS & connectivity", slugs: ["street-view", "map-making", "gis", "telecom"] },
];

export const V360_STEPS = [
  [CalendarCheck, "Book a shoot", "Pick a time on WhatsApp. Most homes need a single visit."],
  [Camera, "We capture on site", "Our crew shoots 360°, drone and ground views with pro kit."],
  [Rocket, "Live in 48 hours", "Your tour, video or map is edited, checked and published."],
  [Share2, "Share everywhere", "One link for WhatsApp, embeds for your listing and social files."],
] as const;

export const quote = (what: string) => `${CONTACT.whatsapp}?text=${encodeURIComponent(`Hi Zamulk, I’d like a quote for ${what}.`)}`;

export function V360Card({ v, i = 0 }: { v: V360; i?: number }) {
  return (
    <Link href={`/vision360/${v.slug}`} className="card hover-lift group flex flex-col overflow-hidden" data-reveal style={delay((i % 4) * 50)}>
      <span className="relative block aspect-[16/9] overflow-hidden">
        <Image src={v.img} alt="" fill sizes="(min-width:1280px) 330px, (min-width:640px) 45vw, 92vw" className="object-cover transition duration-700 group-hover:scale-[1.04]" />
        <span className="absolute bottom-[10px] left-[10px] grid size-[38px] place-items-center rounded-[11px] bg-white/92 text-brand-600 backdrop-blur">
          <Icon name={v.icon} className="size-[19px]" />
        </span>
      </span>
      <span className="flex flex-1 flex-col p-[15px]">
        <span className="flex items-center justify-between gap-[8px] text-[15px] font-bold text-ink group-hover:text-brand-700">
          {v.title} <ArrowRight className="size-[15px] shrink-0 transition group-hover:translate-x-[3px]" />
        </span>
        <span className="mt-[2px] text-[13px] text-muted">{v.tagline}</span>
        <span className="mt-[10px] flex flex-col gap-[4px]">
          {v.points.slice(0, 2).map((p) => (
            <span key={p} className="flex items-center gap-[7px] text-[12.5px] text-[#3d4b60]">
              <CheckCircle2 className="size-[13px] shrink-0 text-verified" /> {p}
            </span>
          ))}
        </span>
      </span>
    </Link>
  );
}
