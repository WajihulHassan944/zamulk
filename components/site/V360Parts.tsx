import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarCheck, Camera, CheckCircle2, Rocket, Share2 } from "lucide-react";
import { Icon } from "./kit";
import { WhatsAppIcon } from "../icons";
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

export const V360_PACKAGES = [
  { name: "Home tour", for: "Owners and agents", items: ["360° tour of every room", "Floor-by-floor hotspots", "Shareable link and listing embed"], featured: false },
  { name: "Premium listing", for: "Homes worth showing off", items: ["Everything in Home tour", "Drone views of the street and society", "60-second walkthrough video", "Live virtual viewing slot"], featured: true },
  { name: "Project & society", for: "Developers and societies", items: ["Society-wide 360° and street view", "Interactive society map", "3D renders for off-plan sales"], featured: false },
];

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

export function V360Packages() {
  return (
    <div className="grid grid-cols-1 gap-[14px] md:grid-cols-3">
      {V360_PACKAGES.map((p, i) => (
        <div
          key={p.name}
          className={`relative flex flex-col rounded-[20px] p-[20px] ${p.featured ? "bg-[linear-gradient(160deg,#0b1f44,#123a7a_55%,#1765c9)] text-white shadow-[0_24px_50px_-30px_rgb(11_31_68/0.8)]" : "card"}`}
          data-reveal
          style={delay(i * 70)}
        >
          {p.featured && <span className="absolute top-[16px] right-[16px] rounded-full bg-white/15 px-[10px] py-[3px] text-[11.5px] font-bold">Most booked</span>}
          <span className={`text-[12.5px] font-semibold ${p.featured ? "text-white/70" : "text-muted"}`}>{p.for}</span>
          <span className="font-display mt-[2px] text-[19px] font-extrabold">{p.name}</span>
          <ul className="mt-[14px] space-y-[9px]">
            {p.items.map((x) => (
              <li key={x} className={`flex items-start gap-[9px] text-[13.5px] ${p.featured ? "text-white/90" : "text-[#2f3c50]"}`}>
                <CheckCircle2 className={`mt-[2px] size-[15px] shrink-0 ${p.featured ? "text-[#7ee2a8]" : "text-verified"}`} /> {x}
              </li>
            ))}
          </ul>
          <a
            href={quote(`the ${p.name} package`)}
            target="_blank"
            rel="noreferrer"
            className={`mt-auto flex h-[44px] items-center justify-center gap-[7px] rounded-[12px] text-[14px] font-semibold transition ${p.featured ? "bg-white text-brand-700 hover:bg-brand-50" : "border border-line text-ink hover:border-[#25d366] hover:bg-[#25d366] hover:text-white"}`}
            style={{ marginTop: 20 }}
          >
            <WhatsAppIcon className="size-[15px]" /> Get a quote
          </a>
        </div>
      ))}
    </div>
  );
}
