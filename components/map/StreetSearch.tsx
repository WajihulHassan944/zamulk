"use client";

import { MapPin, Search, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { AREAS } from "@/lib/areas";
import { boxOf, type Pt } from "@/lib/geo";
import { findPlaces, placeAt } from "@/lib/search";
import { townOf } from "@/lib/towns";

export type Found = { key: string; name: string; sub: string; at: Pt; /** degrees each way to show around it */ reach: number; street?: boolean; society?: (typeof AREAS)[number] };

/** Societies and towns we know, straight away. */
function known(text: string): Found[] {
  return findPlaces(text, "", 5).flatMap((p): Found[] => {
    // Blocks have no spot of their own here; the street search below knows many of them
    if (p.kind === "block") return [];
    if (p.kind === "city") {
      const t = townOf(p.city);
      return t ? [{ key: p.city, name: t.name, sub: t.province, at: [t.lng, t.lat], reach: 0.02 }] : [];
    }
    const areas = placeAt(p.city, p.value)?.areas ?? [];
    if (!areas.length) return [];
    const [[w, s], [e, n]] = boxOf(areas.map((a) => [a.lng, a.lat] as Pt));
    const one = areas.length === 1;
    return [{ key: `${p.city}/${p.value}`, name: p.label, sub: p.cityName, at: one ? [areas[0].lng, areas[0].lat] : [(w + e) / 2, (s + n) / 2], reach: one ? 0.0022 : 0.02, society: one ? areas[0] : undefined }];
  });
}

type Feature = { geometry: { coordinates: Pt }; properties: { osm_id: number; name?: string; district?: string; locality?: string; city?: string; county?: string; state?: string; type?: string } };
/** Streets and small places, from Photon: OpenStreetMap's free search. No key, and no account. */
async function streets(text: string, signal: AbortSignal): Promise<Found[]> {
  const layers = ["street", "locality", "district"].map((l) => `&layer=${l}`).join("");
  const res = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(text)}&limit=6&lang=en&countrycode=PK${layers}&bbox=60.8,23.5,77.9,37.2`, { signal });
  if (!res.ok) throw new Error(String(res.status));
  const { features } = (await res.json()) as { features: Feature[] };
  return features.flatMap(({ geometry, properties: p }): Found[] => {
    if (!p.name) return [];
    const street = p.type === "street";
    const sub = [...new Set([p.locality, p.district, p.city ?? p.county, p.state])].filter((x) => x && x !== p.name).slice(0, 2).join(", ");
    return [{ key: `osm-${p.osm_id}`, name: p.name, sub, at: geometry.coordinates, reach: street ? 0.0016 : 0.006, street }];
  });
}

/** Find any street, block, society or town in Pakistan and go there on the map. */
export function StreetSearch({ onFind }: { onFind: (f: Found) => void }) {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [far, setFar] = useState<{ for: string; list: Found[]; failed?: boolean }>({ for: "", list: [] });
  const [at, setAt] = useState(-1);
  const box = useRef<HTMLDivElement>(null);
  const id = useId();
  const words = text.trim();

  useEffect(() => {
    if (words.length < 3) return;
    const stop = new AbortController();
    const t = setTimeout(() => {
      streets(words, stop.signal)
        .then((list) => setFar({ for: words, list }))
        .catch(() => !stop.signal.aborted && setFar({ for: words, list: [], failed: true }));
    }, 350);
    return () => {
      clearTimeout(t);
      stop.abort();
    };
  }, [words]);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const near = words ? known(words) : [];
  const more = words.length > 2 ? far.list.filter((f) => !near.some((n) => n.name === f.name && n.sub.split(",")[0] === f.sub.split(",")[0])) : [];
  const list = [...near, ...more];
  const looking = words.length > 2 && far.for !== words;
  const go = (f: Found) => {
    onFind(f);
    setText(f.sub ? `${f.name}, ${f.sub}` : f.name);
    setOpen(false);
    setAt(-1);
  };
  return (
    <div ref={box} className="relative">
      <div className="flex h-[50px] items-center gap-[11px] rounded-[12px] border border-line bg-white px-[15px] focus-within:border-brand-500">
        <Search className="size-[18px] shrink-0 text-muted" />
        <input
          value={text}
          onChange={(e) => (setText(e.target.value), setOpen(true), setAt(-1))}
          onFocus={(e) => (e.target.select(), setOpen(true))}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              setOpen(true);
              if (list.length) setAt((i) => (i + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length);
            } else if (e.key === "Enter") {
              e.preventDefault();
              const f = list[Math.max(at, 0)];
              if (f) go(f);
            } else if (e.key === "Escape") setOpen(false);
          }}
          role="combobox"
          aria-expanded={open && !!words}
          aria-controls={id}
          aria-activedescendant={at >= 0 ? `${id}-${at}` : undefined}
          aria-autocomplete="list"
          aria-label="Street, society or city"
          placeholder="Street, society or city, like Street 12 F-7"
          className="w-full min-w-0 bg-transparent text-[14.5px] text-ink outline-none placeholder:text-muted"
        />
        {text && (
          <button type="button" onClick={() => setText("")} aria-label="Clear" className="grid size-[28px] shrink-0 place-items-center rounded-full text-ink/60 hover:bg-page">
            <X className="size-[16px]" />
          </button>
        )}
      </div>
      {open && words && (
        <div className="absolute inset-x-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-[14px] border border-line bg-white p-[6px] shadow-float">
          <ul id={id} role="listbox" aria-label="Places">
            {list.map((f, i) => (
              <li key={f.key} id={`${id}-${i}`} role="option" aria-selected={i === at}>
                <button type="button" tabIndex={-1} onPointerEnter={() => setAt(i)} onClick={() => go(f)} className={`flex w-full items-center gap-[11px] rounded-[10px] px-[11px] py-[9px] text-left ${i === at ? "bg-page" : ""}`}>
                  <MapPin className="size-[16px] shrink-0 text-brand-600" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14.5px] text-ink">{f.name}</span>
                    {f.sub && <span className="block truncate text-[12.5px] text-muted">{f.sub}</span>}
                  </span>
                  {f.street && <span className="shrink-0 text-[12.5px] text-muted">Street</span>}
                </button>
              </li>
            ))}
          </ul>
          {(looking || !list.length) && (
            <p role="status" className="px-[11px] py-[9px] text-[13.5px] text-muted">
              {looking ? "Looking for streets…" : words.length < 3 ? "Keep typing." : far.failed ? "Street search is not answering right now. Try a society or city." : "Nothing found. Try the society or city name."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
