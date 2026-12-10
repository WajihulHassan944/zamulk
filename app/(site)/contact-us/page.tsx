import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Briefcase, Clock3, Globe2, Home, Mail, MapPin, Megaphone, Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { ContactForm } from "@/components/site/ContactForm";
import { PageHero, SectionHead, Wrap } from "@/components/site/kit";
import { FAQS } from "@/lib/content";
import { MotionRoot } from "@/components/Motion";
import { delay } from "@/components/motion-utils";
import { CONTACT } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Zamulk",
  description: "Call, WhatsApp or visit Zamulk in Rawalpindi. Help with buying, selling, renting, Broker Desk, advertising and Vision360.",
  alternates: { canonical: "/contact-us" },
};

export default function ContactPage() {
  const channels = [
    { icon: WhatsAppIcon, label: "WhatsApp", value: "Chat with us", href: CONTACT.whatsapp, tone: "text-[#1faa59] bg-[#e9f9ef]" },
    { icon: Phone, label: "Call", value: CONTACT.phones[0], href: `tel:${CONTACT.phones[0].replace(/\s/g, "")}`, tone: "text-brand-600 bg-brand-50" },
    { icon: Mail, label: "Email", value: CONTACT.email, href: `mailto:${CONTACT.email}`, tone: "text-[#7c3aed] bg-[#f3edff]" },
  ];
  const teams = [
    [Home, "Buying, selling & renting", "Help with a listing, a viewing or an offer.", "Hi Zamulk, I need help with a property."],
    [Briefcase, "Agencies & Broker Desk", "Accounts, plans, listings and the CRM.", "Hi Zamulk, I have a question about Broker Desk."],
    [Megaphone, "Advertising & partnerships", "Campaigns, featured slots and media plans.", "Hi Zamulk, I’d like to discuss advertising."],
    [Globe2, "Overseas desk", "Inspections, tours and deals from abroad.", "Hi Zamulk, I’m overseas and need help with a property."],
  ] as const;
  const quick = [FAQS[1], FAQS[5], FAQS[9]].filter(Boolean);
  return (
    <main className="pb-[60px]">
      <PageHero compact crumbs={[["Contact us"]]} eyebrow="Get in touch" title="We’re here to help," accent="in person or online" sub="Questions about a property, your agency account or advertising? Message us and a real person will reply, usually within the hour." />

      <Wrap className="-mt-[14px] lg:-mt-[24px]">
        <div className="grid grid-cols-1 gap-[16px] lg:grid-cols-[minmax(0,1fr)_400px]">
          <section className="card relative p-[20px] sm:p-[28px]" data-reveal>
            <h2 className="font-display flex items-center gap-[12px] text-[19px] font-extrabold text-ink">
              <span className="h-[3px] w-[22px] rounded-full bg-brand-500" /> Send us a message
            </h2>
            <p className="mt-[4px] mb-[18px] text-[13.5px] text-muted">We’ll get back to you on your preferred channel.</p>
            <ContactForm />
          </section>

          <aside className="space-y-[14px]">
            {channels.map((c, i) => (
              <a key={c.label} href={c.href} target={c.label === "WhatsApp" ? "_blank" : undefined} rel="noreferrer" className="card hover-lift flex items-center gap-[14px] p-[16px]" data-reveal style={delay(i * 60)}>
                <span className={`grid size-[46px] shrink-0 place-items-center rounded-[13px] ${c.tone}`}>
                  <c.icon className="size-[21px]" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[12.5px] font-semibold text-muted">{c.label}</span>
                  <span className="block truncate text-[15px] font-bold text-ink">{c.value}</span>
                </span>
              </a>
            ))}
            <div className="card overflow-hidden" data-reveal style={delay(200)}>
              <div className="relative h-[150px]">
                <Image src="/img/office-3.jpg" alt="Zamulk head office" fill sizes="400px" className="object-cover" />
              </div>
              <div className="space-y-[10px] p-[16px] text-[14px] text-ink">
                <div className="flex gap-[10px]">
                  <MapPin className="mt-[2px] size-[17px] shrink-0 text-brand-600" />
                  <span>{CONTACT.address.join(", ")}</span>
                </div>
                <div className="flex gap-[10px]">
                  <Phone className="mt-[2px] size-[17px] shrink-0 text-brand-600" />
                  <span>{CONTACT.phones.join(" · ")}</span>
                </div>
                <div className="flex gap-[10px]">
                  <Clock3 className="mt-[2px] size-[17px] shrink-0 text-brand-600" />
                  <span>{CONTACT.hours} · WhatsApp 7 days</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </Wrap>

      <Wrap className="mt-[44px]">
        <SectionHead title="Talk to the right team" />
        <div className="mt-[14px] grid grid-cols-1 gap-[12px] sm:grid-cols-2 xl:grid-cols-4">
          {teams.map(([I, t, d, msg], i) => (
            <a key={t} href={`${CONTACT.whatsapp}?text=${encodeURIComponent(msg)}`} target="_blank" rel="noreferrer" className="card hover-lift group flex flex-col p-[16px]" data-reveal style={delay(i * 50)}>
              <span className="grid size-[44px] place-items-center rounded-full bg-brand-50 text-brand-600">
                <I className="size-[20px]" strokeWidth={1.8} />
              </span>
              <span className="mt-[12px] text-[15px] font-bold text-ink group-hover:text-brand-700">{t}</span>
              <span className="mt-[2px] text-[13px] text-muted">{d}</span>
              <span className="mt-auto flex items-center gap-[6px] pt-[12px] text-[13px] font-semibold text-[#1faa59]">
                <WhatsAppIcon className="size-[14px]" /> Message this team
              </span>
            </a>
          ))}
        </div>
      </Wrap>

      <Wrap className="mt-[44px]">
        <SectionHead
          title="Quick answers"
          action={
            <Link href="/faq" className="flex items-center gap-[6px] text-[14px] font-semibold text-brand-600 hover:underline">
              All questions <ArrowRight className="size-[15px]" />
            </Link>
          }
        />
        <div className="mt-[14px] grid grid-cols-1 gap-[12px] md:grid-cols-3">
          {quick.map((f, i) => (
            <div key={f.q} className="card p-[16px]" data-reveal style={delay(i * 60)}>
              <div className="text-[15px] font-bold text-ink">{f.q}</div>
              <p className="mt-[6px] text-[13.5px] leading-relaxed text-muted">{f.a}</p>
            </div>
          ))}
        </div>
      </Wrap>
      <MotionRoot />
    </main>
  );
}
