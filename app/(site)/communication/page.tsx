import type { Metadata } from "next";
import Image from "next/image";
import { Camera, Globe2, MessageCircle, MessagesSquare, Mic, PhoneCall, PhoneOff, Users, Video } from "lucide-react";
import { HelpBand, PageHero, SectionHead, Wrap } from "@/components/site/kit";
import { WhatsAppIcon } from "@/components/icons";
import { MotionRoot } from "@/components/Motion";
import { delay } from "@/components/motion-utils";
import { CONTACT } from "@/lib/site";

export const metadata: Metadata = {
  title: "Talk to agents: live chat, audio and video calls",
  description: "Live chat, chat rooms, audio calls, video viewings and conference calls with verified agents and developers, from anywhere in the world.",
  alternates: { canonical: "/communication" },
};

const MODES = [
  { id: "live-chat", icon: MessageCircle, title: "Live chat", body: "Message a verified agent on any listing and get an answer in minutes, with the listing attached so nothing gets lost." },
  { id: "chat-room", icon: MessagesSquare, title: "Chat rooms", body: "Topic rooms for each city and society, where buyers, owners and agents swap prices, possession updates and advice." },
  { id: "audio-call", icon: PhoneCall, title: "Audio calls", body: "Call an agent through Zamulk without sharing your personal number. Calls are logged so you can find the details later." },
  { id: "video-call", icon: Video, title: "Video viewings", body: "A live video walkthrough with the agent on site. Ask them to open cupboards, check the water pressure or step outside." },
  { id: "video-room", icon: Users, title: "Conference calls", body: "Bring family abroad, your lawyer and the agent into one call. Built for overseas buyers and corporate clients." },
] as const;

export default function Page() {
  const wa = `${CONTACT.whatsapp}?text=${encodeURIComponent("Hi Zamulk, I’d like to book a video viewing.")}`;
  return (
    <main className="pb-[30px]">
      <PageHero compact crumbs={[["Communication"]]} eyebrow="Global village" title="Talk, see and decide," accent="from anywhere." sub="Chat, call or take a live video viewing with verified agents. Built for families spread across cities and countries." />

      <Wrap className="mt-[30px]">
        <div className="grid grid-cols-1 items-center gap-[24px] lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          {/* call mock */}
          <div className="relative overflow-hidden rounded-[24px] bg-[#0b1426] p-[10px] shadow-[0_30px_70px_-30px_rgb(11_31_58/0.7)]" data-reveal>
            <div className="relative aspect-[16/10] overflow-hidden rounded-[18px]">
              <Image src="/img/gallery-dining.jpg" alt="Live video viewing of a dining room" fill sizes="(min-width:1024px) 55vw, 100vw" className="hero-settle object-cover" />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0.35),transparent_30%,transparent_65%,rgb(0_0_0/0.55))]" />
              <span className="absolute top-[12px] left-[12px] flex items-center gap-[6px] rounded-full bg-black/45 px-[10px] py-[4px] text-[12px] font-semibold text-white backdrop-blur">
                <span className="size-[7px] animate-pulse rounded-full bg-[#ef4444]" /> Live viewing · 12:48
              </span>
              <span className="absolute top-[12px] right-[12px] flex items-center gap-[6px] rounded-full bg-black/45 px-[10px] py-[4px] text-[12px] font-semibold text-white backdrop-blur">
                <Globe2 className="size-[13px]" /> Dubai ↔ Rawalpindi
              </span>
              <div className="absolute right-[12px] bottom-[64px] flex flex-col gap-[8px]">
                {["avatar-1", "avatar-2"].map((a, i) => (
                  <span key={a} className="relative h-[64px] w-[52px] overflow-hidden rounded-[10px] border-2 border-white/70 sm:h-[86px] sm:w-[70px]">
                    <Image src={`/img/${a}.jpg`} alt="" fill sizes="70px" className="object-cover" />
                    {i === 0 && <span className="absolute inset-x-0 bottom-0 bg-black/50 text-center text-[10px] font-semibold text-white">You</span>}
                  </span>
                ))}
              </div>
              <div className="absolute inset-x-0 bottom-[12px] flex justify-center gap-[10px]">
                {[Mic, Camera, MessageCircle].map((I, i) => (
                  <span key={i} className="grid size-[40px] place-items-center rounded-full bg-white/18 text-white backdrop-blur">
                    <I className="size-[17px]" />
                  </span>
                ))}
                <span className="grid size-[40px] place-items-center rounded-full bg-[#ef4444] text-white">
                  <PhoneOff className="size-[17px]" />
                </span>
              </div>
            </div>
          </div>
          <div data-reveal style={delay(120)}>
            <div className="text-[12px] font-bold tracking-[0.16em] text-brand-600 uppercase">First in Pakistan</div>
            <h2 className="font-display mt-[8px] text-[26px] leading-tight font-extrabold text-ink sm:text-[32px]">A viewing doesn’t need a plane ticket.</h2>
            <p className="mt-[10px] text-[15px] leading-relaxed text-[#3d4b60]">Book a live video viewing and a verified agent walks the property with you on camera. Invite family, ask anything, and get the recording afterwards.</p>
            <a href={wa} target="_blank" rel="noreferrer" className="mt-[18px] flex h-[48px] w-fit items-center gap-[8px] rounded-[12px] bg-[#25d366] px-[18px] text-[14.5px] font-semibold text-white transition hover:brightness-105">
              <WhatsAppIcon className="size-[18px]" /> Book a video viewing
            </a>
          </div>
        </div>
      </Wrap>

      <Wrap className="mt-[56px]">
        <SectionHead eyebrow="Ways to talk" title="Five ways to reach the right person" />
        <div className="mt-[16px] grid grid-cols-1 gap-[12px] sm:grid-cols-2 lg:grid-cols-3">
          {MODES.map((m, i) => (
            <div key={m.id} id={m.id} className="card scroll-mt-[110px] p-[18px]" data-reveal style={delay(i * 60)}>
              <span className="grid size-[44px] place-items-center rounded-[13px] bg-[linear-gradient(135deg,#e8f2ff,#d6e8ff)] text-brand-600">
                <m.icon className="size-[21px]" strokeWidth={1.8} />
              </span>
              <div className="mt-[10px] text-[16px] font-bold text-ink">{m.title}</div>
              <p className="mt-[4px] text-[13.5px] leading-relaxed text-muted">{m.body}</p>
            </div>
          ))}
        </div>
      </Wrap>
      <HelpBand />
      <MotionRoot />
    </main>
  );
}
