"use client";

import { Trash2, Undo2 } from "lucide-react";
import { useMemo, useState } from "react";
import { areaOf } from "@/lib/areas";
import { areaBox, outlineOf, squareFeet, type Ring } from "@/lib/geo";
import { StreetMap, type Mark } from "./StreetMap";
import { StreetSearch, type Found } from "./StreetSearch";

const START = areaOf("rawalpindi", "bahria-town-phase-8")!;
const MARLAS = [225, 250, 272.25];
const show = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: n < 100 ? 2 : 0 });

/** Tap the corners of any plot on the real map and read its size. */
export function MeasureMap() {
  const [place, setPlace] = useState<Found | null>(null);
  const [corners, setCorners] = useState<Ring>([]);
  const [marla, setMarla] = useState(MARLAS[0]);
  const area = place ? place.society : START;
  const view = useMemo(() => {
    const around = ([x, y]: [number, number], d: number): [[number, number], [number, number]] => [[x - d, y - d], [x + d, y + d]];
    if (!area) return { key: place!.key, box: around(place!.at, place!.reach), maxZoom: 18 };
    const [[w, s], [e, n]] = areaBox(area);
    // Close enough to see single plots, in the middle of the society.
    return { key: `${area.city}/${area.slug}`, box: around([(w + e) / 2, (s + n) / 2], 0.0022), maxZoom: 17 };
  }, [area, place]);
  const street = !corners.length && place?.street ? place : null;
  const marks = useMemo(() => (street ? [{ id: "street", at: street.at, text: street.name, look: "place", title: street.name } as Mark] : corners.map((at, i): Mark => ({ id: `c${i}`, at, text: "", look: "corner", title: `Corner ${i + 1}` }))), [corners, street]);
  const feet = corners.length > 2 ? squareFeet(corners) : 0;

  return (
    <div className="grid grid-cols-1 gap-[16px] lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <StreetSearch
          onFind={(f) => {
            setPlace(f);
            setCorners([]);
          }}
        />
        <StreetMap
          label={`Map of ${place?.name ?? START.name}`}
          view={view}
          marks={marks}
          drawn={corners}
          drawnOpen={corners.length < 3}
          outline={area ? outlineOf(area) : null}
          onTap={(p) => setCorners((c) => [...c, p])}
          polite
          className="mt-[10px] h-[440px] w-full rounded-[18px] border border-line lg:h-[560px]"
        />
      </div>
      <section aria-label="Plot area" className="self-start rounded-[18px] border border-line bg-white p-[20px]">
        <h2 className="text-[16px] font-semibold text-ink">Plot area</h2>
        <p className="mt-[3px] text-[13.5px] text-muted">{corners.length < 3 ? "Tap each corner of the plot on the map." : `${corners.length} corners marked. Tap to add more.`}</p>
        <dl aria-live="polite" className="mt-[16px] divide-y divide-line">
          {([["Square feet", feet], ["Marla", feet / marla], ["Kanal", feet / marla / 20], ["Square yards", feet / 9]] as const).map(([k, v], i) => (
            <div key={k} className="flex items-baseline justify-between py-[11px]">
              <dt className="text-[14px] text-muted">{k}</dt>
              <dd className={`font-display font-bold text-ink tabular-nums ${i === 1 ? "text-[24px] text-brand-600" : "text-[17px]"}`}>{v ? show(v) : "–"}</dd>
            </div>
          ))}
        </dl>
        <fieldset className="mt-[14px]">
          <legend className="text-[13px] text-muted">One marla here is</legend>
          <div className="mt-[7px] flex gap-[7px]">
            {MARLAS.map((m) => (
              <button key={m} type="button" aria-pressed={marla === m} onClick={() => setMarla(m)} className={`h-[36px] flex-1 rounded-[9px] border text-[13px] transition ${marla === m ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-line text-ink hover:border-brand-400"}`}>
                {Math.round(m)} sq ft
              </button>
            ))}
          </div>
        </fieldset>
        <div className="mt-[16px] flex gap-[8px]">
          <button type="button" disabled={!corners.length} onClick={() => setCorners((c) => c.slice(0, -1))} className="flex h-[42px] flex-1 items-center justify-center gap-[7px] rounded-[11px] border border-line text-[13.5px] font-medium text-ink transition enabled:hover:border-brand-400 disabled:opacity-45">
            <Undo2 className="size-[16px]" /> Undo
          </button>
          <button type="button" disabled={!corners.length} onClick={() => setCorners([])} className="flex h-[42px] flex-1 items-center justify-center gap-[7px] rounded-[11px] border border-line text-[13.5px] font-medium text-ink transition enabled:hover:border-brand-400 disabled:opacity-45">
            <Trash2 className="size-[16px]" /> Start again
          </button>
        </div>
      </section>
    </div>
  );
}
