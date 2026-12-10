import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CheckCircle2, Clock3, MonitorSmartphone, Share2 } from "lucide-react";
import { HelpBand, Icon, PageHero, SectionHead, Steps, Wrap } from "@/components/site/kit";
import { V360Card, V360_GROUPS, V360_STEPS, quote } from "@/components/site/V360Parts";
import { Pano360 } from "@/components/site/Pano360";
import { MotionRoot } from "@/components/Motion";
import { WhatsAppIcon } from "@/components/icons";
import { VISION360, getV360 } from "@/lib/market";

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
  // related: same group first, then the rest
  const group = V360_GROUPS.find((g) => g.slugs.includes(v.slug))?.slugs ?? [];
  const others = [...VISION360.filter((x) => x.slug !== v.slug && group.includes(x.slug)), ...VISION360.filter((x) => x.slug !== v.slug && !group.includes(x.slug))].slice(0, 4);
  return (
    <main className="pb-[30px]">
      <PageHero compact photo={v.img} crumbs={[["Vision360", "/vision360"], [v.title]]} eyebrow="Vision360" title={v.title} sub={v.tagline}>
        <a href={quote(v.title)} target="_blank" rel="noreferrer" className="flex h-[42px] w-fit items-center gap-[8px] rounded-full bg-[#25d366] px-[16px] text-[13.5px] font-semibold text-white transition hover:brightness-105">
          <WhatsAppIcon className="size-[16px]" /> Get a quote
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
          <div className="card flex flex-col self-start p-[20px]">
            <span className="grid size-[48px] place-items-center rounded-[14px] bg-[linear-gradient(135deg,#e8f2ff,#cfe4ff)] text-brand-600">
              <Icon name={v.icon} className="size-[24px]" />
            </span>
            <div className="font-display mt-[12px] text-[19px] font-extrabold text-ink">What you get</div>
            <ul className="mt-[10px] space-y-[10px]">
              {v.points.map((p) => (
                <li key={p} className="flex items-start gap-[10px] text-[14px] text-[#2f3c50]">
                  <CheckCircle2 className="mt-[2px] size-[17px] shrink-0 text-verified" /> {p}
                </li>
              ))}
            </ul>
            <div className="mt-[16px] grid grid-cols-1 gap-[8px] border-t border-line pt-[14px] text-[13px]">
              {[
                [Clock3, "Delivery", "Usually within 48 hours"],
                [MonitorSmartphone, "Works on", "Phones, desktops and VR headsets"],
                [Share2, "You receive", "A share link, listing embed and social files"],
              ].map(([I, l, d]) => {
                const Ico = I as typeof Clock3;
                return (
                  <div key={l as string} className="flex items-center gap-[10px]">
                    <Ico className="size-[16px] shrink-0 text-brand-600" />
                    <span className="w-[86px] shrink-0 font-semibold text-ink">{l as string}</span>
                    <span className="text-muted">{d as string}</span>
                  </div>
                );
              })}
            </div>
            <a href={quote(v.title)} target="_blank" rel="noreferrer" className="mt-[18px] flex h-[46px] items-center justify-center gap-[8px] rounded-[12px] bg-[#25d366] text-[14px] font-semibold text-white transition hover:brightness-105">
              <WhatsAppIcon className="size-[16px]" /> Get a quote on WhatsApp
            </a>
          </div>
        </div>
      </Wrap>
      <Wrap className="mt-[40px]">
        <SectionHead title="How it works" />
        <div className="mt-[14px]">
          <Steps steps={V360_STEPS} />
        </div>
      </Wrap>
      <Wrap className="mt-[40px]">
        <SectionHead title="More from Vision360" />
        <div className="mt-[14px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-4">
          {others.map((o, i) => (
            <V360Card key={o.slug} v={o} i={i} />
          ))}
        </div>
      </Wrap>
      <HelpBand />
      <MotionRoot />
    </main>
  );
}
