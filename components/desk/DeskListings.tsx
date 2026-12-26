"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Camera, Check, Eye, FileText, Heart, ImageIcon, MessageCircle, RefreshCw, Rocket, Sparkles, Star, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Card, Status } from "../dash/kit";
import { useAccount } from "@/lib/account";
import { fmtShort, type RegItem } from "@/lib/desk";
import { formatPKR } from "@/lib/listings";
import { useTween } from "../ui/useTween";
import { useDesk } from "./store";

const SLOTS = 3;
/** Deterministic demo stats per listing. */
function stats(r: RegItem) {
  const seed = [...r.id].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7) % 1000;
  const views = 180 + (seed % 9) * 64 + (r.price > 30_000_000 ? 240 : 0);
  const days = Array.from({ length: 14 }, (_, i) => Math.round((views / 14) * (0.55 + (((seed * (i + 3)) % 17) / 17) * 0.9 + i * 0.03)));
  return { views, saves: Math.round(views * 0.09), enquiries: Math.round(views * 0.035) + 2, days, photos: 6 + (seed % 9), desc: seed % 3 !== 0 };
}

export function DeskListings() {
  const { register, togglePublish, toast } = useDesk();
  const added = useAccount().listings;
  const live = register.filter((r) => r.published);
  const [featured, setFeatured] = useState<string[]>(["P-1043", "P-1046"]);
  const [sel, setSel] = useState(live[0]?.id ?? "");
  /* below xl the panel is a bottom sheet: only open it on a tap */
  const [sheet, setSheet] = useState(false);
  const [fixed, setFixed] = useState<Record<string, string[]>>({});
  const [bumped, setBumped] = useState<string[]>([]);
  const r = live.find((x) => x.id === sel) ?? live[0];
  const all = useMemo(() => Object.fromEntries(register.map((x) => [x.id, stats(x)])), [register]);
  const totals = live.reduce((a, x) => ({ views: a.views + all[x.id].views * (featured.includes(x.id) ? 3 : 1), enquiries: a.enquiries + all[x.id].enquiries }), { views: 0, enquiries: 0 });

  const toggleFeature = (id: string) => {
    if (featured.includes(id)) {
      setFeatured(featured.filter((x) => x !== id));
      toast("Removed from featured · slot freed");
    } else if (featured.length >= SLOTS) toast(`All ${SLOTS} featured slots in use · un-feature one or upgrade to Agency Pro`, "info");
    else {
      setFeatured([...featured, id]);
      toast("Featured · shown at the top of search for 7 days");
    }
  };

  return (
    <div className="desk-page">
      <div className="flex items-center gap-[14px]">
        <ImageIcon className="size-[34px] text-brand-600" strokeWidth={1.6} />
        <div>
          <h1 className="text-[26px] font-bold text-ink">Listings on Zamulk</h1>
          <p className="text-[14px] text-muted">
            {live.length} live with a Verified badge · <b className="font-semibold text-ink">{totals.views.toLocaleString("en-IN")} views</b> and {totals.enquiries} enquiries in 14 days
          </p>
        </div>
        <div className="ml-auto flex items-center gap-[10px] rounded-[12px] border border-line bg-white px-[14px] py-[8px]">
          <Star className="size-[17px] fill-[#f59e0b] text-[#f59e0b]" />
          <span className="text-[13px] font-semibold text-ink">Featured slots</span>
          <span className="flex gap-[4px]">
            {Array.from({ length: SLOTS }, (_, i) => (
              <span key={i} className={`h-[8px] w-[22px] rounded-full transition-colors duration-300 ${i < featured.length ? "bg-[#f59e0b]" : "bg-[#e7edf5]"}`} />
            ))}
          </span>
          <span className="text-[12.5px] text-muted tabular-nums">
            {featured.length}/{SLOTS}
          </span>
        </div>
      </div>
      {added.length > 0 && (
        <Card title="Added by you" className="mt-[16px]">
          <ul>
            {added.map((l) => (
              <li key={l.id} className="flex items-center gap-[14px] border-t border-line py-[12px] first:border-0 first:pt-0 last:pb-0">
                <span className="relative h-[52px] w-[72px] shrink-0 overflow-hidden rounded-[10px] bg-page">
                  <Image src={l.img} alt="" fill sizes="72px" unoptimized={l.img.startsWith("data:")} className="object-cover" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14.5px] font-semibold text-ink">{l.title}, {formatPKR(l.price)}</span>
                  <span className="block truncate text-[13px] text-muted">{l.place}</span>
                </span>
                <Status>{l.status}</Status>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="mt-[14px] grid grid-cols-1 items-start gap-[14px] sm:mt-[16px] xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="grid grid-cols-1 gap-[12px] sm:grid-cols-2 xl:grid-cols-3">
          {live.map((x, i) => {
            const s = all[x.id];
            const f = featured.includes(x.id);
            return (
              <article key={x.id} onClick={() => {
                setSel(x.id);
                setSheet(true);
              }} className={`desk-card tour-row group cursor-pointer overflow-hidden transition hover:-translate-y-[2px] ${sel === x.id ? "ring-2 ring-brand-500" : ""}`} style={{ animationDelay: `${i * 35}ms` }}>
                <div className="relative h-[130px]">
                  <Image src={x.img} alt="" fill sizes="300px" className="object-cover transition duration-500 group-hover:scale-[1.04]" />
                  <span className="absolute top-[8px] left-[8px] flex items-center gap-[4px] rounded-[7px] bg-white/95 px-[7px] py-[2px] text-[11px] font-bold text-verified-dark">
                    <Check className="size-[11px]" strokeWidth={3.5} /> Verified
                  </span>
                  {f && (
                    <span className="pop-in absolute top-[8px] right-[8px] flex items-center gap-[4px] rounded-[7px] bg-[#f59e0b] px-[7px] py-[2px] text-[11px] font-bold text-white">
                      <Star className="size-[11px] fill-white" /> Featured
                    </span>
                  )}
                  {bumped.includes(x.id) && <span className="pop-in absolute bottom-[8px] left-[8px] rounded-[7px] bg-brand-600 px-[7px] py-[2px] text-[11px] font-bold text-white">Refreshed · top of list</span>}
                </div>
                <div className="p-[11px]">
                  <div className="text-[15px] font-bold text-ink">
                    PKR {fmtShort(x.price)}
                    {x.purpose === "Rent" && <span className="text-[12px] font-semibold text-muted">/mo</span>}
                  </div>
                  <div className="truncate text-[13px] font-semibold text-ink">{x.name}</div>
                  <div className="truncate text-[12px] text-muted">
                    {x.sector}, {x.phase}
                  </div>
                  <div className="mt-[8px] flex items-center gap-[10px] text-[12px] text-ink/75 tabular-nums">
                    <span className="flex items-center gap-[3px]">
                      <Eye className="size-[13px]" /> {(s.views * (f ? 3 : 1)).toLocaleString("en-IN")}
                    </span>
                    <span className="flex items-center gap-[3px]">
                      <Heart className="size-[13px]" /> {s.saves}
                    </span>
                    <span className="flex items-center gap-[3px]">
                      <MessageCircle className="size-[13px]" /> {s.enquiries}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFeature(x.id);
                      }}
                      aria-pressed={f}
                      aria-label={f ? "Remove from featured" : "Feature this listing"}
                      className={`ml-auto grid size-[28px] place-items-center rounded-[8px] border transition ${f ? "border-[#f59e0b] bg-[#fff7e6] text-[#f59e0b]" : "border-line text-muted hover:border-[#f59e0b] hover:text-[#f59e0b]"}`}
                    >
                      <Star className={`size-[14px] ${f ? "fill-[#f59e0b]" : ""}`} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
          {live.length === 0 && <p className="col-span-full py-[40px] text-center text-muted">Nothing live yet. Publish from the property register.</p>}
        </div>

        {r && (
          <ListingPanel
            key={r.id}
            r={r}
            s={all[r.id]}
            sheet={sheet}
            onClose={() => setSheet(false)}
            featured={featured.includes(r.id)}
            fixed={fixed[r.id] ?? []}
            onFix={(k) => {
              setFixed((f) => ({ ...f, [r.id]: [...(f[r.id] ?? []), k] }));
              toast(k === "photos" ? "4 photos added from the owner’s WhatsApp" : k === "desc" ? "Description written · review it before it goes live" : "Floor plan attached");
            }}
            onFeature={() => toggleFeature(r.id)}
            onBump={() => {
              setBumped((b) => [...b, r.id]);
              toast(`${r.name} refreshed to the top of “Recent” for 24 hours`);
            }}
            onUnpublish={() => {
              togglePublish(r.id);
              setSel(live.find((x) => x.id !== r.id)?.id ?? "");
              toast(`${r.name} hidden from Zamulk · still in your register`);
            }}
          />
        )}
      </div>
    </div>
  );
}

function ListingPanel({ r, s, sheet, onClose, featured, fixed, onFix, onFeature, onBump, onUnpublish }: { r: RegItem; sheet: boolean; onClose: () => void; s: ReturnType<typeof stats>; featured: boolean; fixed: string[]; onFix: (k: string) => void; onFeature: () => void; onBump: () => void; onUnpublish: () => void }) {
  const [hover, setHover] = useState<number | null>(null);
  const days = s.days.map((v) => v * (featured ? 3 : 1));
  const max = Math.max(...days);
  const tips = [
    { k: "photos", icon: Camera, text: `Add ${Math.max(2, 14 - s.photos)} more photos`, gain: 12, show: s.photos < 12 },
    { k: "desc", icon: FileText, text: "Write a fuller description", gain: 8, show: !s.desc },
    { k: "plan", icon: ImageIcon, text: "Attach a floor plan", gain: 6, show: r.type !== "Plot" },
  ].filter((t) => t.show);
  const quality = Math.min(100, 70 + (s.photos >= 12 ? 12 : 0) + (s.desc ? 8 : 0) + tips.filter((t) => fixed.includes(t.k)).reduce((a, t) => a + t.gain, 0) + (r.type === "Plot" ? 6 : 0));
  const q = useTween(quality, 700);
  const C = 2 * Math.PI * 26;
  return (
    <aside className={`drawer desk-card sticky top-[88px] p-[16px] ${sheet ? "" : "max-xl:hidden"}`}>
      <div className="flex items-start gap-[10px]">
        <button onClick={onClose} aria-label="Close" className="order-last grid size-[30px] shrink-0 place-items-center rounded-[8px] text-muted hover:bg-page xl:hidden">
          <X className="size-[17px]" />
        </button>
        <div className="min-w-0 flex-1">
          <div className="text-[12px] font-semibold text-muted">{r.id} · live 14 days</div>
          <h2 className="truncate text-[17px] font-bold text-ink">
            {r.name} · Plot {r.plot}
          </h2>
        </div>
        <Link href="/properties/buy" className="flex items-center gap-[3px] text-[12.5px] font-semibold text-brand-600 hover:underline">
          View on Zamulk <ArrowUpRight className="size-[13px]" />
        </Link>
      </div>

      <div className="mt-[12px] flex items-baseline justify-between">
        <span className="text-[13.5px] font-bold text-ink">Views, last 14 days</span>
        <span className="text-[12px] text-muted">{featured ? "Featured ×3" : "Standard"}</span>
      </div>
      <div className="relative mt-[8px] flex h-[110px] items-end gap-[4px]" onMouseLeave={() => setHover(null)}>
        {days.map((v, i) => (
          <span key={i} onMouseEnter={() => setHover(i)} className="relative flex h-full flex-1 items-end">
            <span className={`w-full rounded-t-[4px] transition-all duration-500 ${hover === i ? "bg-brand-700" : featured ? "bg-gradient-to-t from-[#f59e0b] to-[#fbbf24]" : "bg-gradient-to-t from-brand-600 to-[#5aa9ff]"}`} style={{ height: `${(v / max) * 100}%`, transitionDelay: `${i * 18}ms` }} />
            {hover === i && (
              <span className="pop-in absolute bottom-[calc(100%+6px)] left-1/2 z-10 -translate-x-1/2 rounded-[7px] bg-ink px-[7px] py-[3px] text-[11px] font-semibold whitespace-nowrap text-white">
                {27 + i > 30 ? `${i - 3} Dec` : `${27 + i} Nov`} · {v} views
              </span>
            )}
          </span>
        ))}
      </div>
      <div className="mt-[4px] flex justify-between text-[11px] text-muted">
        <span>27 Nov</span>
        <span>10 Dec</span>
      </div>

      <div className="mt-[14px] flex items-center gap-[14px] rounded-[12px] bg-page p-[12px]">
        <svg viewBox="0 0 64 64" className="size-[64px] shrink-0 -rotate-90">
          <circle cx="32" cy="32" r="26" fill="none" stroke="#e3eaf3" strokeWidth="6" />
          <circle cx="32" cy="32" r="26" fill="none" stroke={quality >= 90 ? "#16a34a" : "#1875e5"} strokeWidth="6" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - q / 100)} />
        </svg>
        <div>
          <div className="text-[13px] font-semibold text-muted">Listing quality</div>
          <div className="text-[22px] font-bold text-ink tabular-nums">{Math.round(q)}/100</div>
          <div className="text-[12px] text-muted">{quality >= 90 ? "Top quality · ranks higher in search" : "Better listings get up to 2× enquiries"}</div>
        </div>
      </div>
      <ul className="mt-[8px] space-y-[6px]">
        {tips.map((t) => {
          const done = fixed.includes(t.k);
          return (
            <li key={t.k} className={`flex items-center gap-[8px] rounded-[10px] border px-[10px] py-[7px] text-[13px] transition ${done ? "border-[#bfe6cd] bg-[#f1fbf5]" : "border-line"}`}>
              <t.icon className={`size-[15px] ${done ? "text-verified" : "text-muted"}`} />
              <span className={done ? "text-ink/60 line-through" : "text-ink"}>{t.text}</span>
              {done ? (
                <Check className="pop-in ml-auto size-[15px] text-verified" strokeWidth={3} />
              ) : (
                <button onClick={() => onFix(t.k)} className="ml-auto flex items-center gap-[4px] rounded-[7px] bg-brand-50 px-[8px] py-[3px] text-[12px] font-semibold text-brand-700 hover:bg-brand-100">
                  <Sparkles className="size-[12px]" /> +{t.gain}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      <div className="mt-[14px] grid grid-cols-2 gap-[8px]">
        <button onClick={onFeature} className={`flex h-[40px] items-center justify-center gap-[6px] rounded-[10px] text-[13px] font-semibold transition ${featured ? "border border-[#f59e0b] bg-[#fff7e6] text-[#b45309]" : "bg-[#f59e0b] text-white hover:bg-[#e08e06]"}`}>
          <Rocket className="size-[15px]" /> {featured ? "Featured" : "Feature · 3× views"}
        </button>
        <button onClick={onBump} className="flex h-[40px] items-center justify-center gap-[6px] rounded-[10px] border border-line text-[13px] font-semibold text-ink transition hover:border-brand-400">
          <RefreshCw className="size-[15px]" /> Refresh to top
        </button>
      </div>
      <button onClick={onUnpublish} className="mt-[8px] w-full rounded-[10px] py-[7px] text-[12.5px] font-semibold text-muted transition hover:bg-page hover:text-[#dc2626]">
        Hide from Zamulk
      </button>
    </aside>
  );
}
