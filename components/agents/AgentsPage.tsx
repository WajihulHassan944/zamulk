"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpDown, BadgeCheck, Building2, Clock3, Languages, Layers, MapPin, Search, Star, Trophy, Users, Zap } from "lucide-react";
import { useState } from "react";
import { agencies, brokers } from "@/lib/agents";
import { WhatsAppIcon } from "../icons";
import { delay } from "../motion-utils";
import { Dropdown } from "../ui/Dropdown";
import { MotionRoot } from "../Motion";
import { LaptopMockup } from "../BrokerDesk";
import { BrokerMatcher } from "./BrokerMatcher";

const SORTS = [
  { value: "reply", label: "Fastest reply" },
  { value: "listings", label: "Most listings" },
  { value: "rating", label: "Top rated" },
] as const;

export function AgentsPage() {
  const [tab, setTab] = useState<"agencies" | "agents">("agencies");
  const [sort, setSort] = useState<(typeof SORTS)[number]["value"]>("reply");
  const [verified, setVerified] = useState(true);

  const sortedAgencies = [...agencies].sort((a, b) =>
    sort === "reply" ? a.replyMins - b.replyMins : sort === "listings" ? b.listings - a.listings : b.rating - a.rating || b.reviews - a.reviews,
  );
  const sortedBrokers = [...brokers].sort((a, b) =>
    sort === "reply" ? a.replyMins - b.replyMins : sort === "listings" ? b.deals - a.deals : b.rating - a.rating || b.reviews - a.reviews,
  );
  const leaders = [...brokers].sort((a, b) => b.deals - a.deals).slice(0, 5);

  return (
    <main className="pb-[30px]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[linear-gradient(180deg,#eaf3fe_0%,#f5f8fc_100%)]">
        <Image src="/img/uor-skyline.png" alt="" width={1600} height={268} className="pointer-events-none absolute right-0 bottom-0 w-full opacity-50 lg:w-[70%]" />
        <div className="relative mx-auto flex max-w-[1440px] flex-col px-[18px] pt-[28px] pb-[60px] sm:px-[32px] lg:h-[400px] lg:flex-row lg:px-[44px] lg:pt-[44px] lg:pb-0">
          <div className="w-full lg:w-[520px] xl:w-[640px]">
            <div className="hero-rise flex items-center gap-[10px] text-[12px] font-bold tracking-[0.16em] text-brand-600">
              <span className="h-[2px] w-[26px] rounded bg-brand-600" /> VERIFIED PROFESSIONALS
            </div>
            <h1 className="font-display mt-[12px] text-[30px] leading-[1.08] font-extrabold text-ink sm:text-[38px] xl:text-[46px] xl:leading-[1.06]">
              <span className="mask-line">
                <span>Work with agents who</span>
              </span>
              <span className="mask-line">
                <span className="text-brand-600" style={{ animationDelay: "0.1s" }}>
                  actually reply.
                </span>
              </span>
            </h1>
            <p className="hero-rise mt-[12px] max-w-[520px] text-[14px] lg:text-[15px] leading-relaxed text-[#3d4b60]" style={{ animationDelay: "0.25s" }}>
              Connect with verified agents and trusted agencies across Pakistan. Real advice, genuine listings and a fast, professional response.
            </p>
            <div className="hero-rise card mt-[18px] grid grid-cols-1 gap-[2px] p-[8px] sm:flex sm:items-center sm:gap-[4px] lg:mt-[20px]" style={{ animationDelay: "0.35s" }}>
              {[
                [MapPin, "City / Society", "All locations"],
                [Layers, "Speciality", "All specialities"],
                [Languages, "Language", "All languages"],
              ].map(([Icon, label, value]) => {
                const I = Icon as typeof MapPin;
                return (
                  <button key={label as string} className="flex h-[48px] flex-1 items-center lg:h-[50px] gap-[10px] rounded-[10px] px-[10px] text-left transition hover:bg-page">
                    <I className="size-[18px] text-brand-600" strokeWidth={1.9} />
                    <span className="leading-tight">
                      <span className="block text-[12.5px] font-semibold text-ink">{label as string}</span>
                      <span className="block text-[13px] text-muted">{value as string}</span>
                    </span>
                  </button>
                );
              })}
              <button className="btn-primary mt-[4px] flex h-[46px] items-center justify-center gap-[8px] rounded-[11px] px-[20px] text-[14px] font-semibold sm:mt-0">
                <Search className="size-[16px]" strokeWidth={2.4} /> Search
              </button>
            </div>
            <div className="hero-rise mt-[16px] flex flex-wrap items-center gap-x-[18px] gap-y-[8px] text-[13px] text-ink lg:gap-[22px] lg:text-[14px]" style={{ animationDelay: "0.45s" }}>
              <span className="flex items-center gap-[8px]">
                <Users className="size-[18px] text-brand-600" /> <b>850</b> verified agencies
              </span>
              <span className="hidden h-[18px] w-px bg-line sm:block" />
              <span className="flex items-center gap-[8px]">
                <Clock3 className="size-[18px] text-brand-600" /> avg. reply <b>18 min</b>
              </span>
              <span className="hidden h-[18px] w-px bg-line sm:block" />
              <span className="flex items-center gap-[8px]">
                <Building2 className="size-[18px] text-brand-600" /> <b>12,400</b> fresh listings
              </span>
            </div>
          </div>

          {/* Portrait collage */}
          <div className="relative mt-[24px] hidden h-[330px] w-[560px] shrink-0 origin-top-right sm:mx-auto sm:block lg:mt-0 lg:mr-0 lg:ml-auto lg:scale-[0.82] xl:scale-100">
            {[
              { b: brokers[0], cls: "left-[20px] top-[34px] -rotate-[4deg]", d: 0.35 },
              { b: brokers[2], cls: "right-[10px] top-[34px] rotate-[4deg]", d: 0.5 },
              { b: brokers[1], cls: "left-1/2 top-[10px] -translate-x-1/2 z-10 scale-[1.06]", d: 0.2 },
            ].map(({ b, cls, d }) => (
              <div key={b.id} className={`portrait-card absolute w-[190px] ${cls}`} style={{ animationDelay: `${d}s` }}>
                <div className="relative h-[230px] overflow-hidden rounded-[16px]">
                  <Image src={b.photo} alt={`${b.name}, ${b.agency}`} fill sizes="190px" className="object-cover" priority />
                </div>
                <span className="absolute bottom-[12px] left-1/2 flex -translate-x-1/2 items-center gap-[6px] rounded-full bg-white px-[11px] py-[5px] text-[12px] font-semibold whitespace-nowrap text-ink shadow-soft">
                  <span className="live-dot" /> Replies in ~{b.replyMins} min
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="relative mx-auto max-w-[1440px] px-[14px] sm:px-[24px] lg:px-[30px]">
        <BrokerMatcher />

        {/* Toolbar */}
        <div id="directory" className="mt-[26px] flex scroll-mt-[110px] flex-wrap items-center gap-[12px] lg:mt-[30px] lg:flex-nowrap lg:gap-[14px]">
          <div className="seg relative grid h-[46px] w-full grid-cols-2 sm:w-[360px] rounded-[12px] border border-line bg-white p-[4px]">
            <span className="seg-thumb absolute top-[4px] bottom-[4px] left-[4px] w-[calc(50%-4px)] rounded-[9px]" style={{ transform: tab === "agents" ? "translateX(100%)" : "none" }} />
            <button onClick={() => setTab("agencies")} aria-pressed={tab === "agencies"} className={`relative z-10 text-[13px] font-semibold transition-colors sm:text-[14.5px] ${tab === "agencies" ? "text-white" : "text-ink"}`}>
              Agencies (764)
            </button>
            <button onClick={() => setTab("agents")} aria-pressed={tab === "agents"} className={`relative z-10 text-[13px] font-semibold transition-colors sm:text-[14.5px] ${tab === "agents" ? "text-white" : "text-ink"}`}>
              Individual agents (2,340)
            </button>
          </div>
          <Dropdown value={sort} options={SORTS} onChange={setSort} prefix="Sort by:" icon={<ArrowUpDown className="size-[15px]" />} className="min-w-0 flex-1 sm:ml-auto sm:w-[220px] sm:flex-none" align="right" />
          <button role="switch" aria-checked={verified} onClick={() => setVerified((v) => !v)} className="flex items-center gap-[10px] text-[14px] font-semibold text-ink">
            Verified only
            <span className={`switch ${verified ? "is-on" : ""}`}>
              <span />
            </span>
          </button>
        </div>

        {/* Grid */}
        {tab === "agencies" ? (
          <div key={`ag-${sort}`} className="mt-[18px] grid grid-cols-1 gap-[16px] md:grid-cols-2 lg:gap-[20px] xl:grid-cols-3">
            {sortedAgencies.map((a, i) => (
              <article key={a.name} className="project-card card hover-lift img-zoom overflow-hidden p-[16px]" style={delay(i * 60)}>
                <div className="flex items-center gap-[12px]">
                  <span className="grid size-[50px] place-items-center rounded-full bg-[#eef1f6]">
                    <Image src={a.logo} alt="" width={32} height={32} className="h-[30px] w-auto object-contain" />
                  </span>
                  <div>
                    <div className="flex items-center gap-[5px] text-[17px] font-bold text-ink">
                      {a.name} <BadgeCheck className="size-[17px] fill-brand-500 text-white" />
                    </div>
                    <div className="flex items-center gap-[5px] text-[13px] text-ink">
                      <Star className="size-[14px] fill-[#f5a623] text-[#f5a623]" /> <b>{a.rating}</b> <span className="text-muted">· {a.reviews} reviews</span>
                    </div>
                  </div>
                </div>
                <div className="relative mt-[14px] h-[150px] overflow-hidden rounded-[12px]">
                  <Image src={a.office} alt={`${a.name} office`} fill sizes="420px" className="object-cover" />
                  <span className="absolute bottom-[10px] left-[10px] flex items-center gap-[7px] rounded-[9px] bg-white/90 px-[9px] py-[5px] text-[12px] font-semibold text-ink backdrop-blur">
                    <Image src={a.logo} alt="" width={18} height={18} className="h-[16px] w-auto" /> {a.team + 1} people · Since 2016
                  </span>
                </div>
                <div className="mt-[12px] flex flex-wrap items-center gap-[6px] text-[12.5px]">
                  <MapPin className="size-[14px] text-brand-600" /> <span className="text-muted">Areas served:</span>
                  {a.areas.map((x) => (
                    <span key={x} className="rounded-[6px] border border-line bg-white px-[7px] py-[1px] text-ink">
                      {x}
                    </span>
                  ))}
                </div>
                <div className="mt-[10px] flex items-center gap-[8px] text-[12.5px]">
                  <Zap className="size-[14px] text-brand-600" /> <span className="w-[100px] text-muted">Response speed</span>
                  <span className="h-[6px] flex-1 overflow-hidden rounded-full bg-[#e6eef8]">
                    <span className="progress-fill block h-full rounded-full" style={{ width: `${100 - a.replyMins * 3}%`, ...delay(300 + i * 60) }} />
                  </span>
                  <span className="w-[52px] text-right font-semibold text-ink">~{a.replyMins} min</span>
                </div>
                <div className="mt-[8px] flex items-center gap-[8px] text-[12.5px] text-ink">
                  <Building2 className="size-[14px] text-brand-600" /> <b>{a.listings}</b> active listings ·<span className="font-semibold text-verified">{a.confirmed}% confirmed this week</span>
                </div>
                <div className="mt-[12px] flex items-center">
                  <div className="flex -space-x-[9px]">
                    {brokers.slice(i % 3, (i % 3) + 3).map((b) => (
                      <span key={b.id} className="relative size-[30px] overflow-hidden rounded-full ring-2 ring-white">
                        <Image src={b.photo} alt="" fill sizes="30px" className="object-cover" />
                      </span>
                    ))}
                  </div>
                  <span className="ml-[10px] text-[12.5px] text-muted">+{a.team} team members</span>
                </div>
                <div className="mt-[14px] grid grid-cols-2 gap-[10px]">
                  <button className="h-[40px] rounded-[10px] border border-brand-200 text-[13.5px] font-semibold text-brand-600 transition hover:bg-brand-50">View agency</button>
                  <button className="flex h-[40px] items-center justify-center gap-[7px] rounded-[10px] bg-[#1faa53] text-[13.5px] font-semibold text-white transition hover:brightness-105">
                    <WhatsAppIcon className="size-[16px]" /> WhatsApp
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div key={`br-${sort}`} className="mt-[18px] grid grid-cols-1 gap-[14px] md:grid-cols-2 lg:gap-[20px] xl:grid-cols-3">
            {sortedBrokers.map((b, i) => (
              <article key={b.id} className="project-card card hover-lift flex gap-[14px] p-[16px]" style={delay(i * 60)}>
                <span className="relative h-[120px] w-[100px] shrink-0 overflow-hidden rounded-[12px]">
                  <Image src={b.photo} alt={b.name} fill sizes="100px" className="object-cover" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-[5px] text-[16px] font-bold text-ink">
                    {b.name} <BadgeCheck className="size-[16px] fill-brand-500 text-white" />
                  </div>
                  <div className="text-[12.5px] text-muted">{b.agency}</div>
                  <div className="mt-[6px] flex items-center gap-[5px] text-[13px] text-ink">
                    <Star className="size-[14px] fill-[#f5a623] text-[#f5a623]" /> <b>{b.rating}</b> <span className="text-muted">· {b.deals} deals this year</span>
                  </div>
                  <div className="mt-[4px] flex items-center gap-[6px] text-[12.5px] text-ink">
                    <span className="live-dot" /> Replies in ~{b.replyMins} min
                  </div>
                  <div className="mt-[4px] text-[12px] text-muted">{b.langs.join(" · ")}</div>
                  <button className="mt-[10px] flex h-[34px] items-center gap-[6px] rounded-[9px] bg-[#1faa53] px-[12px] text-[12.5px] font-semibold text-white transition hover:brightness-105">
                    <WhatsAppIcon className="size-[15px]" /> WhatsApp
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Broker Desk banner */}
        <section data-reveal className="studio relative mt-[30px] flex items-center overflow-hidden rounded-[20px] px-[18px] py-[26px] text-white sm:px-[32px] lg:mt-[34px] lg:h-[290px] lg:rounded-[22px] lg:px-[44px] lg:py-0">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_120%_at_80%_10%,rgba(67,179,243,0.35),transparent_60%)]" />
          <div className="relative w-full lg:w-[440px] xl:w-[520px]">
            <div className="text-[12px] font-bold tracking-[0.16em] text-[#7cc4ff]">FOR REAL ESTATE PROFESSIONALS</div>
            <h2 className="font-display mt-[8px] text-[26px] leading-[1.08] font-extrabold lg:text-[34px]">
              Are you an agent? <br className="hidden sm:block" />
              Join Broker Desk.
            </h2>
            <p className="mt-[10px] text-[14.5px] text-white/80">Get qualified leads, manage your listings, grow your agency and reach serious buyers across Pakistan.</p>
            <Link href="/broker-desk" className="btn-primary mt-[18px] inline-flex h-[44px] items-center gap-[8px] rounded-[11px] px-[22px] text-[14.5px] font-semibold">
              Join Broker Desk <ArrowRight className="size-[16px]" />
            </Link>
          </div>
          <div className="pointer-events-none absolute top-[34px] right-[40px] hidden origin-top-right scale-[0.5] lg:block xl:scale-[0.62]">
            <div data-reveal="device">
              <LaptopMockup />
            </div>
          </div>
        </section>

        {/* Leaderboard */}
        <section data-reveal className="mt-[30px]">
          <div className="flex items-end justify-between gap-[12px]">
            <h2 className="font-display flex items-center gap-[10px] text-[20px] font-extrabold text-ink lg:text-[24px]">
              <Trophy className="size-[24px] text-[#f5a623]" /> Top agents this month
            </h2>
            <a href="#" className="flex shrink-0 items-center gap-[6px] text-[13px] font-semibold whitespace-nowrap text-brand-600 hover:underline lg:text-[14px]">
              <span className="hidden sm:inline">View full leaderboard</span><span className="sm:hidden">View all</span> <ArrowRight className="size-[16px]" />
            </a>
          </div>
          <div className="swipe-row -mx-[14px] mt-[14px] flex gap-[10px] overflow-x-auto px-[14px] pb-[10px] sm:-mx-[24px] sm:px-[24px] lg:mx-0 lg:grid lg:grid-cols-5 lg:gap-[12px] lg:overflow-visible lg:p-0">
            {leaders.map((b, i) => (
              <div key={b.id} className="child-up card hover-lift flex w-[230px] shrink-0 items-center gap-[12px] px-[14px] py-[12px] lg:w-auto" style={delay(i * 70)}>
                <span className={`rank-badge rank-${i + 1}`}>{i + 1}</span>
                <span className="relative size-[46px] shrink-0 overflow-hidden rounded-full">
                  <Image src={b.photo} alt="" fill sizes="46px" className="object-cover" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-[4px] truncate text-[14px] font-bold text-ink">
                    {b.name} <BadgeCheck className="size-[14px] shrink-0 fill-brand-500 text-white" />
                  </div>
                  <div className="text-[12px] text-muted">
                    <Star className="inline size-[12px] fill-[#f5a623] text-[#f5a623]" /> {b.rating} · {b.deals} deals
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
      <MotionRoot />
    </main>
  );
}
