"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ArrowRight, CheckCircle2, MapPin, Wallet } from "lucide-react";
import { MotionRoot } from "../Motion";
import { SectionHead, Wrap } from "../site/kit";
import { Dropdown } from "../ui/Dropdown";
import type { Purpose } from "@/lib/listings";
import { BUDGETS, EMPTY, SEARCH_CITIES, SIZES, TYPES, areasIn, search, searchHref } from "@/lib/search";
import { requests as seed, type WantedRequest } from "@/lib/wanted";

const START = { purpose: "buy" as Purpose, city: "rawalpindi", area: "", type: "house", size: "10", budget: BUDGETS.buy[2].value, phone: "" };

/** Say what you want in one short form. Homes that already match show at once; the request joins the board below. */
export function WantedPage() {
  const [f, setF] = useState(START);
  const [sent, setSent] = useState(false);
  const [board, setBoard] = useState<WantedRequest[]>(seed);
  const [tab, setTab] = useState<"all" | "BUY" | "RENT">("all");
  const set = (p: Partial<typeof START>) => (setSent(false), setF({ ...f, ...p }));

  const areas = areasIn(f.city);
  const [min, max] = f.budget.split("-").map(Number);
  const q = { ...EMPTY, city: f.city, area: f.area, type: f.type, size: f.type === "flat" ? "" : f.size, min, max };
  const ready = search(f.purpose, q).length;
  const phoneOk = /^(\+92|0)?3\d{9}$/.test(f.phone.replace(/[\s-]/g, ""));

  const post = () => {
    const city = SEARCH_CITIES.find((c) => c.slug === f.city)!.name;
    const area = areas.find((a) => a.value === f.area)?.label;
    const size = q.size ? `${SIZES.find((s) => s.value === q.size)!.label} ` : "";
    const type = TYPES.find((t) => t.value === f.type)!.label.toLowerCase();
    const mine: WantedRequest = {
      id: "mine",
      initials: "ME",
      tint: "#1875e5",
      purpose: f.purpose === "buy" ? "BUY" : "RENT",
      title: `${size}${type} in ${area ?? city}`.replace(/^./, (c) => c.toUpperCase()),
      budget: `PKR ${BUDGETS[f.purpose].find((b) => b.value === f.budget)!.label}${f.purpose === "rent" ? " / month" : ""}`,
      place: area ? `${area}, ${city}` : city,
      tags: [],
      ago: "Just now",
      responses: 0,
      mine: true,
    };
    setBoard([mine, ...board.filter((r) => !r.mine)]);
    setTab("all");
    setSent(true);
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
          id="post"
          className="mt-[20px] scroll-mt-[100px] rounded-[18px] bg-[#EAF4FF] p-[16px] lg:mt-[28px] lg:p-[26px]"
        >
          <div className="grid grid-cols-2 gap-[12px] lg:grid-cols-4 lg:gap-[14px]">
            <Field label="I want to">
              <Dropdown label="I want to" value={f.purpose} onChange={(purpose) => set({ purpose, budget: BUDGETS[purpose][2].value })} options={[{ value: "buy", label: "Buy" }, { value: "rent", label: "Rent" }]} />
            </Field>
            <Field label="Type">
              <Dropdown label="Type" value={f.type} onChange={(type) => set({ type })} options={TYPES} align="right" />
            </Field>
            <Field label="City">
              <Dropdown label="City" value={f.city} onChange={(city) => set({ city, area: "" })} options={SEARCH_CITIES.map((c) => ({ value: c.slug, label: c.name }))} />
            </Field>
            <Field label="Society">
              <Dropdown label="Society" value={f.area} onChange={(area) => set({ area })} options={[{ value: "", label: "Any society" }, ...areas]} align="right" />
            </Field>
            {f.type !== "flat" && (
              <Field label="Size">
                <Dropdown label="Size" value={f.size} onChange={(size) => set({ size })} options={SIZES} />
              </Field>
            )}
            <Field label={f.purpose === "buy" ? "Budget (PKR)" : "Monthly rent (PKR)"}>
              <Dropdown label="Budget" value={f.budget} onChange={(budget) => set({ budget })} options={BUDGETS[f.purpose]} align="right" />
            </Field>
            <Field label="Your WhatsApp number" wide={f.type !== "flat"}>
              <input value={f.phone} onChange={(e) => set({ phone: e.target.value })} inputMode="tel" autoComplete="tel" placeholder="0300 1234567" aria-label="Your WhatsApp number" className="h-[44px] w-full rounded-[11px] border border-line bg-white px-[14px] text-[14px] text-ink outline-none focus:border-brand-500" />
            </Field>
            <button type="submit" disabled={!phoneOk} className="btn-primary h-[44px] self-end rounded-[11px] text-[14.5px] font-semibold disabled:opacity-50 max-lg:col-span-2">
              Post request
            </button>
          </div>
          <div className="mt-[14px] flex flex-wrap items-center gap-x-[18px] gap-y-[6px] text-[14px] text-ink" aria-live="polite">
            {sent && (
              <span className="flex items-center gap-[7px] font-semibold text-verified-dark">
                <CheckCircle2 className="size-[17px]" /> Posted. Your number stays private.
              </span>
            )}
            {ready > 0 && (
              <Link href={searchHref(f.purpose, q)} className="flex items-center gap-[6px] font-semibold text-brand-700 hover:underline">
                {ready} on Zamulk {ready === 1 ? "matches" : "match"} already <ArrowRight className="size-[15px]" />
              </Link>
            )}
          </div>
        </form>
      </Wrap>

      <Wrap className="sec-gap">
        <SectionHead
          title="What people want now"
          action={
            <div className="flex rounded-[11px] border border-line p-[3px]" role="group" aria-label="Show requests">
              {([["all", "All"], ["BUY", "To buy"], ["RENT", "To rent"]] as const).map(([v, l]) => (
                <button key={v} type="button" aria-pressed={tab === v} onClick={() => setTab(v)} className={`h-[36px] rounded-[8px] px-[16px] text-[13.5px] font-medium ${tab === v ? "bg-brand-600 text-white" : "text-ink hover:bg-page"}`}>{l}</button>
              ))}
            </div>
          }
        />
        <div className="mt-[16px] grid gap-[14px] sm:grid-cols-2 lg:grid-cols-3 lg:gap-[16px]">
          {board
            .filter((r) => tab === "all" || r.purpose === tab)
            .slice(0, 6)
            .map((r) => (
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
      </Wrap>
      <MotionRoot />
    </main>
  );
}

const Field = ({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) => (
  <div className={`min-w-0 ${wide ? "max-lg:col-span-2" : ""}`}>
    <div className="mb-[6px] truncate text-[13px] font-medium text-ink">{label}</div>
    {children}
  </div>
);
