"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpDown,
  BadgeCheck,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  Heart,
  Landmark,
  MapPin,
  Rocket,
  Search,
  ShieldCheck,
  Wallet,
  Hammer,
  Wallet2,
} from "lucide-react";
import { useState } from "react";
import { projects, type ProjectStatus } from "@/lib/projects";
import { formatPKR } from "@/lib/listings";
import { delay } from "../motion-utils";
import { Dropdown } from "../ui/Dropdown";
import { MotionRoot } from "../Motion";
import { Walkthrough3D } from "./Walkthrough3D";

const TABS: { id: "all" | ProjectStatus; label: string; count: number }[] = [
  { id: "all", label: "All", count: 42 },
  { id: "Launching", label: "Launching", count: 12 },
  { id: "Under construction", label: "Under construction", count: 18 },
  { id: "Ready to move", label: "Ready to move", count: 12 },
];

const STATUS_STYLE: Record<ProjectStatus, { icon: typeof Rocket; cls: string }> = {
  Launching: { icon: Rocket, cls: "text-brand-700" },
  "Under construction": { icon: Hammer, cls: "text-[#b45309]" },
  "Ready to move": { icon: CheckCircle2, cls: "text-verified-dark" },
};

const DEVELOPERS = [
  { name: "Park View", sub: "DEVELOPERS", style: "font-serif tracking-[0.12em] text-[#3b2f1e]" },
  { name: "ZARAR", sub: "DEVELOPERS", style: "font-bold tracking-[0.16em] text-[#1e2a3a]" },
  { name: "Orchard", sub: "GROUP", style: "font-display font-extrabold text-[#2f6b3a]" },
  { name: "Skyline", sub: "ESTATES", style: "font-light tracking-[0.2em] text-[#0f2a52]" },
  { name: "Capital", sub: "SMART BUILDERS", style: "font-bold italic text-[#9a6b12]" },
  { name: "Gulberg", sub: "DEVELOPERS", style: "font-semibold text-[#1d6f42]" },
];

const FAQ = [
  {
    q: "How do I check a project’s NOC status?",
    a: "Every project on Zamulk shows its approving authority (CDA, RDA or LDA) and NOC reference. We re-check approvals with the authority’s public records before a project is listed, and flag any change on the project page.",
  },
  {
    q: "When will I get possession?",
    a: "The possession date is set by the developer’s plan and shown with live construction progress. Possession is typically offered after the final instalment and possession charges are cleared.",
  },
  {
    q: "What are the transfer fees and charges?",
    a: "Transfer fees vary by society and unit size. The project page lists the developer’s published transfer, documentation and possession charges so the total you see is the total you pay.",
  },
];

