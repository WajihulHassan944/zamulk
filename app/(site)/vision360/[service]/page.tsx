import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CheckCircle2 } from "lucide-react";
import { HelpBand, Icon, PageHero, SectionHead, Wrap } from "@/components/site/kit";
import { Pano360 } from "@/components/site/Pano360";
import { MotionRoot } from "@/components/Motion";
import { WhatsAppIcon } from "@/components/icons";
import { VISION360, getV360 } from "@/lib/market";
import { CONTACT } from "@/lib/site";

type P = { params: Promise<{ service: string }> };

const ROOMS = [
  { name: "Terrace", img: "/img/gallery-terrace.jpg" },
  { name: "Living & dining", img: "/img/gallery-dining.jpg" },
  { name: "Kitchen", img: "/img/gallery-kitchen.jpg" },
  { name: "Master bedroom", img: "/img/gallery-bedroom.jpg" },
];

export function generateStaticParams() {
  return VISION360.map((v) => ({ service: v.slug }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { service } = await params;
  const v = getV360(service);
  if (!v) return {};
  return { title: `${v.title} · Vision360`, description: `${v.tagline} ${v.points.join(". ")}.`, alternates: { canonical: `/vision360/${v.slug}` } };
}

export default function Page({ params }: P) {
  return (
    <Suspense fallback={<div className="h-[60vh] animate-pulse bg-page" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: P) {
  const { service } = await params;
  const v = getV360(service);
  if (!v) notFound();
  const immersive = ["360-virtual-tour", "360-tour", "360-videos", "vactual-tour"].includes(v.slug);
  const others = VISION360.filter((x) => x.slug !== v.slug);
  return (
    <main className="pb-[30px]">
      <PageHero compact crumbs={[["Vision360", "/vision360"], [v.title]]} eyebrow="Vision360" title={v.title} sub={v.tagline}>
        <a href={`${CONTACT.whatsapp}?text=${encodeURIComponent(`Hi Zamulk, I’d like a quote for ${v.title}.`)}`} target="_blank" rel="noreferrer" className="flex h-[44px] w-fit items-center gap-[8px] rounded-[12px] bg-[#25d366] px-[16px] text-[14px] font-semibold text-white transition hover:brightness-105">
          <WhatsAppIcon className="size-[17px]" /> Get a quote
        </a>
      </PageHero>
      <Wrap className="mt-[30px]">
        <div className="grid grid-cols-1 gap-[18px] lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          {immersive ? (
            <Pano360 rooms={ROOMS} />
          ) : (
            <div className="relative aspect-[16/10] overflow-hidden rounded-[22px]">
              <Image src={v.img} alt={v.title} fill priority sizes="(min-width:1024px) 60vw, 100vw" className="hero-settle object-cover" />
            </div>
          )}
          <div className="card self-start p-[20px]">
            <span className="grid size-[48px] place-items-center rounded-[14px] bg-brand-50 text-brand-600">
              <Icon name={v.icon} className="size-[24px]" />
            </span>
            <div className="mt-[12px] text-[18px] font-bold text-ink">What you get</div>
            <ul className="mt-[10px] space-y-[10px]">
              {v.points.map((p) => (
                <li key={p} className="flex items-start gap-[10px] text-[14.5px] text-[#2f3c50]">
                  <CheckCircle2 className="mt-[2px] size-[17px] shrink-0 text-verified" /> {p}
                </li>
              ))}
            </ul>
            <p className="mt-[14px] text-[13px] leading-relaxed text-muted">Delivered with a shareable link, embeds for your Zamulk listing and files for social media.</p>
          </div>
        </div>
      </Wrap>
      <Wrap className="mt-[50px]">
        <SectionHead eyebrow="Also from Vision360" title="Other services" />
        <div className="swipe-row mt-[14px] flex gap-[10px] overflow-x-auto pb-[4px]">
          {others.map((o) => (
            <Link key={o.slug} href={`/vision360/${o.slug}`} className="flex h-[44px] shrink-0 items-center gap-[8px] rounded-[12px] border border-line bg-white px-[14px] text-[13.5px] font-semibold text-ink transition hover:border-brand-300 hover:text-brand-600">
              <Icon name={o.icon} className="size-[16px] text-brand-600" /> {o.title}
            </Link>
          ))}
        </div>
      </Wrap>
      <HelpBand />
      <MotionRoot />
    </main>
  );
}
