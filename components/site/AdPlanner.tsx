"use client";

import { Check, MessageSquareText, Users } from "lucide-react";
import { useState } from "react";
import { useTween } from "../ui/useTween";

const SURFACES = ["Home", "Property listings", "Agents", "Projects", "Vision360", "Maps"] as const;
const SLOTS = [
  { id: "header", label: "Header banner", base: 180_000 },
  { id: "mid", label: "Mid-page banner", base: 120_000 },
  { id: "card", label: "Business card", base: 45_000 },
  { id: "sponsor", label: "Sponsored listing", base: 65_000 },
  { id: "footer", label: "Footer banner", base: 55_000 },
] as const;
const SURFACE_X: Record<(typeof SURFACES)[number], number> = { Home: 1.4, "Property listings": 1.2, Agents: 0.8, Projects: 1, Vision360: 0.6, Maps: 0.7 };
const REACH: Record<(typeof SURFACES)[number], number> = { Home: 1_200_000, "Property listings": 2_400_000, Agents: 420_000, Projects: 610_000, Vision360: 180_000, Maps: 260_000 };

const fmt = (n: number) => n.toLocaleString("en-PK");

export function AdPlanner() {
  const [surface, setSurface] = useState<(typeof SURFACES)[number]>("Home");
  const [slot, setSlot] = useState<(typeof SLOTS)[number]["id"]>("header");
  const s = SLOTS.find((x) => x.id === slot)!;
  const price = Math.round((s.base * SURFACE_X[surface]) / 1000) * 1000;
  const reach = REACH[surface] * (slot === "header" ? 1 : slot === "mid" ? 0.8 : slot === "footer" ? 0.45 : 0.6);
  const p = useTween(price, 600);
  const r = useTween(reach, 600);
  const hot = (id: string) => (slot === id ? "border-brand-500 bg-brand-500/15 shadow-[0_0_0_4px_rgb(24_117_229/0.14)]" : "border-dashed border-[#c9d6e8] bg-[#f4f7fb]");

  return (
    <div className="card grid grid-cols-1 overflow-hidden lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="p-[20px] sm:p-[26px]">
        <div className="text-[12.5px] font-semibold text-muted">1 · Where should your ad appear?</div>
        <div className="mt-[10px] flex flex-wrap gap-[8px]">
          {SURFACES.map((x) => (
            <button key={x} onClick={() => setSurface(x)} aria-pressed={surface === x} className={`h-[36px] rounded-full border px-[14px] text-[13px] font-semibold transition ${surface === x ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-white text-ink hover:border-brand-300"}`}>
              {x}
            </button>
          ))}
        </div>
        <div className="mt-[20px] text-[12.5px] font-semibold text-muted">2 · Choose a placement</div>
        <div className="mt-[10px] grid grid-cols-1 gap-[8px] sm:grid-cols-2">
          {SLOTS.map((x) => (
            <button key={x.id} onClick={() => setSlot(x.id)} aria-pressed={slot === x.id} className={`flex h-[46px] items-center gap-[10px] rounded-[12px] border px-[14px] text-left text-[14px] font-semibold transition ${slot === x.id ? "border-brand-500 bg-brand-50 text-brand-700" : "border-line bg-white text-ink hover:border-brand-300"}`}>
              <span className={`grid size-[18px] place-items-center rounded-full border ${slot === x.id ? "border-brand-600 bg-brand-600 text-white" : "border-[#c5d1e0]"}`}>{slot === x.id && <Check className="size-[12px]" strokeWidth={3} />}</span>
              {x.label}
            </button>
          ))}
        </div>
        <div className="mt-[22px] grid grid-cols-2 gap-[10px]">
          <div className="rounded-[14px] bg-page p-[14px]">
            <div className="text-[12px] font-semibold text-muted">Monthly price</div>
            <div className="font-display mt-[2px] text-[21px] font-extrabold text-ink tabular-nums">PKR {fmt(Math.round(p))}</div>
          </div>
          <div className="rounded-[14px] bg-page p-[14px]">
            <div className="text-[12px] font-semibold text-muted">Est. monthly impressions</div>
            <div className="font-display mt-[2px] text-[21px] font-extrabold text-ink tabular-nums">{fmt(Math.round(r / 1000) * 1000)}</div>
          </div>
        </div>
        <a href="#enquire" className="btn-primary mt-[16px] flex h-[48px] items-center justify-center rounded-[12px] text-[15px] font-semibold">
          Book this placement
        </a>
      </div>

      {/* live wireframe of the chosen page with the slot highlighted */}
      <div className="relative bg-[linear-gradient(160deg,#eef5ff,#f8fbff)] p-[20px] sm:p-[26px]" aria-hidden>
        <div className="mx-auto max-w-[420px] rounded-[16px] border border-line bg-white p-[12px] shadow-[0_24px_50px_-28px_rgb(15_42_82/0.45)]">
          <div className="flex items-center gap-[6px]">
            <span className="size-[8px] rounded-full bg-[#ff6159]" />
            <span className="size-[8px] rounded-full bg-[#ffbd2e]" />
            <span className="size-[8px] rounded-full bg-[#28c941]" />
            <span className="ml-[8px] h-[14px] flex-1 rounded-full bg-page text-center text-[9px] leading-[14px] text-muted">zamulk.com · {surface}</span>
          </div>
          <div className={`mt-[10px] grid h-[44px] place-items-center rounded-[8px] border text-[11px] font-bold text-brand-700 transition-all duration-500 ${hot("header")}`}>{slot === "header" ? "Your banner here" : ""}</div>
          <div className="mt-[8px] grid grid-cols-3 gap-[6px]">
            {[0, 1, 2].map((i) => (
              <div key={i} className={`h-[62px] rounded-[8px] border transition-all duration-500 ${i === 1 && slot === "sponsor" ? hot("sponsor") : "border-line bg-[#f7f9fc]"}`}>
                {i === 1 && slot === "sponsor" && <div className="pt-[22px] text-center text-[10px] font-bold text-brand-700">Sponsored</div>}
              </div>
            ))}
          </div>
          <div className={`mt-[8px] grid h-[52px] place-items-center rounded-[8px] border text-[11px] font-bold text-brand-700 transition-all duration-500 ${hot("mid")}`}>{slot === "mid" ? "Mid-page banner" : ""}</div>
          <div className="mt-[8px] grid grid-cols-[1fr_96px] gap-[6px]">
            <div className="space-y-[6px]">
              <div className="h-[10px] w-[80%] rounded-full bg-page" />
              <div className="h-[10px] w-[60%] rounded-full bg-page" />
              <div className="h-[10px] w-[70%] rounded-full bg-page" />
            </div>
            <div className={`grid h-[60px] place-items-center rounded-[8px] border text-[10px] font-bold text-brand-700 transition-all duration-500 ${hot("card")}`}>{slot === "card" ? "Business card" : ""}</div>
          </div>
          <div className={`mt-[8px] grid h-[34px] place-items-center rounded-[8px] border text-[11px] font-bold text-brand-700 transition-all duration-500 ${hot("footer")}`}>{slot === "footer" ? "Footer banner" : ""}</div>
        </div>
      </div>
    </div>
  );
}

