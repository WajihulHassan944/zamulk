"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Building2, Home, KeyRound, Layers, MapPin, Maximize2, PlusCircle, Send, Wallet, X } from "lucide-react";
import { HomeHead, SEC } from "./Discover";
import { Dropdown } from "../ui/Dropdown";
import { delay } from "../motion-utils";
import { CITIES, PROPERTY_TYPES, countFor } from "@/lib/places";

/**
 * Buy · Sell · Rent · Wanted. Each card says what happens after the click (three small steps),
 * and its button opens a Quick Start with the two or three answers that page needs, so nobody types twice.
 */
type Key = "buy" | "sell" | "rent" | "wanted";
const ROUTES: { k: Key; icon: typeof Home; tag: string; title: string; sub: string; steps: [string, string, string]; cta: string; img: string; pos: string; ur?: string }[] = [
  { k: "buy", icon: Home, tag: "Buy", title: "Buy a property", sub: "Available homes and plots that match your budget.", steps: ["Search", "Compare", "Contact"], cta: "Find my property", img: "/img/route-buy.jpg", pos: "50% 38%" },
  { k: "sell", icon: PlusCircle, tag: "Sell", title: "Sell your property", sub: "List free and hear from serious buyers.", steps: ["List", "Verify", "Get leads"], cta: "Start selling", img: "/img/route-sell.jpg", pos: "50% 50%" },
  { k: "rent", icon: KeyRound, tag: "Rent", title: "Rent a home", sub: "Houses, flats and portions that are really free.", steps: ["Browse", "Shortlist", "Visit"], cta: "Explore rentals", img: "/img/route-rent.jpg", pos: "50% 62%" },
  { k: "wanted", icon: Send, tag: "Wanted", title: "Let agents find it", sub: "Tell us what you need. Matching agents come to you.", steps: ["Post need", "Get matches", "Connect"], cta: "Post my requirement", img: "/img/route-wanted.jpg", pos: "50% 40%", ur: "آپ ضرورت بتائیں، پراپرٹی ہم ڈھونڈیں گے" },
];

const CITY_OPTS = CITIES.slice(0, 8).map((c) => ({ value: c.slug, label: c.name }));
const TYPE_OPTS = (["house", "plot", "flat", "shop", "office"] as const).map((s) => ({ value: s, label: PROPERTY_TYPES.find((t) => t.slug === s)!.plural }));
const BUDGETS = [
  { value: "any", label: "Any budget" },
  { value: "1", label: "Under 1 Crore" },
  { value: "2", label: "1 – 2 Crore" },
  { value: "5", label: "2 – 5 Crore" },
  { value: "9", label: "5 Crore +" },
];
const RENTS = [
  { value: "any", label: "Any rent" },
  { value: "50", label: "Under 50,000 / month" },
  { value: "100", label: "50k – 1 lakh / month" },
  { value: "250", label: "1 – 2.5 lakh / month" },
  { value: "999", label: "2.5 lakh + / month" },
];
const SIZES = [
  { value: "5", label: "5 Marla" },
  { value: "7", label: "7 Marla" },
  { value: "10", label: "10 Marla" },
  { value: "20", label: "1 Kanal" },
  { value: "40", label: "2 Kanal" },
];