export function ProjectsPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("all");
  const [city, setCity] = useState("all");
  const [sort, setSort] = useState("fresh");
  const [saved, setSaved] = useState<string[]>([]);
  const [faq, setFaq] = useState<number | null>(0);
  const list = projects
    .filter((p) => tab === "all" || p.status === tab)
    .filter((p) => city === "all" || p.city === city)
    .sort((a, b) => (sort === "low" ? a.from - b.from : sort === "high" ? b.from - a.from : 0));
  const tabIndex = TABS.findIndex((t) => t.id === tab);

  return (
    <main className="pb-[30px]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[linear-gradient(180deg,#eef5fe_0%,#f5f8fc_100%)]">
        <div className="hero-settle relative h-[200px] w-full sm:h-[260px] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[62%]">
          <Image src="/img/project-tower.jpg" alt="Skyline Heights, a new residential tower at dusk" fill priority sizes="(min-width: 1024px) 900px, 100vw" className="object-cover object-[50%_40%]" />
          <span className="absolute inset-0 max-lg:bg-[linear-gradient(0deg,#f1f6fd_0%,rgba(241,246,253,0)_45%)]! lg:bg-[linear-gradient(90deg,#eef5fe_0%,rgba(238,245,254,0.75)_22%,rgba(238,245,254,0)_55%)]" />
        </div>
        <div className="relative mx-auto flex max-w-[1440px] items-center px-[18px] pt-[6px] pb-[26px] sm:px-[32px] lg:h-[400px] lg:px-[44px] lg:py-0">
          <div className="w-full lg:w-[560px] xl:w-[640px]">
            <div className="hero-rise flex items-center gap-[10px] text-[12px] font-bold tracking-[0.16em] text-brand-600">
              <span className="h-[2px] w-[26px] rounded bg-brand-600" /> NEW PROJECTS
            </div>
            <h1 className="font-display mt-[12px] text-[30px] leading-[1.08] font-extrabold text-ink sm:text-[38px] xl:text-[46px] xl:leading-[1.06]">
              <span className="mask-line">
                <span>Invest early in Pakistan’s</span>
              </span>
              <span className="mask-line">
                <span style={{ animationDelay: "0.1s" }}>
                  best <span className="text-brand-600">new developments.</span>
                </span>
              </span>
            </h1>
            <p className="hero-rise mt-[12px] max-w-[520px] text-[14px] lg:text-[15px] leading-relaxed text-[#3d4b60]" style={{ animationDelay: "0.25s" }}>
              Discover approved projects from trusted developers, with verified NOCs, clear payment plans and live construction progress.
            </p>
            <div className="hero-rise card mt-[18px] grid grid-cols-2 gap-[4px] p-[8px] sm:flex sm:items-center lg:mt-[22px]" style={{ animationDelay: "0.35s" }}>
              <HeroField icon={MapPin} label="City" value={city === "all" ? "All cities" : city} options={["all", "Islamabad", "Rawalpindi", "Lahore"]} onChange={setCity} />
              <HeroField icon={Building2} label="Developer" value="All developers" />
              <HeroField icon={Landmark} label="Status" value={tab === "all" ? "All status" : tab} />
              <HeroField icon={Wallet} label="Budget" value="Any budget" />
              <button onClick={() => document.getElementById("project-grid")?.scrollIntoView({ behavior: "smooth" })} className="btn-primary col-span-2 flex h-[46px] items-center justify-center gap-[8px] rounded-[11px] px-[20px] text-[14px] font-semibold sm:ml-[4px]">
                <Search className="size-[16px]" strokeWidth={2.4} /> Search
              </button>
            </div>
          </div>

          <div className="hero-rise glass-card absolute top-[38px] right-[44px] hidden w-[280px] p-[20px] xl:block" style={{ animationDelay: "0.5s" }}>
            <span className="inline-flex h-[26px] items-center gap-[6px] rounded-full bg-brand-600 px-[11px] text-[12px] font-semibold text-white">
              <Rocket className="size-[13px]" /> Featured launch
            </span>
            <div className="mt-[12px] text-[20px] font-bold text-ink">Skyline Heights</div>
            <div className="text-[13px] text-muted">Gulberg Greens, Islamabad</div>
            <div className="mt-[12px] text-[12.5px] text-muted">Starting from</div>
            <div className="font-display text-[22px] font-extrabold text-brand-600">PKR 1.45 Crore</div>
            <div className="mt-[8px] flex items-center gap-[7px] text-[13px] text-ink">
              <CalendarDays className="size-[15px] text-brand-600" /> 3-year instalment plan
            </div>
            <Link href="/projects/plan-your-investment" className="btn-primary mt-[14px] flex h-[40px] items-center justify-center gap-[8px] rounded-[10px] text-[13.5px] font-semibold">
              Plan my investment <ArrowRight className="size-[15px]" />
            </Link>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <div className="border-y border-line bg-white/70">
        <div className="swipe-row mx-auto flex h-[52px] max-w-[1100px] items-center gap-[22px] overflow-x-auto px-[18px] text-[13px] whitespace-nowrap text-ink lg:h-[58px] lg:justify-between lg:gap-0 lg:px-0 lg:text-[14px]">
          {[
            [BadgeCheck, "Developer approvals checked"],
            [FileCheck2, "NOC status shown"],
            [Wallet2, "Payment plans verified"],
          ].map(([Icon, label], i) => {
            const I = Icon as typeof BadgeCheck;
            return (
              <span key={label as string} className="flex shrink-0 items-center gap-[10px]">
                {i > 0 && <span className="mr-[60px] hidden h-[24px] w-px bg-line lg:block" />}
                <I className="size-[20px] text-brand-600" strokeWidth={1.8} /> {label as string}
              </span>
            );
          })}
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-[14px] sm:px-[24px] lg:px-[30px]">
        {/* Tabs */}
        <div id="project-grid" className="mt-[22px] flex scroll-mt-[110px] flex-wrap items-center gap-[12px] lg:mt-[26px] lg:flex-nowrap">
          <div role="tablist" className="swipe-row relative -mx-[14px] flex w-[calc(100%+28px)] gap-[8px] overflow-x-auto px-[14px] lg:mx-0 lg:w-auto lg:overflow-visible lg:px-0">
            {TABS.map((t, i) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`relative z-10 h-[40px] shrink-0 rounded-[11px] border px-[14px] text-[13.5px] font-semibold whitespace-nowrap lg:h-[42px] lg:px-[18px] lg:text-[14px] transition-colors duration-300 ${tab === t.id ? "border-transparent bg-brand-600 text-white shadow-[0_8px_18px_-10px_rgb(24_117_229/0.9)]" : "border-line bg-white text-ink hover:border-brand-400"}`}
                data-i={i === tabIndex ? "on" : undefined}
              >
                {t.label} ({t.count})
              </button>
            ))}
          </div>
          <Dropdown
            value={sort}
            onChange={setSort}
            options={[
              { value: "fresh", label: "Freshest" },
              { value: "low", label: "Price: low to high" },
              { value: "high", label: "Price: high to low" },
            ]}
            prefix="Sort by:"
            icon={<ArrowUpDown className="size-[15px]" />}
            className="w-full sm:ml-auto sm:w-[210px]"
            align="right"
          />
        </div>

        {/* Grid */}
        <div className="mt-[18px] grid grid-cols-1 gap-[16px] sm:grid-cols-2 lg:gap-[20px] xl:grid-cols-3">
          {list.map((p, i) => {
            const S = STATUS_STYLE[p.status];
            return (
              <article key={`${tab}-${city}-${sort}-${p.id}`} className="project-card card hover-lift img-zoom overflow-hidden" style={delay(i * 70)}>
                <div className="relative h-[200px] overflow-hidden">
                  <Image src={p.img} alt={p.name} fill sizes="(min-width: 640px) 440px, 100vw" className="object-cover" />
                  <div className="absolute top-[12px] left-[12px] flex gap-[6px]">
                    <span className={`inline-flex h-[26px] items-center gap-[5px] rounded-full bg-white px-[10px] text-[12px] font-semibold shadow-soft ${S.cls}`}>
                      <S.icon className="size-[13px]" strokeWidth={2.2} /> {p.status}
                    </span>
                    {p.featured && <span className="inline-flex h-[26px] items-center rounded-full bg-verified px-[10px] text-[12px] font-semibold text-white">Featured</span>}
                  </div>
                  <button
                    onClick={() => setSaved((s) => (s.includes(p.id) ? s.filter((x) => x !== p.id) : [...s, p.id]))}
                    aria-label="Save project"
                    aria-pressed={saved.includes(p.id)}
                    className="absolute top-[10px] right-[10px] grid size-[34px] place-items-center rounded-full text-white transition hover:bg-black/20"
                  >
                    <Heart key={String(saved.includes(p.id))} className={`size-[22px] drop-shadow ${saved.includes(p.id) ? "heart-pop fill-[#ff4d6d] text-[#ff4d6d]" : ""}`} />
                  </button>
                </div>
                <div className="px-[18px] pt-[14px] pb-[18px]">
                  <div className="flex items-center gap-[10px]">
                    <span className="grid size-[36px] place-items-center rounded-full bg-[#eef1f6] text-[12px] font-extrabold tracking-wide text-navy-800">{p.devMark}</span>
                    <div className="leading-tight">
                      <div className="text-[13.5px] font-semibold text-ink">{p.developer}</div>
                      <div className="text-[12px] text-muted">{p.city}</div>
                    </div>
                    <span className="ml-auto flex items-center gap-[4px] text-[12.5px] text-muted">
                      <MapPin className="size-[13px]" /> {p.location.split(",")[0]}
                    </span>
                  </div>
                  <h3 className="mt-[12px] text-[18px] font-bold text-ink">{p.name}</h3>
                  <div className="mt-[8px] grid grid-cols-2 gap-[12px]">
                    <div>
                      <div className="text-[12px] text-muted">Starting from</div>
                      <div className="font-display text-[19px] font-extrabold text-brand-600">{formatPKR(p.from)}</div>
                    </div>
                    <div className="text-[12.5px] leading-snug text-ink">
                      <div className="text-[12px] text-muted">Unit types</div>
                      {p.units.map((u) => (
                        <div key={u}>{u}</div>
                      ))}
                    </div>
                  </div>
                  <div className="mt-[14px] flex items-center justify-between text-[11.5px] font-bold tracking-[0.08em] text-ink/80">
                    CONSTRUCTION PROGRESS <span className="text-[13px] tracking-normal text-ink">{p.progress}%</span>
                  </div>
                  <div className="mt-[6px] h-[6px] overflow-hidden rounded-full bg-[#e6eef8]">
                    <span className="progress-fill block h-full rounded-full" style={{ width: `${p.progress}%`, ...delay(250 + i * 70) }} />
                  </div>
                  <div className="mt-[14px] flex flex-wrap gap-[8px]">
                    <span className="inline-flex h-[30px] items-center gap-[5px] rounded-[8px] border border-[#cfeedd] bg-[#eefaf3] px-[9px] text-[12px] font-semibold text-verified-dark">
                      <ShieldCheck className="size-[14px]" /> {p.noc} (NOC)
                    </span>
                    <span className="inline-flex h-[30px] items-center gap-[5px] rounded-[8px] border border-line bg-white px-[9px] text-[12px] text-ink">
                      <CalendarDays className="size-[14px] text-brand-600" /> {p.downPct}% down · up to {p.years} yr{p.years > 1 ? "s" : ""}
                    </span>
                  </div>
                  <div className="mt-[14px] grid grid-cols-2 gap-[10px]">
                    <button className="h-[40px] rounded-[10px] border border-brand-200 text-[13.5px] font-semibold text-brand-600 transition hover:bg-brand-50">View project</button>
                    <Link href="/projects/plan-your-investment" className="btn-primary flex h-[40px] items-center justify-center rounded-[10px] text-[13.5px] font-semibold">
                      Does it fit me?
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <Walkthrough3D />

        {/* plan your investment */}
        <section data-reveal className="mt-[34px] overflow-hidden rounded-[22px] border border-line bg-white">
          <div className="grid grid-cols-1 items-center gap-[20px] p-[20px] sm:p-[26px] lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
            <div>
              <div className="flex items-center gap-[10px]">
                <span className="relative size-[46px] overflow-hidden rounded-full ring-2 ring-brand-100">
                  <Image src="/img/broker-5.jpg" alt="Ayesha Tariq" fill sizes="46px" className="object-cover" />
                </span>
                <span className="text-[13px] text-muted">
                  <b className="block text-[14px] text-ink">Ayesha Tariq</b> Investment advisor, Zamulk
                </span>
              </div>
              <h2 className="font-display mt-[14px] text-[20px] font-extrabold text-ink lg:text-[24px]">“Tell me what you can pay. I’ll tell you what fits.”</h2>
              <p className="mt-[6px] max-w-[540px] text-[14px] leading-relaxed text-muted">
                Put in your budget, the down payment you have and what you can pay each month. We show the projects that match at least 70% of your plan. If none do, make us an offer and we take it to the developer within 24 hours.
              </p>
              <Link href="/projects/plan-your-investment" className="btn-primary mt-[16px] inline-flex h-[44px] items-center gap-[8px] rounded-[12px] px-[18px] text-[14px] font-semibold">
                Plan your investment <ArrowRight className="size-[16px]" />
              </Link>
            </div>
            <div className="rounded-[16px] bg-page p-[16px] text-[15px] leading-[2] text-ink">
              I can put down <b className="rounded-[6px] border-b-2 border-dashed border-brand-400 px-[3px] text-brand-700">PKR 40 Lac</b> now and pay about <b className="rounded-[6px] border-b-2 border-dashed border-brand-400 px-[3px] text-brand-700">PKR 4 Lac</b> a month for <b className="rounded-[6px] border-b-2 border-dashed border-brand-400 px-[3px] text-brand-700">3 years</b>.
              <div className="mt-[10px] space-y-[6px] text-[13.5px] leading-normal">
                {[
                  ["Zamulk Heights", 94],
                  ["Faisal Hills Residences", 86],
                  ["Park View Enclave Phase 2", 78],
                ].map(([n, v]) => (
                  <div key={n} className="flex items-center gap-[10px] rounded-[10px] bg-white px-[10px] py-[7px]">
                    <span className="flex-1 font-semibold">{n}</span>
                    <span className="h-[6px] w-[90px] overflow-hidden rounded-full bg-page">
                      <span className="block h-full rounded-full bg-[linear-gradient(90deg,#1875E5,#43B3F3)]" style={{ width: `${v}%` }} />
                    </span>
                    <b className="w-[38px] text-right tabular-nums">{v}%</b>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Developers */}
        <section data-reveal className="mt-[34px]">
          <div className="flex items-end justify-between gap-[12px]">
            <h2 className="font-display text-[20px] font-extrabold text-ink lg:text-[24px]">Top developers on Zamulk</h2>
            <a href="#" className="flex shrink-0 items-center gap-[6px] text-[13px] font-semibold whitespace-nowrap text-brand-600 hover:underline lg:text-[14px]">
              View all <ArrowRight className="size-[16px]" />
            </a>
          </div>
          <div className="mt-[14px] grid grid-cols-3 gap-[10px] lg:grid-cols-6 lg:gap-[12px]">
            {DEVELOPERS.map((d, i) => (
              <div key={d.name} className="child-up card hover-lift grid h-[78px] place-items-center text-center" style={delay(i * 50)}>
                <div className="leading-none">
                  <div className={`text-[20px] ${d.style}`}>{d.name}</div>
                  <div className="mt-[4px] text-[8.5px] tracking-[0.2em] text-muted">{d.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-[26px] grid grid-cols-1 gap-[20px] lg:grid-cols-[1fr_1.1fr]">
          <section data-reveal className="card flex flex-col overflow-hidden sm:flex-row">
            <div className="relative h-[180px] shrink-0 overflow-hidden sm:h-auto sm:w-[46%]">
              <Image src="/img/map-bt8.jpg" alt="" fill sizes="300px" className="scale-[1.4] object-cover" />
              {[
                [30, 30],
                [60, 22],
                [45, 55],
                [72, 62],
                [22, 70],
              ].map(([x, y], i) => (
                <span key={i} className="proj-pin" style={{ left: `${x}%`, top: `${y}%`, ...delay(300 + i * 120) }}>
                  <MapPin className="size-[26px] fill-brand-600 text-white" strokeWidth={1.6} />
                </span>
              ))}
            </div>
            <div className="p-[18px] sm:p-[24px]">
              <h2 className="font-display text-[19px] sm:text-[22px] leading-tight font-extrabold text-ink">Explore upcoming projects on map</h2>
              <p className="mt-[8px] text-[14px] text-muted">See new and upcoming developments across Islamabad, Rawalpindi and Lahore.</p>
              <Link href="/properties/buy" className="btn-primary mt-[18px] inline-flex h-[42px] items-center gap-[8px] rounded-[10px] px-[18px] text-[14px] font-semibold">
                View projects on map <ArrowRight className="size-[16px]" />
              </Link>
            </div>
          </section>

          <section data-reveal className="card px-[16px] py-[16px] sm:px-[22px] sm:py-[18px]">
            <h2 className="font-display text-[19px] sm:text-[22px] font-extrabold text-ink">Frequently asked questions</h2>
            <div className="mt-[10px] divide-y divide-line">
              {FAQ.map((f, i) => (
                <div key={f.q}>
                  <button onClick={() => setFaq(faq === i ? null : i)} aria-expanded={faq === i} className="flex w-full items-center gap-[12px] py-[12px] text-left text-[14.5px] font-semibold text-ink">
                    <FileCheck2 className="size-[18px] shrink-0 text-brand-600" />
                    {f.q}
                    <ChevronDown className={`ml-auto size-[17px] shrink-0 transition-transform duration-300 ${faq === i ? "rotate-180" : ""}`} />
                  </button>
                  <div className={`collapse-row ${faq === i ? "is-open" : ""}`}>
                    <div className="min-h-0">
                      <p className="pr-[30px] pb-[14px] pl-[30px] text-[13.5px] leading-relaxed text-muted">{f.a}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
      <MotionRoot />
    </main>
  );
}

function HeroField({
  icon: Icon,
  label,
  value,
  options,
  onChange,
}: {
  icon: typeof MapPin;
  label: string;
  value: string;
  options?: string[];
  onChange?: (v: string) => void;
}) {
  const inner = (
    <>
      <Icon className="size-[19px] shrink-0 text-brand-600" strokeWidth={1.9} />
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block text-[12.5px] font-semibold text-ink">{label}</span>
        <span className="block truncate text-[13px] text-muted">{value}</span>
      </span>
    </>
  );
  if (options && onChange) {
    return (
      <div className="relative flex h-[52px] flex-1 items-center gap-[10px] rounded-[10px] px-[10px] transition hover:bg-page">
        {inner}
        <select value={options.includes(value) ? value : "all"} onChange={(e) => onChange(e.target.value)} aria-label={label} className="sr-select">
          {options.map((o) => (
            <option key={o} value={o}>
              {o === "all" ? "All cities" : o}
            </option>
          ))}
        </select>
        <ChevronDown className="size-[15px] text-ink/60" />
      </div>
    );
  }
  return (
    <button className="flex h-[52px] flex-1 items-center gap-[10px] rounded-[10px] px-[10px] text-left transition hover:bg-page">
      {inner}
      <ChevronDown className="size-[15px] text-ink/60" />
    </button>
  );
}
