"use client";

import { listings } from "@/lib/listings";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Bath,
  BedDouble,
  Building,
  Building2,
  Camera,
  Check,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Eye,
  FileCheck2,
  GripVertical,
  Heart,
  Home,
  ImagePlus,
  Info,
  Layers,
  MapPin,
  Maximize,
  Minus,
  Plus,
  Store,
  Tag,
  TrendingUp,
  Trees,
  UploadCloud,
  User,
  Users,
  X,
  CalendarDays,
} from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type DragEvent, type MouseEvent } from "react";
import { RATE_PER_MARLA, pkrHeadline, pkrWords, toMarla } from "@/lib/pricing";
import { Dropdown } from "../ui/Dropdown";
import { useTween } from "../ui/useTween";
import { MotionRoot } from "../Motion";

const STEPS = ["Basics", "Location", "Details & price", "Photos", "Review & publish"] as const;
const TYPES = [
  { id: "House", icon: Home },
  { id: "Flat", icon: Building2 },
  { id: "Plot", icon: MapPin },
  { id: "Commercial", icon: Store },
  { id: "Farmhouse", icon: Trees },
] as const;
type PType = (typeof TYPES)[number]["id"];
type Unit = "Marla" | "Kanal" | "Sq ft";
const FEATURES = ["Corner", "Park facing", "Gas", "Solar", "Servant quarter", "Lawn", "Double unit", "Basement", "Terrace", "Near mosque"];
const SOCIETIES = [
  { value: "Bahria Town Phase 8", label: "Bahria Town Phase 8" },
  { value: "Bahria Town Phase 7", label: "Bahria Town Phase 7" },
  { value: "DHA Phase 2", label: "DHA Phase 2" },
  { value: "Gulberg Greens", label: "Gulberg Greens" },
] as const;
const CITIES = [
  { value: "Rawalpindi", label: "Rawalpindi" },
  { value: "Islamabad", label: "Islamabad" },
  { value: "Lahore", label: "Lahore" },
] as const;
const BLOCKS = [
  { value: "Overseas A", label: "Overseas A" },
  { value: "Ali Block", label: "Ali Block" },
  { value: "Usman Block", label: "Usman Block" },
  { value: "Sector F", label: "Sector F" },
  { value: "Abu Bakar Block", label: "Abu Bakar Block" },
] as const;
const SAMPLE_PHOTOS = ["/img/hero-villa.jpg", "/img/interior-1.jpg", "/img/gallery-dining.jpg", "/img/gallery-bedroom.jpg", "/img/gallery-terrace.jpg", "/img/gallery-kitchen.jpg", "/img/interior-2.jpg", "/img/listing-1.jpg"];

type Photo = { id: string; src: string; local?: boolean };