const CITIES = ["Islamabad", "Rawalpindi", "Lahore", "Karachi", "Faisalabad", "Multan"];
const AUD = { Buyers: 0.46, Owners: 0.22, Agents: 0.12, Overseas: 0.2 };

export function SmsPlanner() {
  const [cities, setCities] = useState<string[]>(["Islamabad", "Rawalpindi"]);
  const [aud, setAud] = useState<keyof typeof AUD>("Buyers");
  const [qty, setQty] = useState(25_000);
  const available = Math.round(cities.length * 210_000 * AUD[aud]);
  const sends = Math.min(qty, available);
  const cost = sends * 1.6;
  const c = useTween(cost, 500);

  return (
    <div className="card grid grid-cols-1 gap-[20px] p-[20px] sm:p-[26px] lg:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        <div className="text-[12.5px] font-semibold text-muted">Cities</div>
        <div className="mt-[8px] flex flex-wrap gap-[8px]">
          {CITIES.map((x) => {
            const on = cities.includes(x);
            return (
              <button key={x} onClick={() => setCities(on ? cities.filter((y) => y !== x) : [...cities, x])} aria-pressed={on} className={`h-[34px] rounded-full border px-[13px] text-[13px] font-semibold transition ${on ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-white text-ink hover:border-brand-300"}`}>
                {x}
              </button>
            );
          })}
        </div>
        <div className="mt-[16px] text-[12.5px] font-semibold text-muted">Audience</div>
        <div className="mt-[8px] flex flex-wrap gap-[8px]">
          {(Object.keys(AUD) as (keyof typeof AUD)[]).map((x) => (
            <button key={x} onClick={() => setAud(x)} aria-pressed={aud === x} className={`h-[34px] rounded-full border px-[13px] text-[13px] font-semibold transition ${aud === x ? "border-brand-600 bg-brand-50 text-brand-700" : "border-line bg-white text-ink hover:border-brand-300"}`}>
              {x}
            </button>
          ))}
        </div>
        <label className="mt-[18px] block text-[12.5px] font-semibold text-muted">
          Messages to send: <b className="text-ink tabular-nums">{fmt(qty)}</b>
          <input type="range" min={5000} max={200000} step={5000} value={qty} onChange={(e) => setQty(+e.target.value)} className="mt-[10px] w-full accent-[var(--color-brand-600)]" />
        </label>
      </div>
      <div className="rounded-[16px] bg-[linear-gradient(160deg,#0f2a5a,#1765c9)] p-[18px] text-white">
        <MessageSquareText className="size-[22px] opacity-80" />
        <div className="mt-[10px] text-[12.5px] text-white/75">Estimated campaign cost</div>
        <div className="font-display text-[28px] font-extrabold tabular-nums">PKR {fmt(Math.round(c))}</div>
        <div className="mt-[10px] flex items-center gap-[8px] text-[13px] text-white/85">
          <Users className="size-[15px]" /> {fmt(available)} opted-in {aud.toLowerCase()} available
        </div>
        {qty > available && <div className="mt-[8px] rounded-[10px] bg-white/12 px-[10px] py-[8px] text-[12px]">Capped at the available audience. Add cities to reach more people.</div>}
        <p className="mt-[12px] text-[11.5px] leading-relaxed text-white/65">Sent only to people who opted in to property offers. Masked sender ID, delivery report included.</p>
      </div>
    </div>
  );
}
