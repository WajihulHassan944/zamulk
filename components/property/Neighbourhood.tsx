"use client";

import Image from "next/image";
import { BookOpen, Car, Footprints, Home, Hospital, Landmark, MapPin, ShoppingBag, Trees, Briefcase } from "lucide-react";
import { useMemo, useState, type ComponentType } from "react";
import { Dropdown } from "../ui/Dropdown";
import { useTween } from "../ui/useTween";

type Place = { name: string; mins: number; km: string; mode: "walk" | "drive"; x: number; y: number };
type Cat = { id: string; label: string; icon: ComponentType<{ className?: string; strokeWidth?: number }>; tint: string; places: Place[] };

const CATS: Cat[] = [
  {
    id: "mosque", label: "Mosque", icon: Landmark, tint: "#1f9d55",
    places: [
      { name: "Grand Mosque, Bahria Town", mins: 4, km: "300 m", mode: "walk", x: 36, y: 34 },
      { name: "Masjid Ayesha, Sector E", mins: 9, km: "750 m", mode: "walk", x: 70, y: 64 },
      { name: "Jamia Masjid, Usman Block", mins: 14, km: "1.1 km", mode: "walk", x: 22, y: 74 },
    ],
  },
  {
    id: "schools", label: "Schools", icon: BookOpen, tint: "#1875e5",
    places: [
      { name: "Roots International School", mins: 8, km: "3.8 km", mode: "drive", x: 27, y: 46 },
      { name: "Beaconhouse, Phase 8", mins: 6, km: "2.4 km", mode: "drive", x: 74, y: 30 },
      { name: "The City School, Safari Valley", mins: 11, km: "4.6 km", mode: "drive", x: 82, y: 78 },
    ],
  },
  {
    id: "hospitals", label: "Hospitals", icon: Hospital, tint: "#e5484d",
    places: [
      { name: "Bahria International Hospital", mins: 7, km: "3.1 km", mode: "drive", x: 70, y: 58 },
      { name: "Pulse Medical Centre", mins: 9, km: "650 m", mode: "walk", x: 40, y: 70 },
    ],
  },
  {
    id: "markets", label: "Markets", icon: ShoppingBag, tint: "#f08c00",
    places: [
      { name: "Imtiaz Mart (Phase 8)", mins: 11, km: "5.2 km", mode: "drive", x: 26, y: 62 },
      { name: "Spring North Commercial", mins: 7, km: "550 m", mode: "walk", x: 62, y: 38 },
      { name: "Business District", mins: 9, km: "3.9 km", mode: "drive", x: 80, y: 46 },
    ],
  },
  {
    id: "parks", label: "Parks", icon: Trees, tint: "#2f9e44",
    places: [
      { name: "Civic Park", mins: 6, km: "450 m", mode: "walk", x: 58, y: 70 },
      { name: "Sector F Family Park", mins: 3, km: "220 m", mode: "walk", x: 44, y: 40 },
      { name: "Lake View Trail", mins: 13, km: "1 km", mode: "walk", x: 78, y: 22 },
    ],
  },
];

const OFFICES = [
  { value: "blue", label: "Blue Area, Islamabad", base: 32 },
  { value: "saddar", label: "Saddar, Rawalpindi", base: 26 },
  { value: "airport", label: "Islamabad Airport", base: 24 },
  { value: "i8", label: "I-8 Markaz, Islamabad", base: 29 },
] as const;

