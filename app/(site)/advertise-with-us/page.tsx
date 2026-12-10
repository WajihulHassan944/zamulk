import type { Metadata } from "next";
import { BarChart3, Eye, Megaphone, MousePointerClick, Target, Users } from "lucide-react";
import { AdPlanner, SmsPlanner } from "@/components/site/AdPlanner";
import { ContactForm } from "@/components/site/ContactForm";
import { PageHero, SectionHead, Wrap } from "@/components/site/kit";
import { MotionRoot } from "@/components/Motion";
import { delay } from "@/components/motion-utils";

export const metadata: Metadata = {
  title: "Advertise with Zamulk",
  description: "Reach serious property buyers, owners, agents and overseas Pakistanis. Banners, sponsored listings, business cards and opt-in SMS campaigns.",
  alternates: { canonical: "/advertise-with-us" },
};

const STATS = [
  { icon: Eye, n: "4.6M", l: "monthly page views" },
  { icon: Users, n: "780K", l: "monthly visitors" },
  { icon: Megaphone, n: "12K+", l: "properties added every month" },
  { icon: Target, n: "850+", l: "verified agencies" },
];

const WHY = [
  { icon: Target, title: "High-intent audience", text: "People on Zamulk are actively buying, selling, building or furnishing. Your ad meets them at the right moment." },
  { icon: MousePointerClick, title: "Placements that perform", text: "Native business cards and sponsored listings sit alongside the content people came for." },
  { icon: BarChart3, title: "Transparent reporting", text: "Impressions, clicks and leads in a monthly report, plus WhatsApp leads routed straight to you." },
];

export default function AdvertisePage() {
  return (
    <main className="pb-[60px]">
      <PageHero
        crumbs={[["Advertise with us"]]}
        eyebrow="Advertising"
        title="Put your brand in front of"
        accent="Pakistan’s property buyers."
        sub="Developers, banks, builders and home brands use Zamulk to reach people at the exact moment they’re making property decisions."
        aside={
          <div className="grid grid-cols-2 gap-[10px]">
            {STATS.map((s, i) => (
              <div key={s.l} className="card p-[16px]" style={delay(i * 60)}>
                <s.icon className="size-[22px] text-brand-600" strokeWidth={1.8} />
                <div className="font-display mt-[8px] text-[21px] font-extrabold text-ink">{s.n}</div>
                <div className="text-[12.5px] text-muted">{s.l}</div>
              </div>
            ))}
          </div>
        }
      />

      <Wrap className="mt-[50px]">
        <div className="grid grid-cols-1 gap-[12px] md:grid-cols-3">
          {WHY.map((w, i) => (
            <div key={w.title} className="card p-[20px]" data-reveal style={delay(i * 70)}>
              <w.icon className="size-[24px] text-brand-600" strokeWidth={1.8} />
              <div className="mt-[10px] text-[16px] font-bold text-ink">{w.title}</div>
              <p className="mt-[4px] text-[13.5px] leading-relaxed text-muted">{w.text}</p>
            </div>
          ))}
        </div>
      </Wrap>

      <Wrap className="mt-[56px]">
        <SectionHead eyebrow="Plan your campaign" title="Pick a page and a placement" sub="Prices and reach update as you choose. Packages across several pages get a bundle discount." />
        <div className="mt-[20px]" data-reveal>
          <AdPlanner />
        </div>
      </Wrap>

      <Wrap className="mt-[56px]">
        <SectionHead id="sms" eyebrow="SMS advertising" title="Opt-in SMS campaigns" sub="Send your launch, open house or offer to people who asked to hear about property in their city." />
        <div className="mt-[20px]" data-reveal>
          <SmsPlanner />
        </div>
      </Wrap>

      <Wrap className="mt-[56px]">
        <div id="enquire" className="card grid scroll-mt-[100px] grid-cols-1 gap-[20px] p-[20px] sm:p-[28px] lg:grid-cols-[320px_minmax(0,1fr)]" data-reveal>
          <div>
            <div className="text-[11.5px] font-bold tracking-[0.16em] text-brand-600 uppercase">Talk to sales</div>
            <h2 className="font-display mt-[6px] text-[21px] leading-tight font-extrabold lg:text-[25px] text-ink">Get a media plan</h2>
            <p className="mt-[8px] text-[14px] leading-relaxed text-muted">Tell us about your audience and goals. We’ll send a plan with placements, dates and expected results within one working day.</p>
          </div>
          <ContactForm topics={["Banner ads", "Sponsored listings", "Business card", "SMS campaign", "Project launch"]} cta="Request media plan" />
        </div>
      </Wrap>
      <MotionRoot />
    </main>
  );
}
