"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useMemo, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  ChevronDown,
  ClipboardCheck,
  Gauge,
  Gavel,
  Home,
  KeyRound,
  LayoutDashboard,
  LineChart,
  Phone,
  PlusCircle,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Timer,
  Trash2,
  View,
} from "lucide-react";
import { MosqueLineArt, WhatsAppIcon } from "../icons";
import { hrefFor } from "../SmartSearch";
import { useTypewriter } from "../ui/Typewriter";
import { SEC } from "./Discover";
import { BUY, RENT } from "@/lib/routes";
import { CONTACT } from "@/lib/site";

/**
 * "Click or call, we do it." The homepage's signature moment: one line that says what Zamulk does,
 * a "what do you need?" box that routes plain words to the right service, four promises,
 * and the ten services folded behind "Tap to see".
 */
const SERVICES = [
  { icon: Home, title: "Buy a property", sub: "Verified homes, plots and shops.", href: BUY, words: ["buy", "purchase", "house", "plot", "flat", "marla", "kanal", "khareed", "ghar"] },
  { icon: KeyRound, title: "Rent a home", sub: "Houses, flats and portions to rent.", href: RENT, words: ["rent", "kiraya", "tenant", "portion", "room"] },
  { icon: PlusCircle, title: "Sell or list free", sub: "Post in minutes, reach real buyers.", href: "/add-property", words: ["sell", "list", "post", "bech", "advertise"] },
  { icon: Send, title: "Post a Wanted", sub: "Say what you need, agents come to you.", href: "/wanted", words: ["wanted", "need", "looking", "chahiye", "find me", "require"] },
  { icon: Gauge, title: "Price assessment", sub: "What your property is worth, free.", href: "/property-assessment", words: ["worth", "value", "valuation", "price", "assess", "rate", "qeemat"] },
  { icon: ClipboardCheck, title: "Overseas inspection", sub: "Dated photo report of your plot.", href: "/overseas", words: ["inspect", "inspection", "abroad", "overseas", "dubai", "uk", "check my", "visit"] },
  { icon: LineChart, title: "Plan your investment", sub: "Projects that fit your budget.", href: "/projects/plan-your-investment", words: ["invest", "investment", "installment", "instalment", "project", "plan", "return", "roi"] },
  { icon: Gavel, title: "Auction room", sub: "Assessed properties, open bids.", href: "/auction-room", words: ["auction", "bid", "bidding", "neelam"] },
  { icon: View, title: "Vision360 tours", sub: "360° tours, drone and floor plans.", href: "/vision360", words: ["360", "tour", "drone", "photo", "video", "shoot", "floor plan"] },
  { icon: LayoutDashboard, title: "Broker Desk CRM", sub: "Run your agency from your phone.", href: "/broker-desk", words: ["agency", "agent", "broker", "crm", "dealer", "leads"] },
] as const;

const PROMISES = [
  { icon: ShieldCheck, title: "Verified properties", sub: "Checked before they go live" },
  { icon: BadgeCheck, title: "Verified brokers", sub: "Only real, active agencies" },
  { icon: Timer, title: "Fastest response", sub: "Replies in minutes, not days" },
  { icon: Trash2, title: "No expired listings", sub: "Re-confirmed every few days" },
] as const;

const EXAMPLES = ["10 marla house in Bahria Town under 3 crore", "Inspect my plot in DHA, I live in Dubai", "What is my 5 marla house worth?", "Plots on installments in Islamabad"];

