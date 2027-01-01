"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BadgeCheck, Bell, Building2, Check, CreditCard, Download, MapPin, MessageCircle, Phone, Star } from "lucide-react";
import { useRef, useState } from "react";
import { WhatsAppIcon } from "../icons";
import { account, showPhone, useAccount } from "@/lib/account";
import { lastOf, liveOf, propose, useChanges } from "@/lib/changes";
import { AGENCY, SAMPLE_AGENCY, answersOf, problems, tidy, type Values } from "@/lib/profile";
import { areasIn } from "@/lib/search";
import { ChangeNote } from "../ui/ChangeNote";
import { Questions, showFirst, without } from "../ui/Questions";
import { useDesk } from "./store";

const TABS = [
  { id: "profile", label: "Agency profile", icon: Building2 },
  { id: "whatsapp", label: "WhatsApp", icon: MessageCircle },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "billing", label: "Billing & plan", icon: CreditCard },
] as const;
type Tab = (typeof TABS)[number]["id"];

export function Settings() {
  const me = useAccount().user?.phone;
  const params = useSearchParams();
  const initial = TABS.find((t) => t.id === params.get("tab"))?.id ?? "profile";
  const [tab, setTab] = useState<Tab>(initial);
  return (
    <div className="desk-page">
      <div>
        <h1 className="text-[26px] font-bold text-ink">Settings</h1>
        <p className="text-[14px] text-muted">Your agency’s public profile, WhatsApp, alerts and billing.</p>
      </div>
      <div className="mt-[14px] grid grid-cols-1 items-start gap-[14px] sm:mt-[16px] lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav className="desk-tree desk-card p-[6px] lg:sticky lg:top-[88px]" aria-label="Settings sections">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} aria-current={tab === t.id ? "page" : undefined} className={`flex w-full items-center gap-[10px] rounded-[10px] px-[12px] py-[10px] text-left text-[14px] transition ${tab === t.id ? "bg-brand-50 font-semibold text-brand-700" : "text-ink hover:bg-page"}`}>
              <t.icon className="size-[17px]" /> {t.label}
            </button>
          ))}
        </nav>
        <div key={tab} className="tick-in">
          {tab === "profile" && <Profile key={me} />}
          {tab === "whatsapp" && <WhatsApp />}
          {tab === "notifications" && <Notifications />}
          {tab === "billing" && <Billing />}
        </div>
      </div>
    </div>
  );
}

/** Asked at sign-up and kept here. Services, hours, languages and the year are on the agency page. */
const asksOf = (id: string) => AGENCY.find((p) => p.id === id)!.asks.filter((a) => !a.page && a.key !== "phone" && a.key !== "areas");
const MORE = [{ title: "Role and contact", asks: asksOf("firm") }, { title: "Your work", asks: asksOf("work") }, { title: "Registration", note: "Only our team sees this.", asks: asksOf("papers") }];
const ASKS = MORE.flatMap((m) => m.asks);
const KEYS = ASKS.map((a) => a.key as string);
const onlyMore = (v: Values) => Object.fromEntries(KEYS.map((k) => [k, v[k]]));

const input = "mt-[4px] h-[42px] w-full rounded-[10px] border border-[#d5deea] px-[12px] text-[14px] font-normal text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10";

