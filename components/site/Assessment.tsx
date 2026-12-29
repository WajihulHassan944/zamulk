"use client";

import Link from "next/link";
import Image from "next/image";
import { useId, useState, type ReactNode } from "react";
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import { HomeCard } from "../home/HomeListings";
import { Dropdown } from "../ui/Dropdown";
import { FIELD } from "../ui/Field";
import { useTween } from "../ui/useTween";
import { CITY_RATES, RATES_NOTE, cityRate, pkr, rateFor } from "@/lib/rates";
import { EMPTY, areasIn, search, searchHref, slugify } from "@/lib/search";

const SIZES = [
  { marla: 5, label: "5 Marla", band: "5" },
  { marla: 8, label: "8 Marla", band: "8" },
  { marla: 10, label: "10 Marla", band: "10" },
  { marla: 20, label: "1 Kanal", band: "20" },
  { marla: 40, label: "2 Kanal", band: "40" },
];
/** How far each answer moves the price, as a share of it. Rules of thumb from how such plots and houses are usually priced. */
type Ask = { id: string; label: string; options: [value: string, label: string, by: number][] };
const PLOT_ASKS: Ask[] = [
  { id: "ballot", label: "Is it balloted?", options: [["yes", "Balloted", 0], ["no", "Not balloted", -0.2]] },
  { id: "poss", label: "Possession", options: [["yes", "Given", 0], ["no", "Not given yet", -0.12]] },
  { id: "dues", label: "Society dues", options: [["paid", "All paid", 0], ["left", "Some left to pay", -0.06]] },
];
const HOUSE_ASKS: Ask[] = [
  { id: "age", label: "How old is it?", options: [["new", "Brand new", 0.1], ["5", "Up to 5 years", 0.04], ["10", "5 to 10 years", 0], ["old", "Over 10 years", -0.08]] },
  { id: "state", label: "Condition", options: [["fine", "Finely finished", 0.08], ["good", "Good", 0], ["work", "Needs work", -0.12]] },
  { id: "floors", label: "Storeys", options: [["1", "One", -0.06], ["2", "Two", 0], ["3", "Two and a basement", 0.08]] },
];
const BOTH_ASKS: Ask[] = [
  { id: "road", label: "Road in front", options: [["30", "Up to 30 ft", 0], ["40", "40 ft", 0.03], ["60", "50 ft or wider", 0.07]] },
  { id: "papers", label: "Papers", options: [["ok", "Registry or transfer letter", 0], ["wait", "Still being made", -0.07]] },
];
const PLUS: [string, number, ("house" | "plot")[]][] = [["Corner", 0.08, ["house", "plot"]], ["Park facing", 0.05, ["house", "plot"]], ["Main road", 0.06, ["house", "plot"]], ["Extra land", 0.05, ["plot"]], ["Gas connected", 0.03, ["house"]], ["Solar panels", 0.03, ["house"]], ["Own water bore", 0.01, ["house"]], ["Servant room", 0.01, ["house"]]];
const START: Record<string, string> = { ballot: "yes", poss: "yes", dues: "paid", age: "10", state: "good", floors: "2", road: "30", papers: "ok" };
const OTHER = 0;
const SPREAD = 0.1; // asking prices for alike homes sit within about 10% either side

/** Where each answer touches the drawing, in % of the house: across, down. */
const SPOT: Record<string, [number, number]> = {
  age: [66, 5], state: [24, 34], floors: [90, 38], road: [78, 101], papers: [58, 78], ballot: [50, 40], poss: [70, 62], dues: [30, 62],
  Corner: [2, 90], "Park facing": [10, 101], "Main road": [40, 101], "Extra land": [97, 70], "Gas connected": [97, 84], "Solar panels": [30, 3], "Own water bore": [3, 66], "Servant room": [96, 14],
};
/** The line-drawn house for each size: its own width and height, and how much of the picture it takes. */
const DRAWN = [
  { upTo: 4, file: "3", w: 192, h: 367, wide: 31 },
  { upTo: 6, file: "5", w: 281, h: 383, wide: 40 },
  { upTo: 9, file: "8", w: 366, h: 406, wide: 47 },
  { upTo: 15, file: "10", w: 472, h: 424, wide: 54 },
  { upTo: 30, file: "20", w: 669, h: 446, wide: 60 },
  { upTo: Infinity, file: "20", w: 669, h: 446, wide: 66 },
];
/** The same answers in a word or two, to fit beside the drawing on a phone. */
const SHORT: Record<string, string> = {
  "age 5": "Under 5 years", "state fine": "Fine finish", "floors 1": "One storey", "floors 3": "Basement", "road 40": "40 ft road", "road 60": "50 ft road", "papers wait": "Papers due", "poss no": "No possession", "dues left": "Dues left",
  "Gas connected": "Gas", "Solar panels": "Solar", "Own water bore": "Water bore",
};
type Move = { id: string; label: string; by: number };
const share = (by: number) => `${by > 0 ? "+" : "−"}${Math.abs(Math.round(by * 100))}%`;
const tone = (by: number) => (by > 0 ? "text-verified-dark" : "text-[#b42318]");

