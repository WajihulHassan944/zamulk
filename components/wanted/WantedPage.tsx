"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Building2, CheckCircle2, MapPin, Wallet } from "lucide-react";
import { MotionRoot } from "../Motion";
import { SectionHead, Wrap } from "../site/kit";
import { FilterButtons } from "../search/Filters";
import { LocationBox } from "../search/LocationBox";
import { Dropdown } from "../ui/Dropdown";
import { Tabs } from "../ui/Tabs";
import { areaOf } from "@/lib/areas";
import { GROUPS, groupOf, typeLabel, type Group } from "@/lib/kinds";
import type { Purpose } from "@/lib/listings";
import { EMPTY, FEATURES, SEARCH_CITIES, bedsText, picks, priceText, search, searchHref, sizeText, slugify, toggle, type Query } from "@/lib/search";
import { requests as seed, type WantedRequest } from "@/lib/wanted";

const PAGE = 6;

/** Say what you want in one short form. Homes that already match show at once; the request joins the board below. */
export function WantedPage() {
  const [purpose, setPurpose] = useState<Purpose>("buy");
  const [q, setQ] = useState<Query>(EMPTY);
  const [phone, setPhone] = useState("");
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);
  const [mine, setMine] = useState<WantedRequest[]>([]);
  const set = (next: Partial<Query>) => (setSent(false), setQ((was) => ({ ...was, ...next })));

  const area = areaOf(q.city, q.area);
  const city = SEARCH_CITIES.find((c) => c.slug === q.city);
  const ready = useMemo(() => (q.city || q.type ? search(purpose, q).length : 0), [purpose, q]);
  const phoneOk = /^(\+92|0)?3\d{9}$/.test(phone.replace(/[\s-]/g, ""));
  const missing = !city ? "Choose a city or society first." : !q.type ? "Choose a property type." : !phoneOk ? "Enter your WhatsApp number, like 0300 1234567." : "";

  const post = () => {
    setTried(true);
    if (missing || !city) return;
    const size = sizeText(q);
    const title = [/^Up|\+$/.test(size) ? "" : size, bedsText(q), typeLabel(q.type)!.toLowerCase(), "in", area?.name ?? city.name].filter(Boolean).join(" ");
    const place = area ? `${area.name}, ${city.name}` : city.name;
    setMine((m) => [
      {
        id: `mine-${m.length}`,
        initials: "ME",
        tint: "#1875e5",
        purpose: purpose === "buy" ? "BUY" : "RENT",
        title: title.replace(/^./, (c) => c.toUpperCase()),
        city: city.slug,
        kind: groupOf(q.type) ?? "homes",
        budget: priceText(q) ? `PKR ${priceText(q)}${purpose === "rent" ? " / month" : ""}` : "Any budget",
        place,
        tags: FEATURES.filter((f) => picks(q.tags).includes(slugify(f))),
        ago: "Just now",
        responses: 0,
        mine: true,
      },
      ...m,
    ]);
    setSent(true);
    setTried(false);
  };

  return (
    <main className="pb-[44px] lg:pb-[64px]">
      <Wrap className="pt-[24px] lg:pt-[40px]">
        <h1 className="font-display text-[28px] leading-tight font-bold text-ink lg:text-[40px]">Tell us what you need</h1>
        <p className="mt-[8px] text-[15px] text-muted">Agents who have it reply to you on WhatsApp. It’s free.</p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            post();
          }}
          noValidate
          id="post"
          className="mt-[20px] scroll-mt-[100px] rounded-[18px] bg-[#EAF4FF] p-[16px] lg:mt-[28px] lg:p-[26px]"
        >
          <div className="grid gap-[8px] sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-[10px]">
            <div className="flex h-[44px] rounded-[10px] border border-[#d9e1ec] bg-white p-[3px] lg:h-[42px]" role="group" aria-label="I want to">
              {([["buy", "Buy"], ["rent", "Rent"]] as const).map(([v, l]) => (
                <button key={v} type="button" aria-pressed={purpose === v} onClick={() => (setPurpose(v), set({ min: 0, max: 0 }))} className={`flex-1 rounded-[7px] text-[14px] font-medium transition-colors ${purpose === v ? "bg-brand-600 text-white" : "text-ink hover:bg-page"}`}>
                  {l}
                </button>
              ))}
            </div>
            <LocationBox purpose={purpose} q={q} set={set} plain />
          </div>
          <div className="mt-[8px] grid grid-cols-2 gap-[8px] sm:mt-[10px] sm:gap-[10px] lg:grid-cols-4">
            <FilterButtons purpose={purpose} q={q} set={set} basic />
          </div>
          <fieldset className="mt-[16px]">
            <legend className="text-[13.5px] font-medium text-ink">Must have</legend>
            <div className="mt-[8px] flex flex-wrap gap-[7px]">
              {FEATURES.map((f) => {
                const on = picks(q.tags).includes(slugify(f));
                return (
                  <button key={f} type="button" aria-pressed={on} onClick={() => set({ tags: toggle(q.tags, slugify(f)) })} className={`h-[36px] rounded-full border px-[14px] text-[13.5px] transition ${on ? "border-brand-600 bg-brand-600 text-white" : "border-[#cfdff2] bg-white text-ink hover:border-brand-400"}`}>
                    {f}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <div className="mt-[18px] flex flex-col gap-[10px] border-t border-[#cfe2f7] pt-[18px] sm:flex-row sm:items-end">
            <label className="block sm:w-[280px]">
              <span className="mb-[6px] block text-[13.5px] font-medium text-ink">Your WhatsApp number</span>
              <input value={phone} onChange={(e) => (setPhone(e.target.value), setSent(false))} inputMode="tel" autoComplete="tel" placeholder="0300 1234567" aria-invalid={tried && !phoneOk} aria-describedby="wanted-note" className="h-[46px] w-full rounded-[11px] border border-[#d9e1ec] bg-white px-[14px] text-[16px] text-ink outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-400/15 sm:text-[14.5px]" />
            </label>
            <button type="submit" className="btn-primary h-[46px] rounded-[11px] px-[30px] text-[14.5px] font-semibold">
              Post request
            </button>
            {ready > 0 && (
              <Link href={searchHref(purpose, q)} className="flex min-h-[46px] items-center gap-[6px] text-[14px] font-semibold text-brand-700 hover:underline sm:ml-auto">
                {ready.toLocaleString("en-US")} on Zamulk {ready === 1 ? "matches" : "match"} already <ArrowRight className="size-[15px]" />
              </Link>
            )}
          </div>
          <p id="wanted-note" aria-live="polite" className="mt-[10px] min-h-[20px] text-[13.5px]">
            {sent ? (
              <span className="flex items-center gap-[7px] font-semibold text-verified-dark">
                <CheckCircle2 className="size-[17px]" /> Posted. Your number stays private.
              </span>
            ) : tried && missing ? (
              <span className="font-medium text-[#b42318]">{missing}</span>
            ) : (
              <span className="text-ink/70">Your number is never shown on this page.</span>
            )}
          </p>
        </form>
      </Wrap>

      <Board mine={mine} />
      <MotionRoot />
    </main>
  );
}

type Show = "all" | "BUY" | "RENT";

/** Everyone's requests, for owners and agents looking for a buyer. */
function Board({ mine }: { mine: WantedRequest[] }) {
  const [f, setF] = useState<{ show: Show; city: string; kind: "" | Group }>({ show: "all", city: "", kind: "" });
  const [n, setN] = useState(PAGE);
  const all = [...mine, ...seed];
  const fits = (r: WantedRequest, g: typeof f) => (g.show === "all" || r.purpose === g.show) && (!g.city || r.city === g.city) && (!g.kind || r.kind === g.kind);
  const count = (over: Partial<typeof f>) => all.filter((r) => fits(r, { ...f, ...over })).length;
  const set = (next: Partial<typeof f>) => (setF({ ...f, ...next }), setN(PAGE));
  const list = all.filter((r) => fits(r, f));

  return (
    <Wrap className="sec-gap">
      <SectionHead title="What people want now" />
      <div className="mt-[14px] flex flex-wrap items-center gap-[10px]">
        <Tabs
          label="Show requests"
          value={f.show}
          onChange={(show) => set({ show })}
          options={[
            { value: "all", label: "All", n: count({ show: "all" }) },
            { value: "BUY", label: "To buy", n: count({ show: "BUY" }) },
            { value: "RENT", label: "To rent", n: count({ show: "RENT" }) },
          ]}
        />
        <div className="grid grid-cols-2 gap-[8px] max-sm:w-full sm:ml-auto sm:w-[400px]">
          <Dropdown label="City" value={f.city} onChange={(city) => set({ city })} icon={<MapPin className="size-[16px]" strokeWidth={1.8} />} options={[{ value: "", label: "All cities" }, ...SEARCH_CITIES.map((c) => ({ value: c.slug as string, label: c.name as string, hint: String(count({ city: c.slug })) })).filter((o) => o.hint !== "0" || o.value === f.city)]} />
          <Dropdown label="Type" value={f.kind} onChange={(kind) => set({ kind })} icon={<Building2 className="size-[16px]" strokeWidth={1.8} />} align="right" options={[{ value: "" as const, label: "Any type" }, ...GROUPS.map((g) => ({ value: g.value, label: g.label, hint: String(count({ kind: g.value })) })).filter((o) => o.hint !== "0" || o.value === f.kind)]} />
        </div>
      </div>
      {list.length ? (
        <div className="mt-[16px] grid gap-[14px] sm:grid-cols-2 lg:grid-cols-3 lg:gap-[16px]">
          {list.slice(0, n).map((r) => (
            <article key={r.id} className={`flex flex-col rounded-[16px] border p-[18px] ${r.mine ? "border-brand-400 bg-brand-50/50" : "border-line"}`}>
              <div className="flex items-center justify-between text-[13px] text-muted">
                <span className="font-medium text-brand-700">{r.mine ? "Your request" : r.purpose === "BUY" ? "To buy" : "To rent"}</span>
                {r.ago}
              </div>
              <h3 className="mt-[8px] text-[16.5px] font-semibold text-ink">{r.title}</h3>
              <p className="mt-[8px] flex items-center gap-[7px] text-[14px] text-ink"><Wallet className="size-[15px] text-brand-600" /> {r.budget}</p>
              <p className="mt-[5px] flex items-center gap-[7px] text-[14px] text-muted"><MapPin className="size-[15px]" /> {r.place}</p>
              {r.tags.length > 0 && <p className="mt-[8px] text-[13.5px] text-muted">{r.tags.join(" · ")}</p>}
              {!r.mine && (
                <Link href="/add-property" className="mt-auto flex items-center gap-[6px] pt-[14px] text-[14px] font-semibold text-brand-600 hover:underline">
                  I have this property <ArrowRight className="size-[15px]" />
                </Link>
              )}
            </article>
          ))}
        </div>
      ) : (
        <p className="mt-[16px] rounded-[16px] border border-line px-[20px] py-[36px] text-center text-[14px] text-muted">Nobody is looking for that right now.</p>
      )}
      {list.length > n && (
        <button type="button" onClick={() => setN(n + PAGE)} className="mx-auto mt-[20px] block h-[44px] rounded-[11px] border border-brand-600 px-[26px] text-[14px] font-semibold text-brand-600 transition hover:bg-brand-600 hover:text-white">
          Show more
        </button>
      )}
    </Wrap>
  );
}