function Profile() {
  const { toast, register } = useDesk();
  const { user } = useAccount();
  const own = user?.role === "agent" ? user : null;
  const all = useChanges();
  // What is on the site now. For an approved agency, changes to it wait for approval
  const a = own?.agency;
  const first = own
    ? { name: a?.name ?? "", tagline: a?.tagline ?? (a?.areas.length ? `Homes in ${a.areas.slice(0, 2).join(" and ")}`.slice(0, 60) : ""), office: a?.office ?? "", phone: a?.phone ?? showPhone(own.phone), areas: a?.areas ?? [] }
    : liveOf(all, "agency", "sample-enclave", { name: "Enclave Properties", tagline: "Bahria Town & DHA specialists since 2011", office: "Office 14, Business District, Bahria Town Phase 8", phone: "+92 51 •••• 4410", areas: ["Bahria Town Ph 8", "Bahria Town Ph 7", "DHA Phase 2"] });
  const last = lastOf(all, "agency", own?.phone ?? "sample-enclave");
  const firstMore = onlyMore(own ? answersOf(AGENCY, a) : liveOf(all, "agency", "sample-enclave", SAMPLE_AGENCY as Values));
  const [more, setMore] = useState<Values>(last?.status === "Waiting" ? { ...firstMore, ...onlyMore({ ...firstMore, ...last.next }) } : firstMore);
  const [bad, setBad] = useState<Record<string, string>>({});
  const box = useRef<HTMLElement>(null);
  const areas = own ? [...new Set([...areasIn(own.city ?? "").map((x) => x.label).slice(0, 12), ...(a?.areas ?? [])])] : ["Bahria Town Ph 8", "Bahria Town Ph 7", "DHA Phase 2", "Park View City", "Gulberg Greens"];
  const [f, setF] = useState(last?.status === "Waiting" ? { ...first, ...last.next } : first);
  const [dirty, setDirty] = useState(false);
  const set = (k: keyof typeof f, v: string) => {
    setF({ ...f, [k]: v });
    setDirty(true);
  };
  const live = register.filter((r) => r.published).length;
  return (
    <div className="grid grid-cols-1 items-start gap-[14px] xl:grid-cols-[minmax(0,1fr)_340px]">
      <section ref={box} className="desk-card p-[20px]">
        <h2 className="text-[17px] font-bold text-ink">Agency profile</h2>
        <p className="text-[13px] text-muted">Shown on your listings and in the agency directory.</p>
        <ChangeNote last={last} className="mt-[12px]" />
        <div className="mt-[14px] grid grid-cols-1 gap-[12px] text-[12.5px] font-semibold text-ink sm:grid-cols-2">
          <label>
            Agency name
            <input value={f.name} onChange={(e) => set("name", e.target.value)} className={input} />
          </label>
          <label>
            Office phone
            <input value={f.phone} onChange={(e) => set("phone", e.target.value)} className={input} />
          </label>
          <label className="sm:col-span-2">
            Tagline
            <input value={f.tagline} maxLength={60} onChange={(e) => set("tagline", e.target.value)} className={input} />
            <span className="mt-[3px] block text-right text-[11px] font-normal text-muted">{f.tagline.length}/60</span>
          </label>
          <label className="sm:col-span-2">
            Office address
            <input value={f.office} onChange={(e) => set("office", e.target.value)} className={input} />
          </label>
          <div className="sm:col-span-2">
            Areas you cover
            <div className="mt-[6px] flex flex-wrap gap-[6px]">
              {areas.map((a) => {
                const on = f.areas.includes(a);
                return (
                  <button
                    key={a}
                    onClick={() => {
                      setF({ ...f, areas: on ? f.areas.filter((x) => x !== a) : [...f.areas, a] });
                      setDirty(true);
                    }}
                    aria-pressed={on}
                    className={`flex h-[32px] items-center gap-[5px] rounded-[9px] border px-[10px] text-[12.5px] transition ${on ? "border-brand-500 bg-brand-50 text-brand-700" : "border-line text-ink/75 hover:border-brand-200"}`}
                  >
                    {on && <Check className="size-[12px]" strokeWidth={3} />} {a}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        {MORE.map((m) => (
          <div key={m.title} className="mt-[24px] border-t border-line pt-[20px]">
            <h3 className="text-[15.5px] font-semibold text-ink">{m.title}</h3>
            {m.note && <p className="text-[13px] text-muted">{m.note}</p>}
            <div className="mt-[14px]">
              <Questions small asks={m.asks} v={more} bad={bad} onChange={(next) => (setMore({ ...more, ...next }), setBad(without(bad, next)), setDirty(true))} />
            </div>
          </div>
        ))}
        <button
          disabled={!dirty}
          onClick={() => {
            const wrong = { ...problems(ASKS, more, firstMore), ...(own && !f.name.trim() && { name: "Enter a name." }) };
            setBad(wrong);
            if (Object.keys(wrong).length) return void showFirst(box.current);
            setDirty(false);
            const told = onlyMore(tidy(AGENCY, more) as Values);
            const next = { name: f.name.trim(), office: f.office.trim(), areas: f.areas, tagline: f.tagline.trim(), phone: f.phone.trim() };
            // Not approved yet: the team is still looking at it, so it can simply change
            if (own && !own.agency?.verified) {
              account.update({ agency: { city: "", verified: false, ...own.agency, ...told, ...next } });
              return toast("Saved. We check these details before your green tick.");
            }
            propose({ kind: "agency", key: own?.phone ?? "sample-enclave", name: first.name, was: { ...first, ...firstMore }, next: { ...next, ...told }, papers: own?.agency?.papers });
            toast("Sent for approval. Buyers see the old details until then.", "info");
          }}
          className="btn-primary mt-[18px] h-[42px] rounded-[11px] px-[20px] text-[14px] font-semibold disabled:opacity-45"
        >
          {own && !own.agency?.verified ? "Save changes" : "Send for approval"}
        </button>
        <p className="mt-[10px] text-[13px] text-muted">
          Photos, services, languages, hours and papers are on your{" "}
          <Link href="/desk/agency" className="font-medium text-brand-600 hover:underline">
            agency page
          </Link>
          .
        </p>
      </section>

      <aside className="xl:sticky xl:top-[88px]">
        <div className="mb-[6px] text-[12px] font-semibold text-muted">Live preview · agency directory</div>
        <div className="desk-card overflow-hidden">
          <div className="relative h-[90px]">
            <Image src="/img/office-1.jpg" alt="" fill sizes="340px" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b1f3a]/60 to-transparent" />
          </div>
          <div className="relative px-[16px] pb-[16px]">
            <span className="-mt-[26px] grid size-[52px] place-items-center rounded-[14px] border-[3px] border-white bg-[#0b1f3a] text-[18px] font-black text-white shadow-card">
              {f.name
                .split(" ")
                .map((w) => w[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </span>
            <div className="mt-[6px] flex items-center gap-[5px] text-[16px] font-bold text-ink">
              {f.name || "Your agency"} {(!own || own.agency?.verified) && <BadgeCheck className="size-[17px] text-verified" />}
            </div>
            <div className="text-[12.5px] text-ink/70">{f.tagline}</div>
            <div className="mt-[8px] flex items-center gap-[5px] text-[12px] text-muted">
              <MapPin className="size-[13px] shrink-0" /> <span className="truncate">{f.office}</span>
            </div>
            <div className="mt-[8px] flex flex-wrap gap-[4px]">
              {f.areas.map((a) => (
                <span key={a} className="pop-in rounded-[6px] bg-page px-[6px] py-px text-[11px] font-semibold text-ink/70">
                  {a}
                </span>
              ))}
            </div>
            {own ? (
              <p className="mt-[10px] border-t border-line pt-[10px] text-[12.5px] text-muted">{own.agency?.verified ? "Your rating appears after your first deals." : "The green tick appears once we’ve visited your office."}</p>
            ) : (
              <div className="mt-[10px] grid grid-cols-3 border-t border-line pt-[10px] text-center text-[11.5px] text-muted">
                <span>
                  <b className="block text-[15px] text-ink">{live}</b>live
                </span>
                <span>
                  <b className="flex items-center justify-center gap-[2px] text-[15px] text-ink">
                    4.8 <Star className="size-[12px] fill-[#f59e0b] text-[#f59e0b]" />
                  </b>
                  rating
                </span>
                <span>
                  <b className="block text-[15px] text-ink">12 min</b>reply
                </span>
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}

function WhatsApp() {
  const { toast } = useDesk();
  const [auto, setAuto] = useState(true);
  const [msg, setMsg] = useState("Assalam o Alaikum! Thanks for contacting Enclave Properties. An agent will reply within 15 minutes. Meanwhile, browse our verified listings on Zamulk.");
  const [route, setRoute] = useState<"round" | "area" | "owner">("round");
  return (
    <div className="grid grid-cols-1 items-start gap-[14px] xl:grid-cols-[minmax(0,1fr)_320px]">
      <section className="desk-card p-[20px]">
        <div className="flex items-center gap-[12px] rounded-[12px] bg-[#f1fbf5] p-[12px]">
          <span className="grid size-[40px] place-items-center rounded-full bg-[#1faa53] text-white">
            <WhatsAppIcon className="size-[20px]" />
          </span>
          <div>
            <div className="text-[14px] font-bold text-ink">WhatsApp Business connected</div>
            <div className="flex items-center gap-[5px] text-[12.5px] text-muted">
              <Phone className="size-[12px]" /> +92 300 •••• 410 · synced 2 min ago
            </div>
          </div>
          <span className="ml-auto flex items-center gap-[5px] text-[12.5px] font-semibold text-verified-dark">
            <span className="size-[7px] rounded-full bg-verified" /> Live
          </span>
        </div>

        <h3 className="mt-[18px] text-[14.5px] font-bold text-ink">New chats go to</h3>
        <div className="mt-[8px] grid grid-cols-3 gap-[8px]">
          {(
            [
              ["round", "Round robin", "Spread evenly across agents"],
              ["area", "By area", "Agent who covers that block"],
              ["owner", "Me first", "Owner assigns by hand"],
            ] as const
          ).map(([id, t, d]) => (
            <button
              key={id}
              onClick={() => {
                setRoute(id);
                toast(`New WhatsApp leads: ${t.toLowerCase()}`);
              }}
              aria-pressed={route === id}
              className={`rounded-[12px] border p-[11px] text-left transition ${route === id ? "border-brand-500 bg-brand-50" : "border-line hover:border-brand-200"}`}
            >
              <span className="flex items-center gap-[5px] text-[13.5px] font-semibold text-ink">
                {t} {route === id && <Check className="pop-in size-[13px] text-brand-600" strokeWidth={3} />}
              </span>
              <span className="text-[12px] text-muted">{d}</span>
            </button>
          ))}
        </div>

        <div className="mt-[18px] flex items-center">
          <div>
            <h3 className="text-[14.5px] font-bold text-ink">Instant auto-reply</h3>
            <p className="text-[12.5px] text-muted">Sent the moment a new chat arrives, so the first-reply timer starts calm.</p>
          </div>
          <button role="switch" aria-checked={auto} aria-label="Instant auto-reply" onClick={() => setAuto(!auto)} className="mini-switch ml-auto" />
        </div>
        <textarea value={msg} onChange={(e) => setMsg(e.target.value.slice(0, 300))} disabled={!auto} rows={4} className="mt-[8px] w-full resize-none rounded-[11px] border border-line p-[10px] text-[13.5px] outline-none focus:border-brand-400 disabled:opacity-50" />
        <div className="flex justify-between text-[11.5px] text-muted">
          <span>Tip: keep it under 2 lines on a phone</span>
          <span>{msg.length}/300</span>
        </div>
        <button onClick={() => toast("Auto-reply saved")} className="btn-primary mt-[12px] h-[40px] rounded-[10px] px-[18px] text-[14px] font-semibold">
          Save
        </button>
      </section>
      <aside className="xl:sticky xl:top-[88px]">
        <div className="mb-[6px] text-[12px] font-semibold text-muted">What the client sees</div>
        <div className="wa-thread space-y-[8px] rounded-[16px] p-[12px]">
          <div className="flex">
            <span className="max-w-[85%] rounded-[12px] rounded-tl-[3px] bg-white px-[10px] py-[6px] text-[12.5px] shadow-[0_1px_1px_rgb(0_0_0/0.06)]">Is the 10 Marla in Overseas A still available?</span>
          </div>
          {auto && (
            <div key={msg.length > 0 ? "on" : "off"} className="tick-in flex justify-end">
              <span className="max-w-[88%] rounded-[12px] rounded-tr-[3px] bg-[#d9fdd3] px-[10px] py-[6px] text-[12.5px] leading-[1.45] whitespace-pre-wrap shadow-[0_1px_1px_rgb(0_0_0/0.06)]">
                {msg || "…"}
                <span className="mt-[2px] block text-right text-[10px] text-ink/45">now ✓✓</span>
              </span>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

function Notifications() {
  const { toast } = useDesk();
  const rows = [
    ["New lead on WhatsApp or Zamulk", true, true],
    ["Reply timer about to run out", true, true],
    ["A Wanted request matches your stock", true, false],
    ["Listing needs re-confirming", false, true],
    ["Commission marked paid", false, true],
    ["Weekly performance summary", false, true],
  ] as const;
  const [s, setS] = useState(rows.map((r) => [r[1], r[2]]));
  return (
    <section className="desk-card p-[14px] sm:p-[20px]">
      <h2 className="text-[17px] font-bold text-ink">Notifications</h2>
      <p className="text-[13px] text-muted">Choose where each alert reaches you.</p>
      <div className="mt-[12px] grid grid-cols-[minmax(0,1fr)_76px_76px] text-[12.5px] sm:grid-cols-[1fr_110px_110px] sm:text-[13.5px]">
        <span />
        <span className="pb-[8px] text-center text-[12px] font-bold text-muted">WhatsApp</span>
        <span className="pb-[8px] text-center text-[12px] font-bold text-muted">Email</span>
        {rows.map((r, i) => (
          <div key={r[0]} className="contents">
            <span className="border-t border-line py-[12px] font-semibold text-ink">{r[0]}</span>
            {[0, 1].map((c) => (
              <span key={c} className="grid place-items-center border-t border-line">
                <button
                  role="switch"
                  aria-checked={s[i][c]}
                  aria-label={`${r[0]} by ${c ? "email" : "WhatsApp"}`}
                  onClick={() => {
                    setS(s.map((row, j) => (j === i ? row.map((v, k) => (k === c ? !v : v)) : row)));
                    toast("Saved");
                  }}
                  className="mini-switch"
                />
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

const PLANS = [
  { id: "solo", name: "Solo", price: 2500, seats: "1 login", feats: ["Property register", "Leads & WhatsApp", "1 featured slot"] },
  { id: "agency", name: "Agency", price: 4000, seats: "3+1 logins", feats: ["Everything in Solo", "Team roles & permissions", "3 featured slots", "Commission ledger"] },
  { id: "pro", name: "Agency Pro", price: 8000, seats: "10 logins", feats: ["Everything in Agency", "Multiple offices", "10 featured slots", "Priority verification"] },
] as const;
const INVOICES = [
  { id: "INV-2026-12", date: "1 Dec 2026", amount: 4000 },
  { id: "INV-2026-11", date: "1 Nov 2026", amount: 4000 },
  { id: "INV-2026-10", date: "1 Oct 2026", amount: 4000 },
];

function Billing() {
  const { toast } = useDesk();
  const [plan, setPlan] = useState<(typeof PLANS)[number]["id"]>("agency");
  const [yearly, setYearly] = useState(false);
  const [pending, setPending] = useState<(typeof PLANS)[number]["id"] | null>(null);
  const price = (p: number) => (yearly ? Math.round((p * 10) / 12) : p);
  const cur = PLANS.find((p) => p.id === plan)!;
  const target = PLANS.find((p) => p.id === pending);
  // 21 of 31 days left in December.
  const prorate = target ? Math.max(0, Math.round(((target.price - cur.price) * 21) / 31)) : 0;
  const usage = [
    { label: "Logins", used: 4, of: plan === "solo" ? 1 : plan === "agency" ? 4 : 10 },
    { label: "Featured slots", used: 2, of: plan === "solo" ? 1 : plan === "agency" ? 3 : 10 },
    { label: "Register", used: 312, of: plan === "pro" ? 2000 : 500 },
  ];

  return (
    <div className="space-y-[14px]">
      <section className="desk-card flex items-center gap-[18px] p-[20px]">
        <div>
          <div className="text-[12.5px] font-semibold text-muted">Current plan</div>
          <div key={plan} className="tick-in text-[22px] font-bold text-ink">
            {cur.name} · PKR {cur.price.toLocaleString("en-IN")}
            <span className="text-[14px] font-semibold text-muted">/month</span>
          </div>
          <div className="text-[12.5px] text-muted">Renews 1 Jan 2027 · paid by bank transfer</div>
        </div>
        <div className="grid w-full grid-cols-3 gap-[8px] sm:gap-[14px] lg:ml-auto lg:w-[460px]">
          {usage.map((u) => {
            const p = Math.min(100, (u.used / u.of) * 100);
            return (
              <div key={u.label}>
                <div className="flex justify-between text-[12px]">
                  <span className="font-semibold text-ink">{u.label}</span>
                  <span className={`tabular-nums ${u.used > u.of ? "font-bold text-[#dc2626]" : "text-muted"}`}>
                    {u.used}/{u.of}
                  </span>
                </div>
                <div className="mt-[5px] h-[7px] overflow-hidden rounded-full bg-[#eef2f8]">
                  <span className={`block h-full rounded-full transition-[width] duration-700 ${u.used > u.of ? "bg-[#ef4444]" : p >= 90 ? "bg-[#f59e0b]" : "bg-brand-600"}`} style={{ width: `${p}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="desk-card p-[20px]">
        <div className="flex items-center">
          <h2 className="text-[17px] font-bold text-ink">Plans</h2>
          <div className="relative grid h-[38px] grid-cols-2 rounded-[10px] sm:ml-auto border border-line p-[3px] text-[13px] font-semibold">
            <span className="seg-thumb absolute top-[3px] bottom-[3px] left-[3px] w-[calc((100%-6px)/2)] rounded-[7px]" style={{ transform: `translateX(${yearly ? 100 : 0}%)` }} />
            <button onClick={() => setYearly(false)} className={`relative z-10 px-[14px] ${!yearly ? "text-white" : "text-ink/80"}`}>
              Monthly
            </button>
            <button onClick={() => setYearly(true)} className={`relative z-10 px-[14px] ${yearly ? "text-white" : "text-ink/80"}`}>
              Yearly · 2 months free
            </button>
          </div>
        </div>
        <div className="mt-[14px] grid grid-cols-1 gap-[12px] md:grid-cols-3">
          {PLANS.map((p) => {
            const isCur = p.id === plan;
            return (
              <div key={p.id} className={`relative rounded-[16px] border p-[16px] transition ${isCur ? "border-brand-500 bg-brand-50/60 ring-4 ring-brand-500/10" : "border-line hover:border-brand-200"}`}>
                {isCur && <span className="absolute -top-[10px] left-[16px] rounded-full bg-brand-600 px-[9px] py-px text-[11px] font-bold text-white">Current</span>}
                <div className="text-[15px] font-bold text-ink">{p.name}</div>
                <div className="mt-[4px] text-[24px] font-bold text-ink tabular-nums">
                  PKR {price(p.price).toLocaleString("en-IN")}
                  <span className="text-[13px] font-semibold text-muted">/mo</span>
                </div>
                <div className="text-[12px] text-muted">{yearly ? `PKR ${(p.price * 10).toLocaleString("en-IN")} billed yearly` : "Billed monthly"}</div>
                <div className="mt-[8px] text-[12.5px] font-semibold text-brand-700">{p.seats}</div>
                <ul className="mt-[6px] space-y-[4px] text-[12.5px] text-ink/80">
                  {p.feats.map((f) => (
                    <li key={f} className="flex items-center gap-[6px]">
                      <Check className="size-[13px] text-verified" strokeWidth={3} /> {f}
                    </li>
                  ))}
                </ul>
                <button disabled={isCur} onClick={() => setPending(p.id)} className={`mt-[12px] h-[38px] w-full rounded-[10px] text-[13.5px] font-semibold transition ${isCur ? "bg-white text-muted" : p.price > cur.price ? "btn-primary" : "border border-line text-ink hover:border-brand-400"}`}>
                  {isCur ? "Your plan" : p.price > cur.price ? `Upgrade to ${p.name}` : `Switch to ${p.name}`}
                </button>
              </div>
            );
          })}
        </div>
        {target && (
          <div className="pop-in mt-[14px] flex items-center gap-[14px] rounded-[14px] border border-brand-200 bg-brand-50 p-[14px]">
            <div className="text-[13.5px] text-ink">
              <b>
                {cur.name} → {target.name}
              </b>
              <span className="block text-[12.5px] text-ink/70">
                {target.price > cur.price ? `PKR ${prorate.toLocaleString("en-IN")} today for the rest of December, then PKR ${target.price.toLocaleString("en-IN")}/month from 1 Jan.` : `Takes effect on 1 Jan 2027. ${target.id === "solo" ? "3 team logins will be paused." : ""}`}
              </span>
            </div>
            <button onClick={() => setPending(null)} className="ml-auto h-[38px] rounded-[10px] px-[14px] text-[13px] font-semibold text-ink hover:bg-white">
              Cancel
            </button>
            <button
              onClick={() => {
                setPlan(target.id);
                setPending(null);
                toast(`Plan changed to ${target.name}`);
              }}
              className="btn-primary h-[38px] rounded-[10px] px-[16px] text-[13px] font-semibold"
            >
              Confirm change
            </button>
          </div>
        )}
      </section>

      <section className="desk-card overflow-hidden">
        <h2 className="p-[16px] pb-[8px] text-[17px] font-bold text-ink">Invoices</h2>
        <table className="desk-table w-full border-collapse">
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Date</th>
              <th>Plan</th>
              <th>Amount</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {INVOICES.map((v) => (
              <tr key={v.id} className="cursor-default">
                <td className="font-semibold">{v.id}</td>
                <td>{v.date}</td>
                <td>Agency · monthly</td>
                <td className="tabular-nums">PKR {v.amount.toLocaleString("en-IN")}</td>
                <td>
                  <span className="rounded-[7px] bg-[#e7f7ee] px-[8px] py-[2px] text-[11.5px] font-semibold text-verified-dark">Paid</span>
                </td>
                <td className="text-right">
                  <button
                    onClick={() => {
                      const a = document.createElement("a");
                      a.href = URL.createObjectURL(new Blob([`Zamulk Broker Desk\nInvoice ${v.id}\nEnclave Properties\nDate: ${v.date}\nAgency plan (monthly): PKR ${v.amount.toLocaleString("en-IN")}\nStatus: Paid\n`], { type: "text/plain" }));
                      a.download = `${v.id}.txt`;
                      a.click();
                      URL.revokeObjectURL(a.href);
                    }}
                    className="inline-flex items-center gap-[5px] rounded-[8px] px-[8px] py-[4px] text-[12.5px] font-semibold text-brand-600 hover:bg-brand-50"
                  >
                    <Download className="size-[14px]" /> Download
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