/** An answer straight away from Zamulk's own rates, with real listings like it underneath. Nobody has to call back. */
export function Assessment() {
  const [city, setCity] = useState("rawalpindi");
  const [area, setArea] = useState("");
  const [type, setType] = useState<"house" | "plot">("house");
  const [pick, setPick] = useState(10);
  const [ownSize, setOwnSize] = useState("");
  const [facts, setFacts] = useState(START);
  const [extras, setExtras] = useState<string[]>([]);
  /** The one question that is open, and those already answered */
  const [open, setOpen] = useState("size");
  const [done, setDone] = useState<string[]>([]);

  const c = cityRate(city)!;
  // Societies with their own rate, plus any that has a listing on Zamulk.
  const areas = [...new Map([...c.areas.map((a) => ({ value: slugify(a.name), label: a.name })), ...areasIn(city)].map((a) => [a.value, a])).values()].sort((a, b) => a.label.localeCompare(b.label));
  const areaName = areas.find((a) => a.value === area)?.label;
  const rate = rateFor(city, areaName, type === "house" ? "homes" : "plots")!;
  const rent = rateFor(city, areaName, "rent")!;
  const asks = [...(type === "house" ? HOUSE_ASKS : PLOT_ASKS), ...BOTH_ASKS];
  const chosen = asks.map((x) => x.options.find((o) => o[0] === facts[x.id])!);
  const offered = PLUS.filter(([, , on]) => on.includes(type));
  const plus = offered.filter(([name]) => extras.includes(name));
  /** What pushed the price up or down, pinned to the drawing. */
  const moves: Move[] = [...asks.map((x, i) => ({ id: x.id, label: SHORT[`${x.id} ${chosen[i][0]}`] ?? chosen[i][1], by: chosen[i][2] })), ...plus.map(([name, by]) => ({ id: name, label: SHORT[name] ?? name, by }))].filter((m) => m.by);
  const k = moves.reduce((t, m) => t * (1 + m.by), 1);
  const marla = pick === OTHER ? Number(ownSize) || 0 : pick;
  const value = rate.v * marla * k;
  const shown = useTween(value);
  const size = SIZES.find((s) => s.marla === marla) ?? { label: `${ownSize || "?"} Marla`, band: "" };
  const more = value - rate.v * marla;

  // Closest first: same society and size, then the society, then that size in the city, then the city.
  const q = { ...EMPTY, city, type };
  const same = [search("buy", { ...q, area, size: size.band }), search("buy", { ...q, area }), search("buy", { ...q, size: size.band }), search("buy", q)].flat();
  const alike = same.filter((l, i) => same.indexOf(l) === i).slice(0, 4);

  const order = ["size", ...asks.map((x) => x.id), "extras"];
  /** Moves on to the next question the first time round; after that, changing an answer just closes it. */
  const answered = (id: string) => {
    const next = order[order.indexOf(id) + 1];
    setOpen(!done.includes(id) && next && !done.includes(next) ? next : "");
    setDone((d) => [...new Set([...d, id])]);
  };
  const row = (id: string, label: string, said: string, by: number, children: ReactNode) => (
    <Row key={id} label={label} said={said} by={by} on={open === id} known={done.includes(id)} onToggle={() => setOpen(open === id ? "" : id)}>
      {children}
    </Row>
  );
  const field = `${FIELD} flex items-center gap-[8px] text-left`;

  return (
    <>
      <div className="grid rounded-[20px] border border-line lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)]">
        <section className="p-[18px] lg:p-[28px]" aria-label="Your property">
          <div className="grid grid-cols-2 rounded-[11px] bg-page p-[4px]" role="group" aria-label="House or plot">
            {([["house", "House"], ["plot", "Plot"]] as const).map(([v, l]) => (
              <button key={v} type="button" aria-pressed={type === v} onClick={() => (setType(v), setOpen("size"), setDone([]))} className={`h-[40px] rounded-[8px] text-[14px] transition ${type === v ? "bg-white font-semibold text-brand-700 shadow-sm" : "text-ink/75 hover:text-ink"}`}>
                {l}
              </button>
            ))}
          </div>
          <div className="mt-[14px] grid gap-[10px] sm:grid-cols-2">
            <Dropdown label="City" find="Type a city" buttonClass={field} value={city} onChange={(v) => (setCity(v), setArea(""))} options={CITY_RATES.map((x) => ({ value: x.slug, label: x.name }))} />
            <Dropdown label="Society" find="Type a society" buttonClass={field} menuClass="sm:right-0 sm:left-auto sm:w-[272px]" value={area} onChange={setArea} options={[{ value: "", label: "Any society" }, ...areas]} />
          </div>
          {/* On phones the big price is further down, so it stays in view here while you answer */}
          <p className="sticky top-[66px] z-10 -mx-[18px] mt-[14px] flex items-baseline justify-between gap-[12px] border-y border-line bg-white px-[18px] py-[9px] text-[13.5px] text-muted lg:hidden">
            {size.label} {type}
            <span className="font-display text-[19px] font-bold text-brand-700 tabular-nums">{value ? pkr(shown) : ""}</span>
          </p>
          <div className="mt-[10px]">
            {row("size", "Size", size.label, 0, (
              <>
                {[...SIZES, { marla: OTHER, label: "Other" }].map((s) => (
                  <Option key={s.marla} on={pick === s.marla} onClick={() => (setPick(s.marla), s.marla !== OTHER && answered("size"))}>
                    {s.label}
                  </Option>
                ))}
                {pick === OTHER && (
                  <span className="flex h-[40px] items-center gap-[8px] rounded-[10px] border border-line px-[13px] focus-within:border-brand-500">
                    <input value={ownSize} onChange={(e) => setOwnSize(e.target.value.replace(/[^\d.]/g, "").slice(0, 5))} onKeyDown={(e) => e.key === "Enter" && answered("size")} inputMode="decimal" aria-label="Size in marla" placeholder="7" autoFocus className="w-[48px] bg-transparent text-[16px] text-ink outline-none sm:text-[14px]" />
                    <span className="text-[14px] text-muted">marla</span>
                  </span>
                )}
              </>
            ))}
            {asks.map((x, i) =>
              row(x.id, x.label.replace("How old is it?", "Age").replace("Is it balloted?", "Balloting"), chosen[i][1], chosen[i][2], x.options.map(([v, l, by]) => (
                <Option key={v} on={facts[x.id] === v} by={by} onClick={() => (setFacts({ ...facts, [x.id]: v }), answered(x.id))}>
                  {l}
                </Option>
              ))),
            )}
            {row("extras", "Anything special?", plus.length ? (plus.length > 2 ? `${plus.length} things` : plus.map(([n]) => n).join(", ")) : "Nothing added", plus.reduce((t, [, by]) => t * (1 + by), 1) - 1, offered.map(([x, by]) => (
              <Option key={x} on={extras.includes(x)} by={by} onClick={() => (setExtras((e) => (e.includes(x) ? e.filter((y) => y !== x) : [...e, x])), setDone((d) => [...new Set([...d, "extras"])]))}>
                {x}
              </Option>
            )))}
          </div>
        </section>

        <section className="flex flex-col rounded-b-[19px] bg-[#EAF4FF] p-[18px] lg:rounded-l-none lg:rounded-r-[19px] lg:p-[32px]" aria-label="What it is worth">
          <div className="text-center" aria-live="polite">
            <p className="text-[14px] text-ink/80">
              {size.label} {type} in {areaName ?? c.name}
            </p>
            <p className="font-display mt-[4px] text-[36px] leading-tight font-bold text-ink tabular-nums lg:text-[46px]">{value ? pkr(shown) : "Enter the size"}</p>
            {value > 0 && (
              <p className="mt-[4px] text-[14px] text-ink/80 tabular-nums">
                Usually {pkr(value * (1 - SPREAD))} to {pkr(value * (1 + SPREAD))}
              </p>
            )}
          </div>
          <div className="-mx-[8px] mt-[12px] lg:mx-0 lg:mt-[4px]">
            <Drawing type={type} marla={marla || 10} moves={moves} />
          </div>
          <dl className="mx-auto mt-[22px] grid w-full max-w-[520px] grid-cols-2 border-t border-brand-600/15 pt-[16px] text-center text-[13px]">
            <Fact label="Per marla">{pkr(rate.v * k)}</Fact>
            {type === "house" ? <Fact label="Could rent for">{pkr(rent.v * marla)} a month</Fact> : <Fact label={more < 0 ? "Less than a plain one" : "More than a plain one"}>{pkr(Math.abs(more))}</Fact>}
          </dl>
          <Link href="/add-property" className="btn-primary mx-auto mt-[20px] grid h-[48px] w-full max-w-[340px] place-items-center rounded-[12px] text-[15px] font-semibold">
            Sell this property
          </Link>
          <p className="mx-auto mt-[14px] max-w-[520px] text-center text-[12.5px] leading-relaxed text-ink/70">
            Worked out from {rate.n} listings in {rate.of}. {RATES_NOTE}
            {areaName && !rate.exact && ` We have too few listings in ${areaName}, so this uses the whole city.`}
          </p>
        </section>
      </div>

      {alike.length > 0 && (
        <section className="mt-[40px] lg:mt-[60px]">
          <div className="flex items-end justify-between gap-[12px]">
            <h2 className="font-display text-[21px] font-bold text-ink lg:text-[25px]">On sale now, like yours</h2>
            <Link href={searchHref("buy", { city, area: search("buy", { ...q, area }).length ? area : "", type })} className="flex shrink-0 items-center gap-[6px] text-[14px] font-semibold text-brand-600 hover:underline">
              See all <ArrowRight className="size-[16px]" />
            </Link>
          </div>
          <div className="mt-[16px] grid gap-[14px] sm:grid-cols-2 lg:grid-cols-4 lg:gap-[18px]">
            {alike.map((l, i) => (
              <HomeCard key={l.id} l={l} i={i} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="px-[8px] not-first:border-l not-first:border-brand-600/15">
      <dt className="text-ink/75">{label}</dt>
      <dd className="mt-[2px] text-[15.5px] font-semibold text-ink tabular-nums">{children}</dd>
    </div>
  );
}

/** One question: a single quiet line with its answer, which opens to show the choices. */
function Row({ label, said, by, on, known, onToggle, children }: { label: string; said: string; by: number; on: boolean; known: boolean; onToggle: () => void; children: ReactNode }) {
  const id = useId();
  return (
    <div className="border-b border-line last:border-0">
      <button type="button" aria-expanded={on} aria-controls={id} onClick={onToggle} className="group flex min-h-[50px] w-full items-center gap-[12px] text-left">
        <span className={`text-[14.5px] ${on ? "font-semibold text-ink" : "text-ink"}`}>{label}</span>
        <span className="ml-auto flex min-w-0 items-baseline gap-[8px] text-[14px]">
          <span className={`truncate ${known ? "font-medium text-ink" : "text-muted"}`}>{said}</span>
          {!!by && <span className={`shrink-0 text-[13px] font-semibold tabular-nums ${tone(by)}`}>{share(by)}</span>}
        </span>
        <ChevronDown className={`size-[16px] shrink-0 text-ink/55 transition-transform duration-200 group-hover:text-brand-600 ${on ? "rotate-180" : ""}`} />
      </button>
      {on && (
        <div id={id} className="pop-in flex flex-wrap gap-[8px] pb-[16px]">
          {children}
        </div>
      )}
    </div>
  );
}

function Option({ on, by, onClick, children }: { on: boolean; by?: number; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={`flex h-[40px] items-center gap-[7px] rounded-[10px] border px-[13px] text-[14px] transition ${on ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-line text-ink hover:border-brand-400"}`}>
      {on && <Check className="size-[14px]" strokeWidth={2.6} />}
      {children}
      {!!by && <span className={`text-[12.5px] tabular-nums ${tone(by)}`}>{share(by)}</span>}
    </button>
  );
}

const SHAPE = 1.5; // the picture is always this much wider than it is tall, so a spot on the house can be found without measuring
const GROUND = 90;
/** The house (or the empty plot between its neighbours) as a line drawing, with each change to the price pinned where it belongs. */
function Drawing({ type, marla, moves }: { type: "house" | "plot"; marla: number; moves: Move[] }) {
  const d = DRAWN.find((x) => marla <= x.upTo)!;
  const wide = type === "plot" ? 40 : d.wide;
  const tall = type === "plot" ? 46 : wide * (d.h / d.w) * SHAPE;
  const at = (id: string) => ({ x: 50 + ((SPOT[id][0] - 50) * wide) / 100, y: GROUND - tall + (SPOT[id][1] * tall) / 100 });
  // Spots on the left half are named on the left; the longer side hands over its extra names, so neither gets crowded
  const byX = [...moves].sort((a, b) => at(a.id).x - at(b.id).x);
  const half = Math.min(Math.ceil(moves.length / 2), Math.max(Math.floor(moves.length / 2), byX.filter((m) => at(m.id).x < 50).length));
  const sides = [byX.slice(0, half), byX.slice(half)].map((s) => s.sort((a, b) => at(a.id).y - at(b.id).y));
  const pinned = sides.flatMap((s, right) => s.map((m, i) => ({ ...m, right: !!right, y: s.length === 1 ? Math.min(74, Math.max(16, at(m.id).y - 8)) : 9 + (i * 76) / (s.length - 1), to: at(m.id) })));
  return (
    <div className="relative mx-auto aspect-[3/2] w-full max-w-[560px]" role="img" aria-label={moves.length ? `What changed the price: ${moves.map((m) => `${m.label} ${share(m.by)}`).join(", ")}` : `A drawing of the ${type}`}>
      <span aria-hidden className="absolute inset-x-0 h-px bg-brand-600/35" style={{ top: `${GROUND}%` }} />
      <span aria-hidden className="absolute inset-x-[4%] top-[96%] border-t border-dashed border-brand-600/40" />
      {type === "house" ? (
        <Image key={d.file} src={`/img/street/house-${d.file}-line.webp`} alt="" width={d.w} height={d.h} priority className="pop-in absolute left-1/2 h-auto -translate-x-1/2 transition-[width] duration-500" style={{ width: `${wide}%`, bottom: `${100 - GROUND}%` }} />
      ) : (
        <Plot marla={marla} />
      )}
      <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
        {pinned.map((m) => (
          <line key={m.id} x1={m.right ? 81 : 19} y1={m.y} x2={m.to.x} y2={Math.min(97, m.to.y)} stroke="#1875E5" strokeWidth="1" vectorEffect="non-scaling-stroke" className="pop-fade" />
        ))}
      </svg>
      {pinned.map((m) => (
        <span key={m.id} aria-hidden className="pop-fade absolute size-[7px] -translate-1/2 rounded-full border-2 border-white bg-brand-600" style={{ left: `${m.to.x}%`, top: `${Math.min(97, m.to.y)}%` }} />
      ))}
      {pinned.map((m) => (
        <span key={m.id} aria-hidden className={`pop-fade absolute w-[19%] -translate-y-1/2 text-[11.5px] leading-[1.25] text-ink transition-[top] duration-300 sm:text-[13px] ${m.right ? "right-0 pl-[5px] text-left" : "left-0 pr-[5px] text-right"}`} style={{ top: `${m.y}%` }}>
          {m.label} <b className={`font-semibold whitespace-nowrap tabular-nums ${tone(m.by)}`}>{share(m.by)}</b>
        </span>
      ))}
    </div>
  );
}

/** An empty plot, pegged out between two faint neighbours. */
function Plot({ marla }: { marla: number }) {
  const size = marla >= 20 && marla % 20 === 0 ? `${marla / 20} Kanal` : `${marla} Marla`;
  return (
    <>
      {["left-[19%]", "right-[19%]"].map((side) => (
        <Image key={side} src="/img/street/house-5-line.webp" alt="" width={281} height={383} className={`absolute h-auto w-[15%] opacity-40 ${side}`} style={{ bottom: `${100 - GROUND}%` }} />
      ))}
      <svg aria-hidden viewBox="0 0 300 200" className="pop-in absolute inset-0 size-full text-brand-600" fill="none" stroke="currentColor" strokeWidth="1.2">
        <path d="M112 118 H188 L210 180 H90 Z" fill="#fff" fillOpacity=".65" strokeDasharray="5 4" />
        {[[112, 118], [188, 118], [210, 180], [90, 180]].map(([x, y]) => (
          <path key={`${x}${y}`} d={`M${x} ${y} v-12 M${x} ${y - 12} h7 l-2 2.5 2 2.5 h-7`} strokeLinejoin="round" />
        ))}
        <path d="M128 170 q2 -7 4 0 M134 171 q2 -9 4 0 M168 142 q2 -7 4 0 M158 133 q2 -6 4 0" strokeWidth=".9" />
        <text x="150" y="158" textAnchor="middle" fill="currentColor" stroke="none" fontSize="12" fontWeight="600">
          {size}
        </text>
      </svg>
    </>
  );
}
