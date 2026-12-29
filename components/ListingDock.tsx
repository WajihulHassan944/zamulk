"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Eye, Scale, Trash2, X } from "lucide-react";
import { formatPKR, getListing, whenOf, type Listing } from "@/lib/listings";
import { MAX_COMPARE, shortlist, useShortlist } from "@/lib/shortlist";

/**
 * Floating shortlist dock, like a shop's cart: compare (up to 3 homes) and recently viewed (eye).
 * Takes no page space until the visitor uses it.
 */
export function ListingDock() {
  const { compare, recent } = useShortlist();
  const [open, setOpen] = useState<null | "compare" | "recent">(null);
  const [table, setTable] = useState(false);
  const cmp = compare.map(getListing).filter(Boolean) as Listing[];
  const rec = recent.map(getListing).filter(Boolean) as Listing[];

  useEffect(() => {
    if (!open && !table) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && (setTable(false), setOpen(null));
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, table]);

  if (!cmp.length && !rec.length) return null;

  return (
    <>
      <div className={`listing-dock fixed right-[12px] bottom-[14px] z-[60] flex flex-col items-end gap-[10px] lg:right-[22px] lg:bottom-[22px]`}>
        {open && (
          <div className="pop-in w-[min(340px,calc(100vw-24px))] rounded-[18px] border border-line bg-white p-[14px] shadow-float">
            <div className="flex items-center justify-between">
              <div className="text-[15px] font-bold text-ink">{open === "compare" ? `Compare (${cmp.length}/${MAX_COMPARE})` : "Recently viewed"}</div>
              <button onClick={() => (open === "compare" ? shortlist.clearCompare() : shortlist.clearRecent())} className="flex items-center gap-[5px] text-[12.5px] font-semibold text-muted hover:text-ink">
                <Trash2 className="size-[13px]" /> Clear
              </button>
            </div>
            <ul className="mt-[10px] max-h-[320px] space-y-[8px] overflow-y-auto">
              {(open === "compare" ? cmp : rec).map((l) => (
                <li key={l.id} className="flex items-center gap-[10px]">
                  <Link href={l.path} onClick={() => setOpen(null)} className="relative h-[46px] w-[66px] shrink-0 overflow-hidden rounded-[8px]">
                    <Image src={l.img} alt="" fill sizes="66px" className="object-cover" />
                  </Link>
                  <Link href={l.path} onClick={() => setOpen(null)} className="min-w-0 flex-1 leading-tight">
                    <span className="block text-[13.5px] font-bold text-ink">{formatPKR(l.price)}</span>
                    <span className="block truncate text-[12.5px] text-muted">
                      {l.area} · {l.block}
                    </span>
                  </Link>
                  {open === "compare" && (
                    <button onClick={() => shortlist.toggleCompare(l.id)} aria-label="Remove from compare" className="grid size-[26px] place-items-center rounded-full bg-page hover:bg-brand-50">
                      <X className="size-[13px]" />
                    </button>
                  )}
                </li>
              ))}
              {open === "compare" && !cmp.length && <li className="text-[13px] text-muted">Tap the scale icon on any home to add it here.</li>}
            </ul>
            {open === "compare" && (
              <button disabled={cmp.length < 2} onClick={() => (setTable(true), setOpen(null))} className="btn-primary mt-[12px] flex h-[42px] w-full items-center justify-center gap-[8px] rounded-[11px] text-[14px] font-semibold disabled:opacity-50">
                <Scale className="size-[16px]" /> {cmp.length < 2 ? "Add one more to compare" : "Compare side by side"}
              </button>
            )}
          </div>
        )}
        <div className="flex gap-[8px] rounded-full border border-line bg-white/95 p-[5px] shadow-float backdrop-blur">
          {rec.length > 0 && (
            <DockBtn label="Recently viewed" on={open === "recent"} count={rec.length} onClick={() => setOpen(open === "recent" ? null : "recent")}>
              <Eye className="size-[19px]" strokeWidth={2} />
            </DockBtn>
          )}
          <DockBtn label="Compare" on={open === "compare"} count={cmp.length} onClick={() => setOpen(open === "compare" ? null : "compare")} primary>
            <Scale className="size-[19px]" strokeWidth={2} />
          </DockBtn>
        </div>
      </div>

      {table && <CompareTable items={cmp} onClose={() => setTable(false)} />}
    </>
  );
}