export function AddPropertyPage() {
  const [step, setStep] = useState(0);
  const [maxStep, setMaxStep] = useState(0);
  // Basics
  const [purpose, setPurpose] = useState<"Sell" | "Rent">("Sell");
  const [type, setType] = useState<PType>("House");
  const [who, setWho] = useState<"owner" | "agent">("owner");
  // Location
  const [city, setCity] = useState<(typeof CITIES)[number]["value"]>("Rawalpindi");
  const [society, setSociety] = useState<(typeof SOCIETIES)[number]["value"]>("Bahria Town Phase 8");
  const [block, setBlock] = useState<(typeof BLOCKS)[number]["value"]>("Overseas A");
  const [pin, setPin] = useState<{ x: number; y: number } | null>(null);
  // Details
  const [area, setArea] = useState("10");
  const [unit, setUnit] = useState<Unit>("Marla");
  const [beds, setBeds] = useState(4);
  const [baths, setBaths] = useState(4);
  const [price, setPrice] = useState("");
  const [features, setFeatures] = useState<string[]>(["Corner", "Park facing", "Gas"]);
  const [desc, setDesc] = useState("");
  // Photos
  const [photos, setPhotos] = useState<Photo[]>([]);
  // Review
  const [owner, setOwner] = useState(false);
  const [published, setPublished] = useState<"no" | "publishing" | "yes">("no");

  const areaN = parseFloat(area) || 0;
  const priceN = parseInt(price.replace(/\D/g, "") || "0", 10);
  const marla = toMarla(areaN, unit);
  const rate = RATE_PER_MARLA[purpose][type];
  const guideMid = marla * rate;
  const guide: [number, number] = [guideMid * 0.92, guideMid * 1.08];
  const hasRooms = type === "House" || type === "Flat" || type === "Farmhouse";
  const areaText = areaN ? `${area} ${unit}` : "";
  const title = `${areaText ? areaText + " " : ""}${type} for ${purpose === "Sell" ? "Sale" : "Rent"} in ${society}`;

  const checks = [
    { label: "Add 8+ photos", pts: 15, done: photos.length >= 8, step: 3 },
    { label: "Add exact location pin", pts: 10, done: !!pin, step: 1 },
    { label: "Write a description", pts: 8, done: desc.trim().length >= 40, step: 2 },
    { label: "Verify ownership", pts: 12, done: owner, step: 4 },
  ];
  // Core fields are worth 55; the four checklist items add the remaining 45.
  const core = 12 + (areaN ? 8 : 0) + (priceN ? 12 : 0) + Math.min(features.length, 3) * 3 + Math.min(photos.length, 7) * 2;
  const score = Math.min(100, core + checks.reduce((s, c) => s + (c.done ? c.pts : 0), 0));

  const go = (n: number) => {
    setStep(n);
    setMaxStep((m) => Math.max(m, n));
    document.getElementById("wizard")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const canNext = step === 2 ? areaN > 0 && priceN > 0 : step === 3 ? photos.length >= 1 : true;

  useEffect(() => {
    if (published !== "publishing") return;
    const t = window.setTimeout(() => {
      setPublished("yes");
      document.getElementById("wizard")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 1600);
    return () => clearTimeout(t);
  }, [published]);

  return (
    <main className="pb-[40px]">
      {/* Header band */}
      <section className="relative overflow-hidden bg-[linear-gradient(90deg,#f4f8fe_0%,#eaf2fd_55%,#dfeafa_100%)] lg:h-[150px]">
        <div className="absolute top-0 right-0 hidden h-full w-[560px] md:block [mask-image:linear-gradient(90deg,transparent,black_40%)]">
          <Image src="/img/hero-villa.jpg" alt="" fill priority sizes="560px" className="object-cover object-[50%_45%]" />
        </div>
        <div className="relative mx-auto flex h-full max-w-[1440px] items-center px-[18px] py-[22px] sm:px-[32px] lg:px-[44px] lg:py-0">
          <span className="mr-[14px] h-[52px] w-[4px] shrink-0 rounded-full bg-brand-600 lg:mr-[18px] lg:h-[64px]" />
          <div>
            <h1 className="font-display text-[26px] leading-tight font-extrabold text-ink lg:text-[38px]">
              <span className="mask-line">
                <span>List your property</span>
              </span>
            </h1>
            <p className="hero-rise mt-[4px] text-[13.5px] text-[#3d4b60] lg:text-[15.5px]" style={{ animationDelay: "0.2s" }}>
              Free for owners · Verified listings get 3× more enquiries.
            </p>
          </div>
        </div>
      </section>

      {/* Stepper */}
      <nav aria-label="Listing steps" className="border-b border-line bg-white">
        <ol className="mx-auto flex h-[58px] max-w-[1380px] items-center px-[14px] lg:h-[66px] lg:px-[30px]">
          {STEPS.map((s, i) => {
            const done = i < step || (published === "yes" && i === 4);
            const on = i === step && published !== "yes";
            const reachable = i <= maxStep && published === "no";
            return (
              <li key={s} className="flex min-w-0 flex-1 items-center last:flex-none">
                <button onClick={() => reachable && go(i)} disabled={!reachable} aria-current={on ? "step" : undefined} className="flex items-center gap-[10px] whitespace-nowrap disabled:cursor-default">
                  <span className={`grid size-[30px] place-items-center rounded-full text-[13px] font-bold transition-all duration-300 ${done ? "bg-verified text-white" : on ? "bg-brand-600 text-white shadow-[0_0_0_5px_rgb(24_117_229/0.15)]" : "border border-line bg-page text-ink/60"}`}>
                    {done ? <Check className="size-[15px]" strokeWidth={3} /> : i + 1}
                  </span>
                  <span className={`text-[15px] font-semibold max-md:text-[13.5px] ${on ? "" : "max-md:hidden"} ${on ? "text-brand-600" : done ? "text-ink" : "text-ink/60"}`}>{s}</span>
                </button>
                {i < STEPS.length - 1 && (
                  <span className="mx-[8px] h-[2px] min-w-[10px] flex-1 overflow-hidden rounded-full bg-[#e3eaf3] lg:mx-[18px]">
                    <span className="block h-full bg-brand-600 transition-transform duration-500" style={{ transform: `scaleX(${i < step ? 1 : 0})`, transformOrigin: "left" }} />
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      <div id="wizard" className="mx-auto mt-[16px] grid max-w-[1440px] scroll-mt-[100px] grid-cols-1 items-start gap-[20px] px-[12px] sm:px-[24px] lg:mt-[24px] lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-[24px] lg:px-[30px] xl:grid-cols-[minmax(0,1fr)_440px]">
        {/* Form card */}
        <section className="card min-w-0 px-[16px] pt-[18px] pb-[18px] sm:px-[26px] sm:pt-[22px] sm:pb-[22px]">
          {published === "yes" ? (
            <Published title={title} onAnother={() => location.reload()} />
          ) : (
            <div key={step} className="wizard-step">
              <StepHead i={step} />

              {step === 0 && (
                <>
                  <Label>Purpose</Label>
                  <Segment value={purpose} options={["Sell", "Rent"]} onChange={(v) => setPurpose(v as "Sell" | "Rent")} icons={[Tag, CalendarDays]} />
                  <Label>Property type</Label>
                  <TypeTiles value={type} onChange={setType} />
                  <Label>You are</Label>
                  <div className="grid grid-cols-1 gap-[10px] sm:grid-cols-2 sm:gap-[12px]">
                    {(
                      [
                        ["owner", User, "The owner", "Listing is free. Agents can’t see your number until you reply."],
                        ["agent", Users, "An agent / agency", "Publish from Broker Desk to manage leads and freshness."],
                      ] as const
                    ).map(([id, I, t, s]) => (
                      <button key={id} onClick={() => setWho(id)} aria-pressed={who === id} className={`flex items-start gap-[12px] rounded-[14px] border p-[14px] text-left transition ${who === id ? "border-brand-400 bg-brand-50/60 shadow-[0_0_0_3px_rgb(24_117_229/0.08)]" : "border-line hover:border-brand-200"}`}>
                        <span className={`grid size-[38px] shrink-0 place-items-center rounded-[11px] ${who === id ? "bg-brand-600 text-white" : "bg-page text-ink/70"}`}>
                          <I className="size-[18px]" />
                        </span>
                        <span>
                          <span className="block text-[15px] font-bold text-ink">{t}</span>
                          <span className="block text-[12.5px] leading-snug text-muted">{s}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {step === 1 && (
                <>
                  <div className="grid grid-cols-1 gap-x-[12px] sm:grid-cols-3">
                    <div>
                      <Label>City</Label>
                      <Dropdown value={city} options={CITIES} onChange={setCity} icon={<MapPin className="size-[15px]" />} />
                    </div>
                    <div>
                      <Label>Society</Label>
                      <Dropdown value={society} options={SOCIETIES} onChange={setSociety} icon={<Layers className="size-[15px]" />} />
                    </div>
                    <div>
                      <Label>Block / sector</Label>
                      <Dropdown value={block} options={BLOCKS} onChange={setBlock} icon={<Building className="size-[15px]" />} />
                    </div>
                  </div>
                  <Label>
                    Drop a pin on your exact plot <span className="font-normal text-muted">(+10 quality points)</span>
                  </Label>
                  <PinMap pin={pin} onPin={setPin} />
                </>
              )}

              {step === 2 && (
                <>
                  <Label>Purpose</Label>
                  <Segment value={purpose} options={["Sell", "Rent"]} onChange={(v) => setPurpose(v as "Sell" | "Rent")} icons={[Tag, CalendarDays]} />
                  <Label>Property type</Label>
                  <TypeTiles value={type} onChange={setType} />
                  <Label>Area</Label>
                  <div className="ap-input flex items-center pr-[4px]">
                    <input value={area} onChange={(e) => setArea(e.target.value.replace(/[^\d.]/g, "").slice(0, 7))} inputMode="decimal" aria-label="Area" className="h-full w-0 min-w-0 flex-1 bg-transparent px-[14px] text-[16px] outline-none" />
                    <div className="relative grid h-[38px] w-[190px] shrink-0 grid-cols-3 rounded-[9px] bg-page p-[3px] sm:w-[240px]">
                      <span className="seg-thumb absolute top-[3px] bottom-[3px] left-[3px] w-[calc((100%-6px)/3)] rounded-[7px]" style={{ transform: `translateX(${["Marla", "Kanal", "Sq ft"].indexOf(unit) * 100}%)` }} />
                      {(["Marla", "Kanal", "Sq ft"] as Unit[]).map((u) => (
                        <button
                          key={u}
                          onClick={() => {
                            // keep the same physical size when switching units
                            const m = toMarla(areaN, unit);
                            const next = u === "Kanal" ? m / 20 : u === "Sq ft" ? m * 225 : m;
                            setArea(next ? String(Math.round(next * 100) / 100) : area);
                            setUnit(u);
                          }}
                          className={`relative z-10 text-[13px] font-semibold transition-colors ${unit === u ? "text-white" : "text-ink/80"}`}
                        >
                          {u}
                        </button>
                      ))}
                    </div>
                  </div>
                  {hasRooms && (
                    <div className="grid grid-cols-1 gap-x-[24px] sm:grid-cols-2">
                      <div>
                        <Label>Bedrooms</Label>
                        <Stepper value={beds} onChange={setBeds} label="Bedrooms" />
                      </div>
                      <div>
                        <Label>Bathrooms</Label>
                        <Stepper value={baths} onChange={setBaths} label="Bathrooms" />
                      </div>
                    </div>
                  )}
                  <Label>{purpose === "Sell" ? "Price (PKR)" : "Monthly rent (PKR)"}</Label>
                  <div className="ap-input flex items-center">
                    <span className="pl-[14px] text-[15px] font-semibold text-muted">PKR</span>
                    <input value={priceN ? priceN.toLocaleString("en-IN") : ""} onChange={(e) => setPrice(e.target.value.replace(/\D/g, "").slice(0, 11))} inputMode="numeric" placeholder={purpose === "Sell" ? "e.g. 1,85,00,000" : "e.g. 95,000"} aria-label="Price" className="h-full flex-1 bg-transparent px-[10px] text-[16px] outline-none placeholder:text-ink/35" />
                    {!priceN && guideMid > 0 && (
                      <button onClick={() => setPrice(String(Math.round(guideMid / 100_000) * 100_000))} className="mr-[8px] rounded-[8px] bg-brand-50 px-[10px] py-[6px] text-[12.5px] font-semibold text-brand-700 hover:bg-brand-100">
                        Use suggested {pkrHeadline(Math.round(guideMid / 100_000) * 100_000)}
                      </button>
                    )}
                  </div>
                  <div className={`collapse-row ${priceN ? "is-open" : ""}`}>
                    <div className="min-h-0">
                      <div className="mt-[8px] inline-flex rounded-[9px] bg-brand-50 px-[12px] py-[6px] text-[14px] text-ink">
                        <b>PKR {pkrHeadline(priceN)}</b>&nbsp;<span className="text-ink/75">({pkrWords(priceN)})</span>
                      </div>
                    </div>
                  </div>
                  {guideMid > 0 && <PriceGuide price={priceN} range={guide} purpose={purpose} society={society} />}
                  <Label>
                    Features &amp; highlights <span className="font-normal text-muted">(select all that apply)</span>
                  </Label>
                  <div className="flex flex-wrap gap-[8px]">
                    {FEATURES.map((f) => {
                      const on = features.includes(f);
                      return (
                        <button key={f} onClick={() => setFeatures(on ? features.filter((x) => x !== f) : [...features, f])} aria-pressed={on} className={`chip ${on ? "is-solid" : ""}`}>
                          {on ? <Check className="size-[13px]" strokeWidth={3} /> : <span className="size-[13px] rounded-[3px] border border-[#b9c6d6]" />} {f}
                        </button>
                      );
                    })}
                  </div>
                  <Label>
                    Description <span className="font-normal text-muted">(+8 quality points)</span>
                  </Label>
                  <textarea value={desc} onChange={(e) => setDesc(e.target.value.slice(0, 800))} rows={3} placeholder="What makes it special? Recent renovation, nearby park or mosque, distance to the main boulevard…" className="ap-input w-full resize-none !h-auto px-[14px] py-[10px] text-[14.5px] leading-relaxed outline-none" />
                  <div className="mt-[4px] flex justify-between text-[12px] text-muted">
                    <span>{desc.trim().length < 40 ? `${40 - desc.trim().length} more characters to earn the points` : "Great, buyers read this first."}</span>
                    <span className="tabular-nums">{desc.length}/800</span>
                  </div>
                </>
              )}

              {step === 3 && <PhotoStep photos={photos} setPhotos={setPhotos} />}

              {step === 4 && (
                <>
                  <div className="grid grid-cols-1 gap-[10px] sm:grid-cols-2 sm:gap-[12px]">
                    {[
                      ["Purpose & type", `${purpose === "Sell" ? "For sale" : "For rent"} · ${type}`, 0],
                      ["Location", `${block}, ${society}, ${city}${pin ? " · pin dropped" : ""}`, 1],
                      ["Size & rooms", `${areaText}${hasRooms ? ` · ${beds} beds · ${baths} baths` : ""}`, 2],
                      ["Price", priceN ? `PKR ${pkrHeadline(priceN)}${purpose === "Rent" ? " / month" : ""}` : "Not set", 2],
                      ["Features", features.join(", ") || "None selected", 2],
                      ["Photos", `${photos.length} photo${photos.length === 1 ? "" : "s"} · cover selected`, 3],
                    ].map(([k, v, s]) => (
                      <div key={k as string} className="rounded-[12px] border border-line px-[14px] py-[10px]">
                        <div className="flex items-center text-[12px] font-semibold text-muted">
                          {k as string}
                          <button onClick={() => go(s as number)} className="ml-auto font-semibold text-brand-600 hover:underline">
                            Edit
                          </button>
                        </div>
                        <div className="mt-[2px] text-[14px] font-semibold text-ink">{v as string}</div>
                      </div>
                    ))}
                  </div>
                  <button onClick={() => setOwner(!owner)} aria-pressed={owner} className={`mt-[16px] flex w-full items-start gap-[12px] rounded-[14px] border p-[14px] text-left transition ${owner ? "border-[#bfe6cd] bg-[#eefaf3]" : "border-line hover:border-brand-200"}`}>
                    <span className={`mt-[1px] grid size-[22px] shrink-0 place-items-center rounded-[6px] border transition ${owner ? "border-verified bg-verified text-white" : "border-[#b9c6d6] bg-white"}`}>{owner && <Check className="size-[14px]" strokeWidth={3} />}</span>
                    <span>
                      <span className="flex items-center gap-[8px] text-[15px] font-bold text-ink">
                        <FileCheck2 className="size-[17px] text-verified" /> Verify ownership <span className="text-[12.5px] font-semibold text-verified-dark">+12 points</span>
                      </span>
                      <span className="mt-[2px] block text-[13px] text-muted">{who === "owner" ? "I confirm I own this property. Our team will match it with the society’s allotment record within 24 hours." : "I confirm I have the owner’s written authority to list this property."}</span>
                    </span>
                  </button>
                </>
              )}

              {/* Nav */}
              <div className="mt-[22px] flex flex-wrap items-center gap-y-[10px] border-t border-line pt-[18px]">
                {step > 0 && (
                  <button onClick={() => go(step - 1)} className="flex h-[44px] items-center gap-[8px] rounded-[11px] border border-line px-[18px] text-[14.5px] font-semibold text-ink transition hover:border-brand-400">
                    <ArrowLeft className="size-[16px]" /> Back
                  </button>
                )}
                <span className="mr-[14px] ml-auto text-[12.5px] text-muted max-sm:hidden">{step === 2 && !canNext ? "Add the area and price to continue" : step === 3 && !canNext ? "Add at least one photo to continue" : `Step ${step + 1} of ${STEPS.length}`}</span>
                {step < 4 ? (
                  <button onClick={() => canNext && go(step + 1)} disabled={!canNext} className="btn-primary flex h-[44px] items-center gap-[8px] rounded-[11px] px-[18px] text-[14.5px] font-semibold disabled:cursor-not-allowed disabled:opacity-55 max-sm:ml-auto sm:px-[22px]">
                    <span className="sm:hidden">Continue</span><span className="hidden sm:inline">Continue to {STEPS[step + 1].toLowerCase()}</span> <ArrowRight className="size-[16px]" />
                  </button>
                ) : (
                  <button onClick={() => setPublished("publishing")} disabled={published === "publishing"} className="btn-primary flex h-[44px] max-sm:ml-auto items-center gap-[8px] rounded-[11px] px-[24px] text-[14.5px] font-semibold">
                    {published === "publishing" ? "Publishing…" : "Publish listing"} {published !== "publishing" && <ArrowRight className="size-[16px]" />}
                  </button>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Sticky preview + score */}
        <aside className="space-y-[18px] lg:sticky lg:top-[100px]">
          <Preview title={title} priceN={priceN} purpose={purpose} society={society} city={city} block={block} beds={hasRooms ? beds : 0} baths={hasRooms ? baths : 0} areaText={areaText} cover={photos[0]?.src} live={published === "yes"} />
          <Quality score={score} checks={checks} onFix={(s) => published === "no" && go(s)} />
        </aside>
      </div>
      <MotionRoot />
    </main>
  );
}

/* ── Pieces ── */

const HEADS = [
  [ClipboardCheck, "Step 1: Basics", "Tell us what you’re listing and who you are."],
  [MapPin, "Step 2: Location", "Pick the society and drop a pin so buyers know exactly where it is."],
  [Layers, "Step 3: Details & price", "Add key details, set your price and highlight what makes your property special."],
  [Camera, "Step 4: Photos", "Showcase your property with clear, bright photos. Minimum 1, up to 30."],
  [Eye, "Step 5: Review & publish", "Check everything once. You can edit any section before publishing."],
] as const;
function StepHead({ i }: { i: number }) {
  const [I, t, s] = HEADS[i];
  return (
    <div className="flex items-start gap-[14px] border-b border-line pb-[16px]">
      <I className="mt-[3px] size-[24px] text-brand-600" />
      <div>
        <h2 className="text-[21px] font-bold text-ink">{t}</h2>
        <p className="text-[13.5px] text-muted">{s}</p>
      </div>
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <div className="mt-[18px] mb-[7px] text-[14px] font-semibold text-ink">{children}</div>;
}

function Segment({ value, options, onChange, icons }: { value: string; options: string[]; onChange: (v: string) => void; icons: (typeof Tag)[] }) {
  const idx = options.indexOf(value);
  return (
    <div className="relative grid h-[44px] grid-cols-2 rounded-[11px] border border-line bg-page p-[3px]">
      <span className="seg-thumb absolute top-[3px] bottom-[3px] left-[3px] w-[calc(50%-3px)] rounded-[8px]" style={{ transform: `translateX(${idx * 100}%)` }} />
      {options.map((o, i) => {
        const I = icons[i];
        return (
          <button key={o} onClick={() => onChange(o)} aria-pressed={value === o} className={`relative z-10 flex items-center justify-center gap-[8px] text-[14.5px] font-semibold transition-colors ${value === o ? "text-white" : "text-ink/80"}`}>
            <I className="size-[16px]" /> {o}
          </button>
        );
      })}
    </div>
  );
}

function TypeTiles({ value, onChange }: { value: PType; onChange: (v: PType) => void }) {
  return (
    <div className="grid grid-cols-3 gap-[8px] sm:grid-cols-5 sm:gap-[10px]">
      {TYPES.map((t) => {
        const on = t.id === value;
        return (
          <button key={t.id} onClick={() => onChange(t.id)} aria-pressed={on} className={`type-tile flex h-[86px] flex-col items-center justify-center gap-[8px] rounded-[14px] border text-[14px] font-semibold transition ${on ? "is-on border-brand-400 bg-brand-50 text-brand-700" : "border-line text-ink hover:border-brand-200"}`}>
            <t.icon className="size-[26px]" strokeWidth={1.6} /> {t.id}
          </button>
        );
      })}
    </div>
  );
}

function Stepper({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="ap-input grid grid-cols-[48px_1fr_48px] items-center">
      <button onClick={() => onChange(Math.max(0, value - 1))} aria-label={`Fewer ${label.toLowerCase()}`} className="grid h-full place-items-center border-r border-line text-ink transition hover:bg-page">
        <Minus className="size-[16px]" />
      </button>
      <span key={value} className="tick-in text-center text-[16px] font-bold text-ink tabular-nums">
        {value}
        {value >= 10 ? "+" : ""}
      </span>
      <button onClick={() => onChange(Math.min(10, value + 1))} aria-label={`More ${label.toLowerCase()}`} className="grid h-full place-items-center border-l border-line text-ink transition hover:bg-page">
        <Plus className="size-[16px]" />
      </button>
    </div>
  );
}

function PriceGuide({ price, range, purpose, society }: { price: number; range: [number, number]; purpose: string; society: string }) {
  const lo = range[0] * 0.85;
  const hi = range[1] * 1.15;
  const pos = price ? Math.min(100, Math.max(0, ((price - lo) / (hi - lo)) * 100)) : 50;
  const shown = useTween(pos, 500);
  const a = ((range[0] - lo) / (hi - lo)) * 100;
  const b = ((range[1] - lo) / (hi - lo)) * 100;
  const verdict = !price ? null : price < range[0] ? ["Below market: expect quick enquiries", "text-verified-dark"] : price > range[1] ? ["Above market: may take longer to sell", "text-[#b45309]"] : ["Fair price for this area", "text-brand-700"];
  const f = (n: number) => `PKR ${purpose === "Sell" ? pkrHeadline(Math.round(n / 100_000) * 100_000).replace(" Crore", " Cr") : Math.round(n / 1000) * 1000 > 0 ? (Math.round(n / 1000) * 1000).toLocaleString("en-IN") : "0"}`;
  return (
    <div className="mt-[14px] rounded-[14px] border border-line px-[16px] pt-[12px] pb-[14px]">
      <div className="flex items-center text-[13.5px]">
        <span className="flex items-center gap-[6px] font-semibold text-ink">
          Price guide for similar homes <Info className="size-[14px] text-muted" />
        </span>
        <span className="ml-auto text-muted">
          Similar homes in {society.replace("Bahria Town ", "")} {purpose === "Sell" ? "sell" : "rent"} for {f(range[0])} – {f(range[1]).replace("PKR ", "")}
        </span>
      </div>
      <div className="relative mt-[34px] h-[6px] rounded-full bg-[#e3eaf3]">
        <span className="absolute top-0 h-full rounded-full bg-[linear-gradient(90deg,#43b3f3,#1875e5)]" style={{ left: `${a}%`, right: `${100 - b}%` }} />
        {price > 0 && (
          <span className="absolute top-1/2" style={{ left: `${shown}%` }}>
            <span className="absolute bottom-[14px] left-1/2 -translate-x-1/2 rounded-[7px] bg-brand-600 px-[8px] py-[3px] text-[12px] font-bold whitespace-nowrap text-white">{f(price)}</span>
            <span className="absolute top-1/2 left-1/2 size-[18px] -translate-1/2 rounded-full border-[3px] border-brand-600 bg-white shadow-soft" />
          </span>
        )}
      </div>
      <div className="relative mt-[8px] h-[18px] text-[12px] text-muted">
        <span className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${a}%` }}>
          {f(range[0])}
        </span>
        <span className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${b}%` }}>
          {f(range[1])}
        </span>
      </div>
      {verdict && <div className={`mt-[2px] text-center text-[12.5px] font-semibold ${verdict[1]}`}>{verdict[0]}</div>}
    </div>
  );
}

function PinMap({ pin, onPin }: { pin: { x: number; y: number } | null; onPin: (p: { x: number; y: number }) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const place = (e: MouseEvent<HTMLDivElement>) => {
    const r = ref.current!.getBoundingClientRect();
    onPin({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };
  const lat = pin ? (33.535 - pin.y * 0.00042).toFixed(5) : null;
  const lng = pin ? (73.091 + pin.x * 0.00051).toFixed(5) : null;
  return (
    <div ref={ref} onClick={place} className="relative h-[240px] sm:h-[330px] cursor-crosshair overflow-hidden rounded-[14px] border border-line" role="button" aria-label="Click the map to place your property pin">
      <Image src="/img/map-bt8.jpg" alt="Bahria Town Phase 8 map" fill sizes="800px" className="object-cover" />
      {!pin && (
        <span className="absolute top-1/2 left-1/2 flex -translate-1/2 items-center gap-[8px] rounded-full bg-white/95 px-[16px] py-[9px] text-[13.5px] font-semibold text-ink shadow-card">
          <MapPin className="size-[16px] text-brand-600" /> Click your plot to drop a pin
        </span>
      )}
      {pin && (
        <>
          <span key={`${pin.x}-${pin.y}`} className="drop-pin" style={{ left: `${pin.x}%`, top: `${pin.y}%` } as CSSProperties}>
            <span className="drop-pin-ring" />
            <MapPin className="drop-pin-icon size-[36px] fill-brand-600 text-white" strokeWidth={1.5} />
          </span>
          <span className="pop-in absolute bottom-[12px] left-[12px] flex items-center gap-[8px] rounded-[10px] bg-white/95 px-[12px] py-[7px] text-[12.5px] text-ink shadow-card backdrop-blur">
            <CheckCircle2 className="size-[15px] text-verified" /> Pin placed · {lat}° N, {lng}° E
            <span className="text-muted">· click again to adjust</span>
          </span>
        </>
      )}
    </div>
  );
}

function PhotoStep({ photos, setPhotos }: { photos: Photo[]; setPhotos: (fn: (p: Photo[]) => Photo[]) => void }) {
  const [over, setOver] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const next = [...files].filter((f) => f.type.startsWith("image/")).slice(0, 30).map((f, i) => ({ id: `${Date.now()}-${i}`, src: URL.createObjectURL(f), local: true }));
    setPhotos((p) => [...p, ...next].slice(0, 30));
  };
  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setOver(false);
    addFiles(e.dataTransfer.files);
  };
  const reorder = (to: number) => {
    if (dragIdx === null || dragIdx === to) return;
    setPhotos((p) => {
      const n = [...p];
      const [m] = n.splice(dragIdx, 1);
      n.splice(to, 0, m);
      return n;
    });
    setDragIdx(to);
  };

  return (
    <>
      <div
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes("Files")) {
            e.preventDefault();
            setOver(true);
          }
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        onClick={() => input.current?.click()}
        className={`dropzone mt-[18px] flex cursor-pointer flex-col items-center rounded-[16px] border-2 border-dashed px-[20px] py-[26px] text-center transition ${over ? "is-over border-brand-500 bg-brand-50" : "border-[#bcd3ef] bg-[#f8fbff] hover:border-brand-400"}`}
      >
        <UploadCloud className="dz-icon size-[34px] text-brand-600" strokeWidth={1.6} />
        <div className="mt-[8px] text-[16px] font-bold text-ink">Drag &amp; drop photos here</div>
        <div className="text-[13.5px] text-muted">or click to browse from your computer</div>
        <div className="mt-[8px] text-[12px] text-muted">JPG, PNG or WEBP · Max 10 MB each · Up to 30 photos</div>
        <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => addFiles(e.target.files)} />
      </div>
      {!photos.length && (
        <button onClick={() => setPhotos(() => SAMPLE_PHOTOS.slice(0, 6).map((src, i) => ({ id: `s${i}`, src })))} className="mx-auto mt-[12px] flex items-center gap-[6px] text-[13.5px] font-semibold text-brand-600 hover:underline">
          <ImagePlus className="size-[15px]" /> No photos handy? Use sample photos to try it
        </button>
      )}
      {photos.length > 0 && (
        <>
          <div className="mt-[14px] flex items-center text-[13px] text-muted">
            <span>
              <b className="text-ink">{photos.length}</b> / 30 photos · drag to reorder, the first photo is your cover
            </span>
            {photos.length < 8 && (
              <button onClick={() => setPhotos((p) => [...p, ...SAMPLE_PHOTOS.filter((s) => !p.some((x) => x.src === s)).slice(0, 8 - p.length).map((src, i) => ({ id: `a${Date.now()}${i}`, src }))])} className="ml-auto font-semibold text-brand-600 hover:underline">
                Add {8 - photos.length} more for +15 points
              </button>
            )}
          </div>
          <div className="mt-[10px] grid grid-cols-3 gap-[8px] sm:grid-cols-4 sm:gap-[10px]">
            {photos.map((p, i) => (
              <div
                key={p.id}
                draggable
                onDragStart={() => setDragIdx(i)}
                onDragEnter={() => reorder(i)}
                onDragOver={(e) => e.preventDefault()}
                onDragEnd={() => setDragIdx(null)}
                className={`photo-thumb group relative h-[86px] cursor-grab sm:h-[110px] overflow-hidden rounded-[12px] ${dragIdx === i ? "is-dragging" : ""}`}
              >
                {p.local ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.src} alt="" className="size-full object-cover" />
                ) : (
                  <Image src={p.src} alt="" fill sizes="200px" className="object-cover" />
                )}
                {i === 0 && <span className="absolute top-[8px] left-[8px] rounded-full bg-brand-600 px-[9px] py-[2px] text-[11.5px] font-bold text-white">Cover</span>}
                <span className="absolute top-[8px] right-[8px] grid size-[26px] place-items-center rounded-[7px] bg-white/90 text-ink">
                  <GripVertical className="size-[14px]" />
                </span>
                <button onClick={() => setPhotos((ps) => ps.filter((x) => x.id !== p.id))} aria-label="Remove photo" className="absolute right-[8px] bottom-[8px] grid size-[26px] place-items-center rounded-full bg-black/55 text-white opacity-0 transition group-hover:opacity-100">
                  <X className="size-[14px]" />
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}

function Preview({ title, priceN, purpose, society, city, block, beds, baths, areaText, cover, live }: { title: string; priceN: number; purpose: string; society: string; city: string; block: string; beds: number; baths: number; areaText: string; cover?: string; live: boolean }) {
  return (
    <div className={`card overflow-hidden p-[16px] ${live ? "preview--live" : ""}`}>
      <div className="flex items-start gap-[12px]">
        <Eye className="mt-[3px] size-[22px] text-brand-600" />
        <div>
          <h2 className="text-[19px] font-bold text-ink">{live ? "Your listing is live" : "Live listing preview"}</h2>
          <p className="text-[12.5px] text-muted">See how your property will appear on Zamulk.</p>
        </div>
      </div>
      <div className="mt-[14px] overflow-hidden rounded-[14px] border border-line">
        <div className="relative h-[220px] bg-[linear-gradient(135deg,#e8f1fd,#f5f9ff)]">
          {cover ? (
            cover.startsWith("blob:") ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={cover} src={cover} alt="" className="tick-in size-full object-cover" />
            ) : (
              <Image key={cover} src={cover} alt="" fill sizes="440px" className="tick-in object-cover" />
            )
          ) : (
            <div className="grid h-full place-items-center text-center text-[13px] text-muted">
              <span>
                <Camera className="mx-auto mb-[6px] size-[28px] text-brand-400" strokeWidth={1.5} />
                Your cover photo appears here
              </span>
            </div>
          )}
          <span className="absolute top-[12px] right-[12px] grid size-[34px] place-items-center rounded-full bg-white/90 text-ink">
            <Heart className="size-[17px]" />
          </span>
          <span className="fresh-badge fresh-badge--new absolute bottom-[12px] left-[12px]">Verified · Confirmed just now</span>
        </div>
        <div className="p-[14px]">
          <div key={priceN} className="tick-in font-display text-[24px] font-extrabold text-ink">
            {priceN ? (
              <>
                PKR {pkrHeadline(priceN)}
                {purpose === "Rent" && <span className="text-[14px] font-semibold text-muted"> / month</span>}
              </>
            ) : (
              <span className="text-ink/30">PKR —</span>
            )}
          </div>
          <div key={title} className="tick-in mt-[2px] text-[15.5px] leading-snug font-bold text-ink">
            {title}
          </div>
          <div className="mt-[4px] flex items-center gap-[5px] text-[13px] text-muted">
            <MapPin className="size-[14px]" /> {block}, {society}, {city}
          </div>
          <div className="mt-[10px] flex gap-[16px] border-t border-line pt-[10px] text-[13px] text-ink">
            {beds > 0 && (
              <span className="flex items-center gap-[5px]">
                <BedDouble className="size-[15px] text-muted" /> {beds} Beds
              </span>
            )}
            {baths > 0 && (
              <span className="flex items-center gap-[5px]">
                <Bath className="size-[15px] text-muted" /> {baths} Baths
              </span>
            )}
            {areaText && (
              <span className="flex items-center gap-[5px]">
                <Maximize className="size-[14px] text-muted" /> {areaText}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Quality({ score, checks, onFix }: { score: number; checks: { label: string; pts: number; done: boolean; step: number }[]; onFix: (step: number) => void }) {
  const v = useTween(score, 700);
  const color = score >= 90 ? "#16a34a" : score >= 60 ? "#1875e5" : "#f59e0b";
  return (
    <div className="card p-[16px]">
      <div className="flex items-center gap-[10px]">
        <ClipboardCheck className="size-[21px] text-brand-600" />
        <h2 className="text-[19px] font-bold text-ink">Listing quality score</h2>
      </div>
      <div className="mt-[12px] flex items-center gap-[18px]">
        <div className="relative size-[118px] shrink-0">
          <svg viewBox="0 0 42 42" className="size-full -rotate-90">
            <circle cx="21" cy="21" r="17" fill="none" stroke="#e6eef8" strokeWidth="3.6" />
            <circle cx="21" cy="21" r="17" fill="none" stroke={color} strokeWidth="3.6" strokeLinecap="round" pathLength={100} strokeDasharray={`${v} 100`} className="transition-[stroke] duration-500" />
          </svg>
          <span className="absolute inset-0 grid place-items-center">
            <span className="font-display text-[28px] font-extrabold text-ink tabular-nums">
              {Math.round(v)}
              <span className="text-[14px] font-semibold text-muted">/100</span>
            </span>
          </span>
        </div>
        <ul className="flex-1 space-y-[7px]">
          {checks.map((c) => (
            <li key={c.label}>
              <button onClick={() => onFix(c.step)} className="flex w-full items-center gap-[8px] text-left text-[13.5px] text-ink hover:text-brand-700">
                {c.done ? <CheckCircle2 key="d" className="pop-in size-[17px] shrink-0 text-verified" /> : <Circle className="size-[17px] shrink-0 text-[#b9c6d6]" />}
                <span className={c.done ? "" : "underline decoration-dotted decoration-[#b9c6d6] underline-offset-4"}>{c.label}</span>
                <span className={`ml-auto font-bold ${c.done ? "text-verified-dark" : "text-muted"}`}>+{c.pts}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className={`mt-[14px] flex items-center gap-[10px] rounded-[12px] px-[14px] py-[10px] text-[13.5px] font-semibold transition-colors duration-500 ${score >= 90 ? "bg-[#e7f7ee] text-verified-dark" : "bg-[#eef5fe] text-brand-700"}`}>
        <TrendingUp className="size-[18px] shrink-0" />
        {score >= 90 ? "Excellent. Your listing qualifies for the “Top quality” boost." : "Listings with a quality score above 80 get 3× more enquiries."}
      </div>
    </div>
  );
}

function Published({ title, onAnother }: { title: string; onAnother: () => void }) {
  return (
    <div className="wizard-step py-[40px] text-center">
      <div className="relative mx-auto grid size-[96px] place-items-center">
        {Array.from({ length: 8 }, (_, i) => (
          <span key={i} className="burst-ray" style={{ rotate: `${i * 45}deg` }} />
        ))}
        <span className="success-check grid size-[72px] place-items-center rounded-full bg-verified text-white shadow-[0_12px_30px_-10px_rgb(22_163_74/0.7)]">
          <Check className="size-[38px]" strokeWidth={3} />
        </span>
      </div>
      <h2 className="font-display mt-[20px] text-[22px] font-extrabold text-ink sm:text-[28px]">Your listing is live!</h2>
      <p className="mx-auto mt-[6px] max-w-[460px] text-[15px] text-muted">
        “{title}” is now on Zamulk with a <b className="text-verified-dark">Verified · Confirmed just now</b> badge. We’ll remind you on WhatsApp to re-confirm it every 7 days.
      </p>
      <div className="mt-[22px] flex justify-center gap-[12px]">
        <Link href={listings[0].path} className="btn-primary flex h-[46px] items-center gap-[8px] rounded-[12px] px-[22px] text-[15px] font-semibold">
          View listing <ArrowRight className="size-[16px]" />
        </Link>
        <button onClick={onAnother} className="flex h-[46px] items-center gap-[8px] rounded-[12px] border border-line px-[20px] text-[15px] font-semibold text-ink transition hover:border-brand-400">
          <Plus className="size-[16px]" /> List another property
        </button>
      </div>
    </div>
  );
}