/** "Life around this home": walking rings, category tabs that drop places onto the map, and a live commute estimate. */
export function Neighbourhood({ block, society }: { block: string; society: string }) {
  const [cat, setCat] = useState("mosque");
  const [hot, setHot] = useState<string | null>(null);
  const [office, setOffice] = useState<(typeof OFFICES)[number]["value"]>("blue");
  const [leave, setLeave] = useState(8.5); // hours, 7:00 – 11:00
  const tabs = [...CATS.map((c) => ({ id: c.id, label: c.label, icon: c.icon })), { id: "commute", label: "Commute", icon: Car }];
  const active = CATS.find((c) => c.id === cat);

  // Rush hour peaks at 8:30; the estimate eases off either side.
  const base = OFFICES.find((o) => o.value === office)!.base;
  const commute = useMemo(() => Math.round(base * (1 + 0.45 * Math.exp(-Math.pow((leave - 8.5) / 0.75, 2)) - 0.1)), [base, leave]);
  const shownCommute = useTween(commute, 450);
  const leaveLabel = `${Math.floor(leave)}:${leave % 1 ? "30" : "00"} AM`;

  return (
    <section data-reveal className="nb">
      <h2 className="font-display text-[19px] font-bold text-ink lg:text-[22px]">Life around this home</h2>
      <p className="mt-[3px] text-[14px] text-muted">Explore what’s nearby and how far it is from this property.</p>

      <div className="card mt-[14px] overflow-hidden">
        <div role="tablist" aria-label="Nearby places" className="swipe-row flex gap-[4px] overflow-x-auto border-b border-line px-[12px] py-[10px]">
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={cat === t.id}
              onClick={() => setCat(t.id)}
              className={`flex h-[36px] flex-1 shrink-0 items-center justify-center gap-[7px] rounded-[9px] px-[12px] whitespace-nowrap text-[13.5px] font-semibold transition-colors duration-300 ${cat === t.id ? "bg-brand-600 text-white shadow-[0_6px_14px_-8px_rgb(24_117_229/0.9)]" : "text-ink/80 hover:bg-page"}`}
            >
              <t.icon className="size-[16px]" strokeWidth={2} />
              {t.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1.25fr_1fr]">
          <div className="nb-map relative h-[240px] overflow-hidden md:h-[330px]">
            <Image src="/img/map-bt8.jpg" alt="" fill sizes="460px" className="scale-[1.6] object-cover object-[40%_40%]" />
            <span className="absolute inset-0 bg-white/20" />
            <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
              {[42, 30, 17].map((r, i) => (
                <circle key={r} cx="50" cy="52" r={r} className="nb-ring" style={{ animationDelay: `${0.1 + (2 - i) * 0.12}s` }} />
              ))}
              {cat === "commute" && <path d="M50 52 C 58 40, 66 30, 74 22 S 92 6, 104 -2" className="nb-route" />}
            </svg>
            {[
              ["15 min", 52 - 42],
              ["10 min", 52 - 30],
              ["5 min", 52 - 17],
            ].map(([t, top]) => (
              <span key={t} className="nb-ring-tag" style={{ top: `${top}%` }}>
                {t}
              </span>
            ))}

            <div className="nb-home absolute top-[52%] left-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
              <span className="grid size-[40px] place-items-center rounded-full bg-brand-600 text-white shadow-[0_0_0_6px_rgb(255_255_255),0_10px_24px_-6px_rgb(24_117_229/0.8)]">
                <Home className="size-[19px]" strokeWidth={2.2} />
              </span>
              <span className="mt-[8px] rounded-[7px] bg-white/90 px-[8px] py-[2px] text-center text-[11.5px] leading-tight font-semibold text-ink shadow-soft">
                {block}
                <span className="block text-[10.5px] font-normal text-muted">{society}</span>
              </span>
            </div>

            {active?.places.map((p, i) => (
              <button
                key={cat + p.name}
                onMouseEnter={() => setHot(p.name)}
                onMouseLeave={() => setHot(null)}
                onFocus={() => setHot(p.name)}
                onBlur={() => setHot(null)}
                aria-label={`${p.name}, ${p.mins} min ${p.mode}`}
                className={`nb-pin ${hot === p.name ? "is-hot" : ""}`}
                style={{ left: `${p.x}%`, top: `${p.y}%`, background: active.tint, animationDelay: `${120 + i * 110}ms` }}
              >
                <active.icon className="size-[15px] text-white" strokeWidth={2.2} />
              </button>
            ))}
          </div>

          <div className="border-l border-line p-[14px]">
            {active ? (
              <ul key={cat} className="space-y-[8px]">
                {active.places.map((p, i) => (
                  <li
                    key={p.name}
                    onMouseEnter={() => setHot(p.name)}
                    onMouseLeave={() => setHot(null)}
                    className={`nb-row flex items-center gap-[12px] rounded-[11px] border px-[12px] py-[10px] transition ${hot === p.name ? "border-brand-200 bg-brand-50/60" : "border-line bg-white"}`}
                    style={{ animationDelay: `${80 + i * 90}ms` }}
                  >
                    <span className="grid size-[34px] shrink-0 place-items-center rounded-[10px]" style={{ background: `${active.tint}18`, color: active.tint }}>
                      <active.icon className="size-[17px]" strokeWidth={2} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13.5px] font-semibold text-ink">{p.name}</div>
                      <div className="mt-[1px] flex items-center gap-[5px] text-[12.5px] text-muted">
                        {p.mode === "walk" ? <Footprints className="size-[13px]" /> : <Car className="size-[13px]" />}
                        {p.mins} min {p.mode} · {p.km}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div key="commute" className="nb-row">
                <div className="flex items-center gap-[10px]">
                  <span className="grid size-[34px] place-items-center rounded-[10px] bg-brand-50 text-brand-600">
                    <Briefcase className="size-[17px]" />
                  </span>
                  <span className="text-[13.5px] font-semibold text-ink">Your office</span>
                </div>
                <Dropdown value={office} options={OFFICES} onChange={setOffice} icon={<MapPin className="size-[15px]" />} className="mt-[10px]" />
                <div className="mt-[16px] flex items-end justify-between">
                  <span className="text-[12.5px] text-muted">Leave home at</span>
                  <span className="text-[13px] font-semibold text-ink tabular-nums">{leaveLabel}</span>
                </div>
                <input
                  type="range"
                  min={7}
                  max={11}
                  step={0.5}
                  value={leave}
                  onChange={(e) => setLeave(+e.target.value)}
                  aria-label="Departure time"
                  className="range-blue mt-[6px] w-full"
                  style={{ "--p": `${((leave - 7) / 4) * 100}%` } as React.CSSProperties}
                />
                <div className="mt-[16px] rounded-[12px] bg-[linear-gradient(135deg,#f1f8ff,#e6f1fe)] px-[16px] py-[14px]">
                  <div className="text-[12.5px] text-muted">Estimated drive</div>
                  <div className="font-display text-[30px] leading-none font-extrabold text-brand-700 tabular-nums">
                    {Math.round(shownCommute)} <span className="text-[15px] font-bold">min</span>
                  </div>
                  <div className={`mt-[6px] text-[12px] font-semibold ${commute > base ? "text-[#c2410c]" : "text-verified"}`}>
                    {commute > base * 1.15 ? "Peak traffic on Expressway" : commute > base ? "Moderate traffic" : "Clear roads"}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