function match(q: string) {
  const t = q.toLowerCase().trim();
  if (!t) return [];
  return SERVICES.map((s, i) => ({ i, score: s.words.reduce((n, w) => n + (t.includes(w) ? w.length : 0), 0) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .filter((x, _, all) => x.score >= all[0].score * 0.5)
    .map((x) => x.i);
}

export function Concierge() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const router = useRouter();
  const gridId = useId();
  const hint = useTypewriter(EXAMPLES, { paused: q.length > 0 });
  const hits = useMemo(() => match(q), [q]);
  const best = hits[0];
  const showGrid = open || q.length > 1;

  const go = () => {
    if (!q.trim()) return setOpen(true);
    // property-shaped requests go straight to listings; everything else to the best service
    const s = best !== undefined ? SERVICES[best] : undefined;
    if (s && (s.href === BUY || s.href === RENT)) return router.push(hrefFor(q, s.href === RENT ? "Rent" : "Buy"));
    router.push(s ? s.href : hrefFor(q));
  };

  return (
    <section id="services" aria-labelledby="cc-title" className="relative overflow-clip bg-[linear-gradient(180deg,#f3f7fd,#fafcff_60%,#f5f8fc)]">
      {/* faint landmarks at the far edges only */}
      <MosqueLineArt className="pointer-events-none absolute bottom-[10px] -left-[30px] hidden w-[230px] text-brand-400/25 lg:block xl:left-[10px]" />
      <Image src="/img/uor-skyline.png" alt="" width={1600} height={268} className="pointer-events-none absolute right-0 bottom-0 hidden w-[34%] opacity-[0.18] [mask-image:linear-gradient(90deg,transparent,#000_40%)] lg:block" />

      <div className={`${SEC} relative py-[44px] lg:py-[64px]`}>
        <div data-reveal className="mx-auto max-w-[760px] text-center">
          <div className="flex items-center justify-center gap-[10px] text-[11px] font-bold tracking-[0.18em] text-brand-600 uppercase">
            <span className="h-px w-[28px] bg-brand-400/60" /> Your property. Our responsibility. <span className="h-px w-[28px] bg-brand-400/60" />
          </div>
          <h2 id="cc-title" className="font-display mt-[12px] text-[32px] leading-[1.08] font-extrabold text-ink lg:text-[46px]">
            Click or call, <span className="bg-[linear-gradient(90deg,#1875e5,#43b3f3)] bg-clip-text text-transparent">we do it.</span>
          </h2>
          <p lang="ur" dir="rtl" className="font-urdu mt-[8px] text-[17px] leading-[2.1] text-brand-700 lg:text-[19px]">
            کلک کریں یا کال کریں، باقی کام ہمارا
          </p>
          <p className="mx-auto mt-[4px] max-w-[520px] text-[14px] leading-relaxed text-muted">From finding your first home to looking after your plot while you live abroad.</p>

          {/* the "what do you need?" box */}
          <form
            onSubmit={(e) => (e.preventDefault(), go())}
            className="mx-auto mt-[22px] flex h-[56px] max-w-[640px] items-center gap-[8px] rounded-[16px] border border-[#d6e2f1] bg-white pr-[7px] pl-[16px] text-left shadow-[0_10px_30px_rgba(11,31,68,0.07)] transition focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-400/15"
          >
            <Sparkles className="size-[18px] shrink-0 text-brand-500" />
            <label htmlFor="cc-q" className="hidden shrink-0 text-[13.5px] font-semibold text-ink sm:block">
              What can we help you with?
            </label>
            <span className="relative min-w-0 flex-1">
              <input
                id="cc-q"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                autoComplete="off"
                aria-describedby="cc-match"
                className="h-[40px] w-full bg-transparent text-[14px] text-ink outline-none sm:pl-[6px]"
              />
              {!q && (
                <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 flex items-center truncate text-[13.5px] text-muted/80 sm:left-[6px]">
                  e.g. “{hint}”<span className="type-caret" />
                </span>
              )}
            </span>
            <button type="submit" aria-label="Go" className="grid size-[42px] shrink-0 place-items-center rounded-[12px] bg-[linear-gradient(135deg,#1875e5,#43b3f3)] text-white shadow-[0_6px_16px_rgba(24,117,229,0.3)] transition hover:brightness-105">
              {q ? <ArrowRight className="size-[18px]" /> : <Search className="size-[18px]" />}
            </button>
          </form>
          <p id="cc-match" aria-live="polite" className="mt-[8px] h-[18px] text-[12.5px] text-muted">
            {q.length > 1 && (best !== undefined ? <>Best match: <b className="text-brand-700">{SERVICES[best].title}</b> · press Enter</> : "No exact match. Press Enter and we’ll search listings, or call us.")}
          </p>

          {/* four promises */}
          <ul className="mx-auto mt-[14px] grid max-w-[720px] grid-cols-2 gap-x-[14px] gap-y-[12px] text-left lg:grid-cols-4">
            {PROMISES.map(({ icon: Icon, title, sub }) => (
              <li key={title} className="flex items-start gap-[8px]">
                <span className="grid size-[30px] shrink-0 place-items-center rounded-[9px] bg-brand-50 text-brand-600">
                  <Icon className="size-[16px]" />
                </span>
                <span className="leading-tight">
                  <b className="block text-[12.5px] text-ink">{title}</b>
                  <span className="mt-[2px] block text-[11.5px] leading-snug text-muted">{sub}</span>
                </span>
              </li>
            ))}
          </ul>

          <button
            onClick={() => setOpen((o) => !o)}
            aria-expanded={showGrid}
            aria-controls={gridId}
            className="group mx-auto mt-[24px] flex items-center gap-[10px] rounded-full border border-[#d6e2f1] bg-white py-[6px] pr-[6px] pl-[16px] text-[13.5px] font-semibold text-ink shadow-soft transition hover:border-brand-300"
          >
            {showGrid ? "Hide services" : "Tap to see 10 services"}
            <span className={`grid size-[30px] place-items-center rounded-full bg-brand-600 text-white transition-transform duration-300 ${showGrid ? "rotate-180" : ""}`}>
              <ChevronDown className="size-[16px]" />
            </span>
          </button>
        </div>

        {/* ten services, folded until asked */}
        <div id={gridId} className={`cc-fold ${showGrid ? "is-open" : ""}`}>
          <div className="min-h-0">
            <ul className="mx-auto grid max-w-[1180px] grid-cols-2 gap-[10px] pt-[26px] sm:grid-cols-3 lg:grid-cols-5 lg:gap-[14px]">
              {SERVICES.map(({ icon: Icon, title, sub, href }, i) => {
                const lit = q.length > 1 && hits.includes(i);
                const dim = q.length > 1 && hits.length > 0 && !lit;
                return (
                  <li key={title} className="cc-tile" style={{ transitionDelay: showGrid ? `${i * 35}ms` : "0ms" }}>
                    <Link
                      href={href}
                      tabIndex={showGrid ? 0 : -1}
                      className={`card group flex h-full flex-col p-[13px] transition duration-300 hover:-translate-y-[2px] hover:border-brand-200 hover:shadow-[0_10px_24px_rgba(11,31,68,0.08)] lg:p-[15px] ${lit ? "border-brand-400 ring-4 ring-brand-400/15" : ""} ${dim ? "opacity-45" : ""}`}
                    >
                      <span className="flex items-center justify-between">
                        <span className={`grid size-[36px] place-items-center rounded-[10px] ${lit ? "bg-brand-600 text-white" : "bg-brand-50 text-brand-600"}`}>
                          <Icon className="size-[18px]" strokeWidth={1.9} />
                        </span>
                        <ArrowRight className="size-[15px] text-ink/35 transition group-hover:translate-x-[2px] group-hover:text-brand-600" />
                      </span>
                      <span className="mt-[10px] text-[14px] leading-tight font-bold text-ink">{title}</span>
                      <span className="mt-[3px] text-[12px] leading-snug text-muted">{sub}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="mt-[16px] flex flex-wrap items-center justify-center gap-x-[18px] gap-y-[8px] text-[13px] text-muted">
              <span>Rather talk to a person?</span>
              <a href={`tel:${CONTACT.phones[0].replace(/\s/g, "")}`} className="flex items-center gap-[6px] font-semibold text-ink hover:text-brand-600">
                <Phone className="size-[15px] text-brand-600" /> {CONTACT.phones[0]}
              </a>
              <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer" className="flex items-center gap-[6px] font-semibold text-ink hover:text-[#1faa53]">
                <WhatsAppIcon className="size-[16px] text-[#1faa53]" /> WhatsApp us
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
