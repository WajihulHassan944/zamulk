"use client";

import Image from "next/image";
import {
  BarChart3,
  Check,
  CheckCircle2,
  ChevronRight,
  Layers,
  MonitorUp,
  MoreVertical,
  Pause,
  Play,
  Plus,
  Shield,
  Users,
  UsersRound,
} from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useTween } from "../ui/useTween";

const TABS = [
  { id: "register", icon: Layers, title: "Property register", sub: "Keep your complete inventory organised and searchable." },
  { id: "leads", icon: UsersRound, title: "Leads pipeline", sub: "Track enquiries from first contact to deal closed." },
  { id: "deals", icon: BarChart3, title: "Deals & commissions", sub: "Manage deals and automatically calculate commissions." },
  { id: "listings", icon: MonitorUp, title: "Listings publisher", sub: "Publish to Zamulk with one click and reach more buyers." },
  { id: "team", icon: Users, title: "Team & roles", sub: "Add your team and control access with role-based permissions." },
] as const;
type TabId = (typeof TABS)[number]["id"];
const DURATION = 7000;

/** Five live mini-apps in a browser frame; auto-advances until the visitor takes over. */
export function ProductTour() {
  const [tab, setTab] = useState<TabId>("register");
  const [auto, setAuto] = useState(true);
  const [cycle, setCycle] = useState(0); // restarts the progress bar
  const idx = TABS.findIndex((t) => t.id === tab);

  useEffect(() => {
    if (!auto) return;
    const t = window.setTimeout(() => {
      setTab(TABS[(idx + 1) % TABS.length].id);
      setCycle((c) => c + 1);
    }, DURATION);
    return () => clearTimeout(t);
  }, [auto, idx, cycle]);

  const pick = (id: TabId) => {
    setTab(id);
    setAuto(false);
  };

  return (
    <section id="tour" data-reveal className="mx-auto mt-[36px] max-w-[1440px] px-[14px] sm:px-[24px] lg:mt-[44px] lg:px-[30px]">
      <div className="flex flex-wrap items-end gap-x-[40px] gap-y-[10px] xl:flex-nowrap">
        <div>
          <div className="eyebrow flex items-center gap-[10px]">
            <span className="h-[2px] w-[26px] rounded bg-brand-600" /> Product tour
          </div>
          <h2 className="font-display mt-[8px] text-[24px] font-extrabold text-ink lg:text-[32px]">See Broker Desk in action.</h2>
        </div>
        <p className="mb-[4px] max-w-[420px] text-[14px] text-muted">Explore the tools that help agencies save time, close more deals and keep their business organised.</p>
        <div className="mb-[4px] flex items-center gap-[14px] text-[13px] text-ink xl:ml-auto">
          <span className="tabular-nums">
            {idx + 1} / {TABS.length}
          </span>
          <span className="h-[4px] w-[90px] overflow-hidden rounded-full bg-[#dfe8f4]">
            <span className="block h-full rounded-full bg-brand-600 transition-[width] duration-500" style={{ width: `${((idx + 1) / TABS.length) * 100}%` }} />
          </span>
          <button onClick={() => setAuto((a) => !a)} aria-pressed={auto} className="flex items-center gap-[6px] font-semibold text-brand-600">
            {auto ? <Pause className="size-[15px]" /> : <Play className="size-[15px]" />} {auto ? "Pause" : "Auto play"}
          </button>
        </div>
      </div>

      <div className="mt-[16px] grid grid-cols-1 gap-[14px] lg:mt-[20px] lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-[22px] xl:grid-cols-[330px_minmax(0,1fr)]">
        <div role="tablist" aria-orientation="vertical" className="card swipe-row flex gap-[4px] overflow-x-auto p-[6px] lg:block lg:overflow-hidden">
          {TABS.map((t) => {
            const on = t.id === tab;
            return (
              <button
                key={t.id}
                role="tab"
                aria-selected={on}
                onClick={() => pick(t.id)}
                className={`tour-tab relative flex w-auto shrink-0 items-center gap-[10px] rounded-[12px] px-[12px] py-[10px] text-left lg:w-full lg:gap-[14px] lg:px-[14px] lg:py-[14px] transition-colors ${on ? "bg-brand-50" : "hover:bg-page"}`}
              >
                <t.icon className={`size-[24px] shrink-0 ${on ? "text-brand-600" : "text-ink/60"}`} strokeWidth={1.8} />
                <span className="min-w-0 flex-1">
                  <span className={`block text-[14px] font-bold whitespace-nowrap lg:text-[15px] lg:whitespace-normal ${on ? "text-brand-700" : "text-ink"}`}>{t.title}</span>
                  <span className="hidden text-[12.5px] leading-snug text-muted lg:block">{t.sub}</span>
                </span>
                <ChevronRight className={`hidden size-[16px] shrink-0 lg:block ${on ? "text-brand-600" : "text-ink/40"}`} />
                {on && <span key={`${cycle}-${auto}`} className={`tour-progress ${auto ? "is-running" : ""}`} style={{ "--dur": `${DURATION}ms` } as CSSProperties} />}
              </button>
            );
          })}
        </div>

        <div className="browser-frame">
          <div className="flex h-[34px] items-center gap-[7px] border-b border-line bg-[#f3f6fa] px-[14px]">
            <span className="size-[10px] rounded-full bg-[#ff5f57]" />
            <span className="size-[10px] rounded-full bg-[#febc2e]" />
            <span className="size-[10px] rounded-full bg-[#28c840]" />
            <span className="mx-auto truncate rounded-[6px] bg-white px-[20px] py-[2px] text-[11.5px] text-muted sm:px-[60px]">desk.zamulk.com/{tab}</span>
          </div>
          <div key={tab} className="tour-screen h-[400px] overflow-x-auto overflow-y-hidden p-[14px] max-lg:[&>*]:min-w-[720px] lg:overflow-hidden lg:p-[20px]">
            {tab === "register" && <Register />}
            {tab === "leads" && <Leads active={auto} />}
            {tab === "deals" && <Deals />}
            {tab === "listings" && <Publisher />}
            {tab === "team" && <Team />}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Register ── */
const ROWS = [
  { img: "/img/listing-1.jpg", name: "10 Marla House", type: "House", area: "10 Marla", sector: "Sector F", block: "Block A", status: "Available", price: "1.85 Cr", upd: "2 h ago" },
  { img: "/img/listing-2.jpg", name: "1 Kanal House", type: "House", area: "1 Kanal", sector: "Sector F", block: "Block B", status: "Available", price: "6.50 Cr", upd: "4 h ago" },
  { img: "/img/listing-3.jpg", name: "5 Marla House", type: "House", area: "5 Marla", sector: "Sector E", block: "Block C", status: "Booked", price: "1.10 Cr", upd: "1 d ago" },
  { img: "/img/locality-bahria.jpg", name: "10 Marla Plot", type: "Plot", area: "10 Marla", sector: "Sector E", block: "Block A", status: "Available", price: "1.25 Cr", upd: "1 d ago" },
  { img: "/img/listing-4.jpg", name: "1 Kanal Villa", type: "House", area: "1 Kanal", sector: "Sector P", block: "Block B", status: "Sold", price: "4.75 Cr", upd: "3 d ago" },
];
function Register() {
  const [sector, setSector] = useState("All sectors");
  const [block, setBlock] = useState("All blocks");
  const rows = ROWS.filter((r) => (sector === "All sectors" || r.sector === sector) && (block === "All blocks" || r.block === block));
  return (
    <div>
      <div className="flex items-center">
        <h3 className="text-[17px] font-bold text-ink">Property Register</h3>
        <button className="btn-primary ml-auto flex h-[32px] items-center gap-[6px] rounded-[8px] px-[12px] text-[12.5px] font-semibold">
          <Plus className="size-[14px]" /> Add property
        </button>
      </div>
      <div className="mt-[12px] grid grid-cols-4 gap-[10px]">
        <MiniSelect label="Society" value="Bahria Town" options={["Bahria Town"]} onChange={() => {}} />
        <MiniSelect label="Phase" value="Phase 8" options={["Phase 8"]} onChange={() => {}} />
        <MiniSelect label="Sector" value={sector} options={["All sectors", "Sector E", "Sector F", "Sector P"]} onChange={setSector} />
        <MiniSelect label="Block" value={block} options={["All blocks", "Block A", "Block B", "Block C"]} onChange={setBlock} />
      </div>
      <div className="mt-[12px] overflow-hidden rounded-[10px] border border-line">
        <div className="grid grid-cols-[2.2fr_0.9fr_0.9fr_0.9fr_1fr_0.9fr_0.8fr_24px] bg-page px-[12px] py-[8px] text-[11.5px] font-semibold text-muted">
          <span>Property</span>
          <span>Type</span>
          <span>Area</span>
          <span>Block</span>
          <span>Status</span>
          <span>Price</span>
          <span>Updated</span>
          <span />
        </div>
        {rows.map((r, i) => (
          <div key={r.name} className="tour-row grid grid-cols-[2.2fr_0.9fr_0.9fr_0.9fr_1fr_0.9fr_0.8fr_24px] items-center border-t border-line px-[12px] py-[7px] text-[12.5px] text-ink" style={{ animationDelay: `${i * 60}ms` }}>
            <span className="flex items-center gap-[10px] font-semibold">
              <span className="relative h-[30px] w-[44px] overflow-hidden rounded-[6px]">
                <Image src={r.img} alt="" fill sizes="44px" className="object-cover" />
              </span>
              {r.name}
            </span>
            <span>{r.type}</span>
            <span>{r.area}</span>
            <span>{r.block}</span>
            <span>
              <span className={`rounded-[6px] px-[7px] py-[2px] text-[11px] font-semibold ${r.status === "Available" ? "bg-[#e7f7ee] text-verified-dark" : r.status === "Booked" ? "bg-[#fff4d6] text-[#8a5a00]" : "bg-[#eef1f6] text-muted"}`}>{r.status}</span>
            </span>
            <span className="font-semibold">PKR {r.price}</span>
            <span className="text-muted">{r.upd}</span>
            <MoreVertical className="size-[14px] text-muted" />
          </div>
        ))}
        {!rows.length && <div className="border-t border-line py-[26px] text-center text-[13px] text-muted">No properties in this block yet.</div>}
      </div>
    </div>
  );
}

function MiniSelect({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <label className="relative block rounded-[9px] border border-[#d9e1ec] bg-white px-[10px] py-[5px] transition hover:border-brand-400">
      <span className="block text-[10.5px] text-muted">{label}</span>
      <span className="block text-[12.5px] font-semibold text-ink">{value}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="sr-select" aria-label={label}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}

/* ── Leads kanban ── */
const COLS = ["New", "Viewing", "Offer", "Closed"] as const;
type Lead = { id: number; name: string; need: string; col: number };
const LEADS: Lead[] = [
  { id: 1, name: "Usman Baig", need: "10 Marla · Ph 8", col: 0 },
  { id: 2, name: "Ayesha N.", need: "Rent · 2 bed", col: 0 },
  { id: 3, name: "Kamran S.", need: "1 Kanal · Sector F", col: 1 },
  { id: 4, name: "Bilal A.", need: "Plot · Sector P", col: 1 },
  { id: 5, name: "Hira T.", need: "5 Marla · Ali Block", col: 2 },
  { id: 6, name: "Fahad R.", need: "10 Marla · Overseas A", col: 3 },
];
function Leads({ active }: { active: boolean }) {
  const [leads, setLeads] = useState(LEADS);
  const [moved, setMoved] = useState<number | null>(null);
  const step = useRef(0);
  const advance = (id: number) => {
    setLeads((ls) => ls.map((l) => (l.id === id && l.col < 3 ? { ...l, col: l.col + 1 } : l)));
    setMoved(id);
  };
  useEffect(() => {
    if (!active) return;
    const order = [1, 3, 5, 2];
    const t = window.setInterval(() => {
      if (step.current < order.length) advance(order[step.current++]);
    }, 1400);
    return () => clearInterval(t);
  }, [active]);

  return (
    <div>
      <div className="flex items-center">
        <h3 className="text-[17px] font-bold text-ink">Leads Pipeline</h3>
        <span className="ml-[10px] rounded-full bg-[#e7f7ee] px-[8px] py-[1px] text-[11.5px] font-semibold text-verified-dark">+3 from WhatsApp today</span>
      </div>
      <div className="mt-[14px] grid grid-cols-4 gap-[12px]">
        {COLS.map((c, ci) => {
          const items = leads.filter((l) => l.col === ci);
          return (
            <div key={c} className="rounded-[12px] bg-page p-[10px]">
              <div className="flex items-center justify-between text-[12.5px] font-semibold text-ink">
                {c} <span className="rounded-full bg-white px-[7px] text-[11.5px] text-muted tabular-nums">{items.length}</span>
              </div>
              <div className="mt-[8px] min-h-[240px] space-y-[8px]">
                {items.map((l) => (
                  <button key={`${l.id}-${l.col}`} onClick={() => advance(l.id)} className={`kanban-card block w-full rounded-[10px] border border-line bg-white p-[10px] text-left shadow-soft ${moved === l.id ? "is-moved" : ""}`}>
                    <span className="block text-[13px] font-semibold text-ink">{l.name}</span>
                    <span className="block text-[11.5px] text-muted">{l.need}</span>
                    {ci < 3 ? (
                      <span className="mt-[6px] flex items-center gap-[4px] text-[11px] font-semibold text-brand-600">
                        Move to {COLS[ci + 1]} <ChevronRight className="size-[12px]" />
                      </span>
                    ) : (
                      <span className="mt-[6px] flex items-center gap-[4px] text-[11px] font-semibold text-verified">
                        <CheckCircle2 className="size-[12px]" /> Deal closed
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── Deals & commissions ── */
function Deals() {
  const [split, setSplit] = useState(60);
  const earned = useTween(1_140_000, 1400);
  const fmt = (n: number) => "PKR " + Math.round(n).toLocaleString("en-IN");
  const deals = [
    { p: "10 Marla House, Overseas A", v: 18_500_000 },
    { p: "1 Kanal House, Sector F", v: 32_500_000 },
    { p: "10 Marla Plot, Sector E", v: 12_500_000 },
  ];
  return (
    <div className="grid h-full grid-cols-[1.4fr_1fr] gap-[18px]">
      <div>
        <h3 className="text-[17px] font-bold text-ink">Commission Ledger</h3>
        <div className="mt-[12px] grid grid-cols-3 gap-[10px]">
          {[
            ["Earned", earned, "text-ink"],
            ["Pending", 320_000, "text-[#b45309]"],
            ["Paid out", 820_000, "text-verified-dark"],
          ].map(([l, v, cls]) => (
            <div key={l as string} className="rounded-[12px] bg-page p-[12px]">
              <div className="text-[11.5px] text-muted">{l as string}</div>
              <div className={`mt-[2px] text-[16px] font-extrabold tabular-nums ${cls as string}`}>{fmt(v as number)}</div>
            </div>
          ))}
        </div>
        <div className="mt-[12px] overflow-hidden rounded-[10px] border border-line">
          {deals.map((d, i) => {
            const c = d.v * 0.01;
            return (
              <div key={d.p} className="tour-row flex items-center gap-[10px] border-t border-line px-[12px] py-[9px] text-[12.5px] first:border-t-0" style={{ animationDelay: `${i * 80}ms` }}>
                <span className="flex-1 font-semibold text-ink">{d.p}</span>
                <span className="w-[86px] text-muted">1% = {fmt(c).replace("PKR ", "")}</span>
                <span className="w-[120px] text-right text-ink">
                  Agent <b>{fmt((c * split) / 100).replace("PKR ", "")}</b>
                </span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="rounded-[14px] border border-line p-[16px]">
        <div className="text-[13.5px] font-semibold text-ink">Commission split</div>
        <div className="mx-auto mt-[12px] size-[150px]">
          <svg viewBox="0 0 42 42" className="size-full -rotate-90">
            <circle cx="21" cy="21" r="15.9" fill="none" stroke="#dce9fb" strokeWidth="6" />
            <circle cx="21" cy="21" r="15.9" fill="none" stroke="#1875e5" strokeWidth="6" pathLength={100} strokeDasharray={`${split} 100`} className="transition-[stroke-dasharray] duration-500" />
          </svg>
        </div>
        <div className="mt-[10px] flex justify-between text-[12.5px]">
          <span className="flex items-center gap-[6px]">
            <i className="size-[9px] rounded-full bg-brand-600" /> Agent {split}%
          </span>
          <span className="flex items-center gap-[6px]">
            <i className="size-[9px] rounded-full bg-[#dce9fb]" /> Agency {100 - split}%
          </span>
        </div>
        <input type="range" min={30} max={80} step={5} value={split} onChange={(e) => setSplit(+e.target.value)} aria-label="Agent share" className="range-blue mt-[14px] w-full" style={{ "--p": `${((split - 30) / 50) * 100}%` } as CSSProperties} />
        <p className="mt-[10px] text-[11.5px] text-muted">Splits apply to every deal automatically and show on each agent’s payout.</p>
      </div>
    </div>
  );
}

/* ── Listings publisher ── */
function Publisher() {
  const [state, setState] = useState<"draft" | "publishing" | "live">("draft");
  useEffect(() => {
    if (state !== "publishing") return;
    const t = window.setTimeout(() => setState("live"), 1500);
    return () => clearTimeout(t);
  }, [state]);
  return (
    <div className="grid h-full grid-cols-[1fr_1fr] gap-[20px]">
      <div>
        <h3 className="text-[17px] font-bold text-ink">Publish listing</h3>
        {[
          ["Title", "Designer 10 Marla house near Grand Mosque"],
          ["Location", "Overseas A, Bahria Town Phase 8"],
          ["Price", "PKR 1.85 Crore"],
          ["Details", "5 bed · 6 bath · 10 Marla"],
        ].map(([l, v]) => (
          <div key={l} className="mt-[10px]">
            <div className="text-[11.5px] text-muted">{l}</div>
            <div className="mt-[2px] rounded-[9px] border border-[#d9e1ec] px-[10px] py-[7px] text-[13px] text-ink">{v}</div>
          </div>
        ))}
        <div className="mt-[10px] flex gap-[8px] text-[12px]">
          {["Zamulk", "WhatsApp catalogue", "Facebook page"].map((c, i) => (
            <span key={c} className="flex items-center gap-[5px] rounded-[7px] border border-brand-200 bg-brand-50 px-[8px] py-[3px] font-semibold text-brand-700">
              <Check className="size-[12px]" strokeWidth={3} /> {c}
              {i === 0 && ""}
            </span>
          ))}
        </div>
        <button onClick={() => setState(state === "live" ? "draft" : "publishing")} disabled={state === "publishing"} className="btn-primary mt-[14px] flex h-[40px] w-full items-center justify-center gap-[8px] rounded-[10px] text-[14px] font-semibold">
          {state === "draft" ? "Publish to Zamulk" : state === "publishing" ? "Publishing…" : "Edit listing"}
        </button>
        {state === "publishing" && (
          <span className="mt-[8px] block h-[4px] overflow-hidden rounded-full bg-[#dfe8f4]">
            <span className="publish-bar block h-full rounded-full bg-brand-600" />
          </span>
        )}
      </div>
      <div className={`publish-preview relative overflow-hidden rounded-[14px] border ${state === "live" ? "is-live border-[#bfe6cd]" : "border-line"}`}>
        <div className="relative h-[190px]">
          <Image src="/img/listing-1.jpg" alt="" fill sizes="400px" className="object-cover" />
          {state === "live" && <span className="fresh-badge fresh-badge--new pop-in absolute bottom-[10px] left-[10px]">Verified · Confirmed just now</span>}
        </div>
        <div className="p-[14px]">
          <div className="text-[18px] font-extrabold text-ink">PKR 1.85 Crore</div>
          <div className="text-[13px] text-ink">Designer 10 Marla house near Grand Mosque</div>
          <div className="text-[12px] text-muted">Overseas A, Bahria Town Phase 8</div>
          <div className={`mt-[10px] flex items-center gap-[7px] text-[12.5px] font-semibold ${state === "live" ? "text-verified" : "text-muted"}`}>
            {state === "live" ? <CheckCircle2 className="size-[15px]" /> : <span className="size-[8px] rounded-full bg-[#cbd5e1]" />}
            {state === "live" ? "Live on Zamulk · 3 channels" : "Draft · not published"}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Team & roles ── */
const PERMS = ["Register", "Leads", "Deals", "Billing"] as const;
function Team() {
  const [matrix, setMatrix] = useState<Record<string, boolean[]>>({
    Owner: [true, true, true, true],
    Manager: [true, true, true, false],
    Agent: [true, true, false, false],
  });
  const members = [
    { name: "Ali Raza", role: "Owner", photo: "/img/broker-4.jpg" },
    { name: "Sara Khan", role: "Manager", photo: "/img/broker-2.jpg" },
    { name: "Hamza Saeed", role: "Agent", photo: "/img/broker-1.jpg" },
    { name: "Ayesha Tariq", role: "Agent", photo: "/img/broker-5.jpg" },
  ];
  return (
    <div className="grid h-full grid-cols-[1fr_1.1fr] gap-[20px]">
      <div>
        <div className="flex items-center">
          <h3 className="text-[17px] font-bold text-ink">Team</h3>
          <span className="ml-auto text-[12px] text-muted">4 of 8 logins used</span>
        </div>
        <div className="mt-[12px] space-y-[8px]">
          {members.map((m, i) => (
            <div key={m.name} className="tour-row flex items-center gap-[10px] rounded-[11px] border border-line px-[10px] py-[8px]" style={{ animationDelay: `${i * 70}ms` }}>
              <span className="relative size-[34px] overflow-hidden rounded-full">
                <Image src={m.photo} alt="" fill sizes="34px" className="object-cover" />
              </span>
              <span className="flex-1 text-[13px] font-semibold text-ink">{m.name}</span>
              <span className="rounded-[6px] bg-page px-[8px] py-[2px] text-[11.5px] font-semibold text-ink">{m.role}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-[14px] border border-line p-[14px]">
        <div className="flex items-center gap-[8px] text-[13.5px] font-semibold text-ink">
          <Shield className="size-[16px] text-brand-600" /> Role permissions
        </div>
        <div className="mt-[12px] grid grid-cols-[1fr_repeat(4,56px)] gap-y-[8px] text-[12px]">
          <span />
          {PERMS.map((p) => (
            <span key={p} className="text-center text-muted">
              {p}
            </span>
          ))}
          {Object.entries(matrix).map(([role, vals]) => (
            <div key={role} className="contents">
              <span className="font-semibold text-ink">{role}</span>
              {vals.map((v, i) => (
                <button
                  key={i}
                  disabled={role === "Owner"}
                  onClick={() => setMatrix((m) => ({ ...m, [role]: m[role].map((x, j) => (j === i ? !x : x)) }))}
                  aria-label={`${role} ${PERMS[i]}`}
                  aria-pressed={v}
                  className={`mx-auto grid size-[22px] place-items-center rounded-[6px] border transition ${v ? "border-brand-600 bg-brand-600 text-white" : "border-[#c5d1e0] bg-white"} ${role === "Owner" ? "opacity-60" : "hover:scale-110"}`}
                >
                  {v && <Check className="size-[13px]" strokeWidth={3} />}
                </button>
              ))}
            </div>
          ))}
        </div>
        <p className="mt-[14px] text-[11.5px] text-muted">Agents only see their own leads. Owners always keep full access.</p>
      </div>
    </div>
  );
}