export function RouteCards() {
  const router = useRouter();
  const [active, setActive] = useState<Key | null>(null);
  const [city, setCity] = useState("rawalpindi");
  const [type, setType] = useState<string>("house");
  const [budget, setBudget] = useState("any");
  const [rent, setRent] = useState("any");
  const [size, setSize] = useState("10");

  const c = CITIES.find((x) => x.slug === city)!;
  const t = PROPERTY_TYPES.find((x) => x.slug === type)!;
  const count = active === "rent" ? countFor(c, PROPERTY_TYPES[0], "rent") : countFor(c, t, "sale");
  const route = ROUTES.find((r) => r.k === active);

  const submit = () => {
    const q = new URLSearchParams({ city, type, ...(active === "buy" || active === "wanted" ? { budget } : {}), ...(active === "rent" ? { rent } : {}), ...(active === "sell" ? { size } : {}) });
    if (active === "buy") router.push(`/${city}/${type}-for-sale?${q}`);
    else if (active === "rent") router.push(`/${city}/house-for-rent?${q}`);
    else if (active === "sell") router.push(`/add-property?${q}`);
    else router.push(`/wanted?${q}#post`);
  };

  return (
    <section className={`${SEC} pt-[40px] lg:pt-[54px]`}>
      <HomeHead eyebrow="Your next move" title="What would you like to do?" sub="Choose your goal. We’ll guide you through the rest." />
      <div className="mt-[16px] grid grid-cols-2 gap-[10px] lg:mt-[22px] lg:grid-cols-4 lg:gap-[18px]">
        {ROUTES.map(({ k, icon: Icon, tag, title, sub, steps, cta, img, pos, ur }, i) => {
          const on = active === k;
          return (
            <div key={k} data-reveal style={delay(i * 70)} className="flex">
            <article className={`card img-zoom group flex w-full flex-col overflow-hidden transition duration-300 ${on ? "border-brand-400 ring-4 ring-brand-400/15" : "hover-lift"}`}>
              <span className="relative block h-[92px] overflow-hidden lg:h-[124px]">
                <Image src={img} alt="" fill sizes="(min-width:1024px) 340px, 50vw" className="object-cover" style={{ objectPosition: pos }} />
                <span className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(11,31,68,0.5))]" />
                <span className="absolute bottom-[9px] left-[10px] flex items-center gap-[5px] rounded-full bg-white/95 px-[9px] py-[3px] text-[11.5px] font-bold text-ink">
                  <Icon className="size-[12px] text-brand-600" strokeWidth={2.4} /> {tag}
                </span>
              </span>
              <div className="flex flex-1 flex-col p-[12px] lg:p-[16px]">
                <h3 className="text-[14.5px] font-bold text-ink lg:text-[15.5px]">{title}</h3>
                <p className="mt-[3px] text-[12.5px] leading-snug text-muted lg:text-[13px]">{sub}</p>
                {ur && (
                  <p lang="ur" dir="rtl" className="font-urdu mt-[2px] hidden text-[13px] leading-[2] text-brand-700 lg:block">
                    {ur}
                  </p>
                )}
                {/* what happens next */}
                <ol className="mt-[10px] hidden items-center gap-[4px] text-[11.5px] text-ink/80 sm:flex" aria-label="How it works">
                  {steps.map((s, n) => (
                    <li key={s} className="flex items-center gap-[4px] whitespace-nowrap">
                      {n > 0 && <span aria-hidden="true" className="h-px w-[8px] bg-[#c9d6e6] lg:w-[10px]" />}
                      <span className={`grid size-[16px] place-items-center rounded-full text-[10px] font-bold ${on || n === 0 ? "bg-brand-600 text-white" : "bg-brand-50 text-brand-700"}`}>{n + 1}</span>
                      {s}
                    </li>
                  ))}
                </ol>
                <div className="mt-auto pt-[12px]">
                <button
                  onClick={() => setActive(on ? null : k)}
                  aria-expanded={on}
                  aria-controls="quick-start"
                  className={`flex h-[38px] w-full items-center justify-center gap-[6px] rounded-[10px] text-[12.5px] font-semibold transition lg:h-[40px] lg:text-[13px] ${on ? "bg-brand-600 text-white" : "border border-brand-200 bg-white text-brand-700 hover:bg-brand-50"}`}
                >
                  {cta} <ArrowRight className={`size-[15px] transition-transform ${on ? "rotate-90" : "group-hover:translate-x-[2px]"}`} />
                </button>
                </div>
              </div>
            </article>
            </div>
          );
        })}
      </div>

      {/* Quick Start: the answers the next page needs, carried over in the URL */}
      <div id="quick-start">
        <div>
          {route && (
            <form
              onSubmit={(e) => (e.preventDefault(), submit())}
              className="pop-in mt-[14px] flex flex-col gap-[12px] rounded-[16px] border border-brand-100 bg-[linear-gradient(90deg,#f4f9ff,#ffffff)] p-[14px] shadow-soft lg:flex-row lg:items-center lg:gap-[16px] lg:p-[16px]"
            >
              <div className="flex items-start justify-between gap-[10px] lg:w-[230px] lg:shrink-0">
                <div className="leading-tight">
                  <b className="block text-[14px] text-ink">Quick start · {route.tag}</b>
                  <span className="text-[12.5px] text-muted">Three answers and you’re there.</span>
                </div>
                <button type="button" onClick={() => setActive(null)} aria-label="Close quick start" className="grid size-[28px] place-items-center rounded-full text-ink/60 hover:bg-white lg:hidden">
                  <X className="size-[16px]" />
                </button>
              </div>
              <div className="grid flex-1 grid-cols-1 gap-[8px] sm:grid-cols-3">
                <Dropdown value={city} onChange={setCity} icon={<MapPin className="size-[16px]" />} options={CITY_OPTS} />
                {active !== "rent" && <Dropdown value={type} onChange={setType} icon={<Building2 className="size-[16px]" />} options={TYPE_OPTS} />}
                {(active === "buy" || active === "wanted") && <Dropdown value={budget} onChange={setBudget} icon={<Wallet className="size-[16px]" />} options={BUDGETS} />}
                {active === "rent" && <Dropdown value={rent} onChange={setRent} icon={<Layers className="size-[16px]" />} options={RENTS} />}
                {active === "sell" && <Dropdown value={size} onChange={setSize} icon={<Maximize2 className="size-[15px]" />} options={SIZES} />}
              </div>
              <button type="submit" className="flex h-[44px] shrink-0 items-center justify-center gap-[8px] rounded-[12px] bg-[linear-gradient(135deg,#1875e5,#43b3f3)] px-[18px] text-[13.5px] font-semibold text-white shadow-[0_6px_16px_rgba(24,117,229,0.28)] transition hover:brightness-105 lg:min-w-[200px]">
                {active === "buy" ? `Show ${count.toLocaleString("en-US")} ${t.plural.toLowerCase()}` : active === "rent" ? `Show ${count.toLocaleString("en-US")} rentals` : active === "sell" ? "Continue to listing" : "Post my requirement"}
                <ArrowRight className="size-[16px]" />
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