function DockBtn({ label, on, count, onClick, children, primary }: { label: string; on: boolean; count: number; onClick: () => void; children: React.ReactNode; primary?: boolean }) {
  return (
    <button onClick={onClick} aria-label={`${label} (${count})`} aria-expanded={on} className={`relative flex h-[44px] items-center gap-[7px] rounded-full px-[14px] text-[13.5px] font-semibold transition ${on || (primary && count) ? "bg-brand-600 text-white" : "text-ink hover:bg-brand-50"}`}>
      {children}
      <span className="hidden sm:inline">{label}</span>
      <span key={count} className={`digit-in grid min-w-[20px] place-items-center rounded-full px-[5px] text-[11.5px] font-bold ${on || (primary && count) ? "bg-white text-brand-700" : "bg-brand-600 text-white"}`}>{count}</span>
    </button>
  );
}

export function CompareTable({ items, onClose }: { items: Listing[]; onClose: () => void }) {
  const ppm = (l: Listing) => Math.round(l.price / Math.max(1, l.marla));
  const best = (vals: number[], low = true) => (low ? Math.min(...vals) : Math.max(...vals));
  const rows: [string, (l: Listing) => string, ((l: Listing) => number)?, boolean?][] = [
    ["Price", (l) => formatPKR(l.price) + (l.purpose === "rent" ? " / month" : ""), (l) => l.price, true],
    ["Size", (l) => l.area, (l) => l.marla, false],
    ["Price per marla", (l) => formatPKR(ppm(l), { short: true }), ppm, true],
    ["Bedrooms", (l) => (l.beds ? String(l.beds) : "—"), (l) => l.beds, false],
    ["Bathrooms", (l) => (l.baths ? String(l.baths) : "—")],
    ["Location", (l) => `${l.block}, ${l.society}`],
    ["Verified by Zamulk", (l) => (l.verified ? "Verified" : "Not verified")],
    ["Last update", whenOf, (l) => l.confirmedHours, true],
    ["Agency", (l) => l.agency],
    ["Usual reply", (l) => `~${l.replyMins} min`, (l) => l.replyMins, true],
  ];
  return (
    <div className="fixed inset-0 z-[90] grid place-items-center bg-[#0b1f44]/45 p-[12px] backdrop-blur-[2px]" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Compare homes" onClick={(e) => e.stopPropagation()} className="pop-in max-h-[90vh] w-full max-w-[900px] overflow-auto rounded-[20px] bg-white shadow-float">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white px-[18px] py-[14px]">
          <h2 className="font-display text-[19px] font-extrabold text-ink">Compare side by side</h2>
          <button onClick={onClose} aria-label="Close" className="grid size-[34px] place-items-center rounded-full bg-page hover:bg-brand-50">
            <X className="size-[16px]" />
          </button>
        </div>
        <table className="w-full min-w-[560px] table-fixed text-[13.5px]">
          <thead>
            <tr>
              <th className="w-[150px]" />
              {items.map((l) => (
                <th key={l.id} className="p-[12px] text-left align-top font-normal">
                  <Link href={l.path} className="relative block aspect-[16/10] overflow-hidden rounded-[12px]">
                    <Image src={l.img} alt="" fill sizes="240px" className="object-cover" />
                  </Link>
                  <Link href={l.path} className="mt-[8px] block truncate text-[14px] font-semibold text-ink hover:text-brand-600">{l.title}</Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([k, show, num, low]) => {
              const win = num ? best(items.map(num), low !== false) : null;
              return (
                <tr key={k} className="border-t border-line">
                  <td className="px-[16px] py-[10px] font-semibold text-muted">{k}</td>
                  {items.map((l) => (
                    <td key={l.id} className={`px-[12px] py-[10px] tabular-nums ${num && num(l) === win && items.length > 1 ? "font-bold text-verified-dark" : "text-ink"}`}>
                      {show(l)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="px-[18px] pb-[16px] text-[12.5px] text-muted">Green marks the better value in each row.</p>
      </div>
    </div>
  );
}
