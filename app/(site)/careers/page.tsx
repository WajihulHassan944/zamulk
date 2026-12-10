import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, BriefcaseBusiness, GraduationCap, HeartPulse, MapPin, Rocket, Users } from "lucide-react";
import { HelpBand, PageHero, SectionHead, Wrap } from "@/components/site/kit";
import { MotionRoot } from "@/components/Motion";
import { delay } from "@/components/motion-utils";
import { JOBS } from "@/lib/content";
import { CONTACT } from "@/lib/site";

export const metadata: Metadata = {
  title: "Careers at Zamulk",
  description: "Join the team making property in Pakistan honest and simple. Open roles in sales, engineering, Vision360, maps and agency success.",
  alternates: { canonical: "/careers" },
};

const PERKS = [
  { icon: Rocket, title: "Real ownership", text: "Small teams, big problems. Your work ships to millions of searches." },
  { icon: GraduationCap, title: "Learning budget", text: "Courses, certifications and conferences, paid for." },
  { icon: HeartPulse, title: "Health cover", text: "Medical insurance for you and your family." },
  { icon: Users, title: "Good people", text: "Kind, direct colleagues who care about doing it right." },
];

export default function CareersPage() {
  return (
    <main className="pb-[30px]">
      <PageHero
        crumbs={[["Careers"]]}
        eyebrow="Careers"
        title="Build the future of"
        accent="property in Pakistan."
        sub="We’re a team of engineers, field inspectors, storytellers and property people fixing an industry that has run on guesswork for too long."
        aside={
          <div className="grid grid-cols-2 gap-[10px]">
            {["/img/office-1.jpg", "/img/office-2.jpg", "/img/office-3.jpg", "/img/inspector.jpg"].map((src, i) => (
              <div key={src} className={`relative overflow-hidden rounded-[18px] ${i % 2 ? "mt-[24px] h-[170px]" : "h-[170px]"} sm:h-[200px]`}>
                <Image src={src} alt="" fill sizes="(min-width:1024px) 280px, 50vw" className="object-cover" />
              </div>
            ))}
          </div>
        }
      />

      <Wrap className="mt-[50px]">
        <div className="grid grid-cols-2 gap-[12px] lg:grid-cols-4">
          {PERKS.map((p, i) => (
            <div key={p.title} className="card p-[18px]" data-reveal style={delay(i * 60)}>
              <p.icon className="size-[24px] text-brand-600" strokeWidth={1.8} />
              <div className="mt-[10px] text-[15.5px] font-bold text-ink">{p.title}</div>
              <p className="mt-[4px] text-[13.5px] leading-relaxed text-muted">{p.text}</p>
            </div>
          ))}
        </div>
      </Wrap>

      <Wrap className="mt-[56px]">
        <SectionHead eyebrow="Open roles" title={`${JOBS.length} positions open`} sub="Don’t see your role? Send us your CV anyway; we hire great people when we meet them." />
        <div className="mt-[20px] divide-y divide-line overflow-hidden rounded-[18px] border border-line bg-white">
          {JOBS.map((j, i) => (
            <a
              key={j.title}
              href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(`Application: ${j.title}`)}`}
              className="group grid grid-cols-1 gap-[6px] px-[18px] py-[16px] transition hover:bg-[#f8fbff] sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
              data-reveal
              style={delay(i * 50)}
            >
              <span className="min-w-0">
                <span className="block text-[16px] font-bold text-ink group-hover:text-brand-600">{j.title}</span>
                <span className="mt-[2px] block text-[13.5px] text-muted">{j.blurb}</span>
              </span>
              <span className="flex flex-wrap items-center gap-[8px] text-[12.5px] font-semibold text-ink">
                <span className="flex items-center gap-[5px] rounded-full bg-page px-[10px] py-[5px]">
                  <BriefcaseBusiness className="size-[13px] text-brand-600" /> {j.team}
                </span>
                <span className="flex items-center gap-[5px] rounded-full bg-page px-[10px] py-[5px]">
                  <MapPin className="size-[13px] text-brand-600" /> {j.city}
                </span>
                <span className="rounded-full bg-brand-50 px-[10px] py-[5px] text-brand-700">{j.type}</span>
                <ArrowUpRight className="size-[18px] text-brand-600 transition group-hover:translate-x-[2px] group-hover:-translate-y-[2px]" />
              </span>
            </a>
          ))}
        </div>
      </Wrap>

      <HelpBand title="Questions about a role?" sub={`Email ${CONTACT.email} with your CV and the role you’re interested in.`} />
      <MotionRoot />
    </main>
  );
}
