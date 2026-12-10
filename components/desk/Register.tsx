"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeftRight,
  Bath,
  BedDouble,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  FileText,
  Layers,
  LayoutGrid,
  Map as MapIcon,
  MapPin,
  Maximize,
  Phone,
  Plus,
  RefreshCw,
  Rows3,
  Send,
  Upload,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { LEADS, TEAM, fmtShort, member, type RegItem, type RegStatus } from "@/lib/desk";
import { WhatsAppIcon } from "../icons";
import { Dropdown } from "../ui/Dropdown";
import { SMALL_BTN } from "./Dashboard";
import { useDesk } from "./store";

const STATUSES: RegStatus[] = ["Available", "Booked", "Sold", "Rented"];
const STATUS_STYLE: Record<RegStatus, string> = {
  Available: "bg-[#e7f7ee] text-verified-dark",
  Booked: "bg-[#fff4d6] text-[#8a5a00]",
  Sold: "bg-[#fdecec] text-[#c2410c]",
  Rented: "bg-[#efe9fd] text-[#6d28d9]",
};
const STATUS_DOT: Record<RegStatus, string> = { Available: "bg-verified", Booked: "bg-[#f59e0b]", Sold: "bg-[#ef4444]", Rented: "bg-[#8b5cf6]" };

/** Display totals for the whole agency register; the table shows the demo rows. */
const TREE = [
  {
    name: "Bahria Town",
    count: 182,
    phases: [
      { name: "Phase 8", count: 118, sectors: [["Overseas A", 42], ["Sector F", 31], ["Sector E", 18], ["Usman Block", 12], ["Ali Block", 8], ["Sector N", 7]] },
      { name: "Phase 7", count: 36, sectors: [["Sector D", 20], ["Sector C", 16]] },
    ],
  },
  { name: "DHA", count: 86, phases: [{ name: "Phase 2", count: 34, sectors: [["Sector J", 18], ["Sector A", 16]] }] },
] as const;

type Loc = { society?: string; phase?: string; sector?: string };

export function Register() {
  const desk = useDesk();
  const { register, isStale, staleCount, confirm, assign, publish, togglePublish, toast } = desk;
  const params = useSearchParams();
  const router = useRouter();

  const [loc, setLoc] = useState<Loc>({});
  const [purpose, setPurpose] = useState<"All" | "Sale" | "Rent">("All");
  const [statuses, setStatuses] = useState<RegStatus[]>([]);
  const [type, setType] = useState("all");
  const [agent, setAgent] = useState("all");
  const [staleOnly, setStaleOnly] = useState(params.get("stale") === "1");
  const [view, setView] = useState<"table" | "cards" | "map">("table");
  const [selected, setSelected] = useState<string[]>([]);
  const [open, setOpen] = useState<string | null>(params.get("open"));
  const [adding, setAdding] = useState(params.get("new") === "1");

  // Follow links from the command palette, dashboard and "+ New" menu while already on this page.
  useEffect(() => {
    const o = params.get("open");
    if (o) setOpen(o);
    if (params.get("stale") === "1") setStaleOnly(true);
    if (params.get("new") === "1") setAdding(true);
  }, [params]);

  const rows = useMemo(
    () =>
      register.filter(
        (r) =>
          (!loc.society || r.society === loc.society) &&
          (!loc.phase || r.phase === loc.phase) &&
          (!loc.sector || r.sector === loc.sector) &&
          (purpose === "All" || r.purpose === purpose) &&
          (!statuses.length || statuses.includes(r.status)) &&
          (type === "all" || r.type === type) &&
          (agent === "all" || r.agent === agent) &&
          (!staleOnly || isStale(r)),
      ),
    [register, loc, purpose, statuses, type, agent, staleOnly, isStale],
  );
  const openItem = register.find((r) => r.id === open) ?? null;
  const allOn = rows.length > 0 && rows.every((r) => selected.includes(r.id));

  const exportCsv = (ids: string[]) => {
    const pick = register.filter((r) => ids.includes(r.id));
    const head = ["ID", "Property", "Plot", "Society", "Phase", "Sector", "Block", "Area", "Price (PKR)", "Status", "Agent", "Last confirmed (days)"];
    const lines = pick.map((r) => [r.id, r.name, r.plot, r.society, r.phase, r.sector, r.block, r.area, r.price, r.status, member(r.agent).name, r.confirmedDays].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","));
    const blob = new Blob([[head.join(","), ...lines].join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `zamulk-register-${pick.length}-properties.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast(`Exported ${pick.length} properties to CSV`);
  };

  const closeDrawer = () => {
    setOpen(null);
    if (params.get("open")) router.replace("/desk/register", { scroll: false });
  };

  return (
    <div className="desk-page">
      <div className="flex items-center gap-[14px]">
        <Layers className="size-[34px] text-brand-600" strokeWidth={1.6} />
        <div>
          <h1 className="text-[26px] font-bold text-ink">Property register</h1>
          <p className="text-[14px] text-muted">
            312 properties ·{" "}
            <button onClick={() => setStaleOnly(true)} className="font-semibold text-[#d97706] hover:underline">
              {staleCount} need re-confirming
            </button>
          </p>
        </div>
        <button onClick={() => toast("Template sent · upload your Excel sheet to import up to 500 rows")} className="ml-auto flex h-[42px] items-center gap-[8px] rounded-[11px] border border-line bg-white px-[16px] text-[14px] font-semibold text-ink transition hover:border-brand-400">
          <Upload className="size-[16px]" /> Import from Excel
        </button>
        <button onClick={() => setAdding(true)} className="btn-primary flex h-[42px] items-center gap-[8px] rounded-[11px] px-[18px] text-[14px] font-semibold">
          <Plus className="size-[17px]" /> Add property
        </button>
      </div>

      <div className={`mt-[14px] grid grid-cols-1 items-start gap-[12px] sm:mt-[16px] sm:gap-[14px] ${openItem ? "lg:grid-cols-[210px_minmax(0,1fr)] xl:grid-cols-[210px_minmax(0,1fr)_400px]" : "lg:grid-cols-[230px_minmax(0,1fr)]"}`}>
        {/* Location tree */}
        <nav className="desk-tree desk-card p-[8px] text-[13.5px] lg:sticky lg:top-[88px]" aria-label="Locations">
          <TreeBtn on={!loc.society} onClick={() => setLoc({})} depth={0} count={312} label="All locations" icon />
          {TREE.map((s) => (
            <div key={s.name}>
              <TreeBtn on={loc.society === s.name && !loc.phase} onClick={() => setLoc({ society: s.name })} depth={0} count={s.count} label={s.name} bold />
              {(loc.society === s.name || !loc.society) &&
                s.phases.map((p) => (
                  <div key={p.name}>
                    <TreeBtn on={loc.phase === p.name && loc.society === s.name && !loc.sector} onClick={() => setLoc({ society: s.name, phase: p.name })} depth={1} count={p.count} label={p.name} />
                    {loc.society === s.name &&
                      loc.phase === p.name &&
                      p.sectors.map(([sec, c]) => <TreeBtn key={sec} on={loc.sector === sec} onClick={() => setLoc({ society: s.name, phase: p.name, sector: sec })} depth={2} count={c} label={sec} />)}
                  </div>
                ))}
            </div>
          ))}
          <TreeBtn on={false} onClick={() => toast("Park View City has 44 properties · open it from the society list")} depth={0} count={44} label="Park View City" bold />
        </nav>

        {/* Table area */}
        <section className="desk-card min-w-0 overflow-hidden">
          <div className="flex flex-wrap items-center gap-[8px] border-b border-line p-[12px]">
            <div className="relative grid h-[36px] grid-cols-3 rounded-[10px] border border-line bg-page p-[3px] text-[13px] font-semibold">
              <span className="seg-thumb absolute top-[3px] bottom-[3px] left-[3px] w-[calc((100%-6px)/3)] rounded-[7px]" style={{ transform: `translateX(${["All", "Sale", "Rent"].indexOf(purpose) * 100}%)` }} />
              {(["All", "Sale", "Rent"] as const).map((p) => (
                <button key={p} onClick={() => setPurpose(p)} className={`relative z-10 px-[14px] ${purpose === p ? "text-white" : "text-ink/80"}`}>
                  {p}
                </button>
              ))}
            </div>
            {STATUSES.map((s) => {
              const on = statuses.includes(s);
              return (
                <button key={s} onClick={() => setStatuses(on ? statuses.filter((x) => x !== s) : [...statuses, s])} aria-pressed={on} className={`flex h-[32px] items-center gap-[6px] rounded-[9px] border px-[10px] text-[12.5px] font-semibold transition ${on ? `border-transparent ${STATUS_STYLE[s]} ring-2 ring-current/20` : "border-line text-ink/80 hover:border-brand-200"}`}>
                  <span className={`size-[8px] rounded-full ${STATUS_DOT[s]}`} /> {s}
                </button>
              );
            })}
            <div className="flex flex-wrap items-center gap-[8px] sm:ml-auto">
              <Dropdown value={type} onChange={setType} options={[{ value: "all", label: "Any type" }, ...["House", "Plot", "Flat", "Commercial"].map((t) => ({ value: t, label: t }))]} className="w-[120px]" buttonClass={SMALL_BTN} />
              <Dropdown value={agent} onChange={setAgent} options={[{ value: "all", label: "Any agent" }, ...TEAM.map((m) => ({ value: m.id, label: m.name }))]} className="w-[132px]" buttonClass={SMALL_BTN} align="right" />
              <button role="switch" aria-checked={staleOnly} onClick={() => setStaleOnly(!staleOnly)} className="flex items-center gap-[8px] text-[12.5px] font-semibold whitespace-nowrap text-ink">
                <span className="mini-switch" aria-checked={staleOnly} /> Stale &gt; 7 days
              </button>
              <div className="flex h-[32px] rounded-[9px] border border-line p-[2px]">
                {(
                  [
                    ["table", Rows3],
                    ["cards", LayoutGrid],
                    ["map", MapIcon],
                  ] as const
                ).map(([v, I]) => (
                  <button key={v} onClick={() => setView(v)} aria-label={`${v} view`} aria-pressed={view === v} className={`grid w-[30px] place-items-center rounded-[7px] transition ${view === v ? "bg-brand-600 text-white" : "text-ink/70 hover:bg-page"}`}>
                    <I className="size-[15px]" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {rows.length === 0 ? (
            <div className="py-[60px] text-center text-[14px] text-muted">
              No properties match these filters.{" "}
              <button
                onClick={() => {
                  setLoc({});
                  setStatuses([]);
                  setType("all");
                  setAgent("all");
                  setStaleOnly(false);
                  setPurpose("All");
                }}
                className="font-semibold text-brand-600 hover:underline"
              >
                Clear filters
              </button>
            </div>
          ) : view === "table" ? (
            <div className="overflow-x-auto">
              <table className="desk-table w-full border-collapse">
                <thead>
                  <tr>
                    <th className="w-[36px]">
                      <Check3 on={allOn} onClick={() => setSelected(allOn ? [] : rows.map((r) => r.id))} label="Select all" />
                    </th>
                    <th>Property</th>
                    {!openItem && <th>Location</th>}
                    {!openItem && <th>Area</th>}
                    <th>Price</th>
                    {!openItem && <th>Owner</th>}
                    {!openItem && <th>Agent</th>}
                    <th>Status</th>
                    <th>Freshness</th>
                    <th>Published</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => {
                    const sel = selected.includes(r.id);
                    const m = member(r.agent);
                    return (
                      <tr key={r.id} onClick={() => setOpen(r.id)} className={`tour-row ${sel ? "is-selected" : ""} ${open === r.id ? "is-open" : ""}`} style={{ animationDelay: `${Math.min(i, 10) * 25}ms` }}>
                        <td onClick={(e) => e.stopPropagation()}>
                          <Check3 on={sel} onClick={() => setSelected(sel ? selected.filter((x) => x !== r.id) : [...selected, r.id])} label={`Select ${r.name}`} />
                        </td>
                        <td>
                          <span className="flex items-center gap-[10px]">
                            <span className="relative h-[34px] w-[48px] shrink-0 overflow-hidden rounded-[7px]">
                              <Image src={r.img} alt="" fill sizes="48px" className="object-cover" />
                            </span>
                            <span>
                              <span className="block font-semibold whitespace-nowrap">{r.name}</span>
                              <span className="block text-[11.5px] text-muted">Plot {r.plot}</span>
                            </span>
                          </span>
                        </td>
                        {!openItem && (
                          <td className="whitespace-nowrap">
                            <span className="block">{r.society}</span>
                            <span className="block text-[11.5px] text-muted">
                              {r.phase} › {r.sector}
                            </span>
                          </td>
                        )}
                        {!openItem && <td className="whitespace-nowrap">{r.area}</td>}
                        <td className="font-semibold whitespace-nowrap">
                          PKR {fmtShort(r.price)}
                          {r.purpose === "Rent" && <span className="font-normal text-muted">/mo</span>}
                        </td>
                        {!openItem && <td className="whitespace-nowrap text-ink/80">{r.ownerPhone.replace("+92 ", "0")}</td>}
                        {!openItem && (
                          <td>
                            <span className="relative block size-[28px] overflow-hidden rounded-full" title={m.name}>
                              <Image src={m.photo} alt={m.name} fill sizes="28px" className="object-cover" />
                            </span>
                          </td>
                        )}
                        <td>
                          <span className={`rounded-[7px] px-[8px] py-[2px] text-[11.5px] font-semibold whitespace-nowrap ${STATUS_STYLE[r.status]}`}>{r.status}</span>
                        </td>
                        <td>
                          <Fresh days={r.confirmedDays} closed={r.status === "Sold" || r.status === "Rented"} />
                        </td>
                        <td onClick={(e) => e.stopPropagation()}>
                          <button
                            role="switch"
                            aria-checked={r.published}
                            aria-label={`Published on Zamulk: ${r.name}`}
                            disabled={r.status === "Sold" || r.status === "Rented"}
                            onClick={() => {
                              togglePublish(r.id);
                              toast(r.published ? `${r.name} hidden from Zamulk` : `${r.name} is live on Zamulk`);
                            }}
                            className="mini-switch block disabled:opacity-40"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className="flex items-center justify-between px-[14px] py-[10px] text-[12.5px] text-muted">
                <span>
                  Showing {rows.length} of 312 · {selected.length ? `${selected.length} selected` : "click a row for details"}
                </span>
                <span className="flex items-center gap-[4px]">
                  <button className="grid size-[28px] place-items-center rounded-[7px] hover:bg-page" aria-label="Previous page">
                    <ChevronLeft className="size-[15px]" />
                  </button>
                  <span className="rounded-[7px] bg-brand-600 px-[9px] py-[3px] font-semibold text-white">1</span>
                  <span className="px-[6px]">2</span>
                  <span className="px-[6px]">3</span>…<span className="px-[6px]">26</span>
                  <button className="grid size-[28px] place-items-center rounded-[7px] hover:bg-page" aria-label="Next page">
                    <ChevronRight className="size-[15px]" />
                  </button>
                </span>
              </div>
            </div>
          ) : view === "cards" ? (
            <div className={`grid grid-cols-1 gap-[12px] p-[12px] sm:grid-cols-2 ${openItem ? "" : "xl:grid-cols-3"}`}>
              {rows.map((r, i) => (
                <button key={r.id} onClick={() => setOpen(r.id)} className={`tour-row overflow-hidden rounded-[14px] border text-left transition hover:-translate-y-[2px] hover:shadow-card ${open === r.id ? "border-brand-400" : "border-line"}`} style={{ animationDelay: `${Math.min(i, 10) * 30}ms` }}>
                  <span className="relative block h-[120px]">
                    <Image src={r.img} alt="" fill sizes="300px" className="object-cover" />
                    <span className={`absolute top-[8px] left-[8px] rounded-[7px] px-[8px] py-[2px] text-[11.5px] font-semibold ${STATUS_STYLE[r.status]}`}>{r.status}</span>
                  </span>
                  <span className="block p-[10px]">
                    <span className="block text-[15px] font-bold text-ink">PKR {fmtShort(r.price)}</span>
                    <span className="block text-[13px] font-semibold text-ink">
                      {r.name} · Plot {r.plot}
                    </span>
                    <span className="mt-[2px] flex items-center justify-between text-[12px] text-muted">
                      {r.sector}, {r.phase} <Fresh days={r.confirmedDays} />
                    </span>
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="relative m-[12px] h-[360px] overflow-hidden rounded-[14px] sm:h-[460px]">
              <Image src="/img/map-bt8.jpg" alt="Phase 8 map" fill sizes="900px" className="object-cover" />
              {rows.map((r, i) => {
                const x = 12 + ((i * 37) % 76);
                const y = 14 + ((i * 53) % 70);
                return (
                  <button key={r.id} onClick={() => setOpen(r.id)} className={`map-pin pop-in absolute ${open === r.id ? "is-hot" : ""}`} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 40}ms` }}>
                    <span className={`rounded-full px-[8px] py-[3px] text-[11.5px] font-bold shadow-card ${open === r.id ? "bg-brand-600 text-white" : "bg-white text-ink"}`}>{fmtShort(r.price)}</span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {openItem && <Drawer key={openItem.id} r={openItem} onClose={closeDrawer} />}
      </div>

      {selected.length > 0 && (
        <div className="bulk-bar fixed bottom-[72px] left-1/2 z-30 flex max-w-[calc(100vw-16px)] items-center overflow-x-auto lg:bottom-[24px] xl:left-[calc(50%+124px)] gap-[8px] rounded-[16px] border border-line bg-white p-[8px] pl-[14px] shadow-[0_24px_50px_-20px_rgb(15_42_82/0.45)]">
          <span className="flex items-center gap-[8px] pr-[8px] text-[14px] font-bold text-ink">
            <span className="grid size-[20px] place-items-center rounded-[5px] bg-brand-600 text-white">
              <Check className="size-[13px]" strokeWidth={3} />
            </span>
            {selected.length} selected
          </span>
          <span className="h-[24px] w-px bg-line" />
          <BulkBtn
            icon={RefreshCw}
            label="Re-confirm"
            onClick={() => {
              confirm(selected);
              toast(`${selected.length} properties re-confirmed`);
            }}
          />
          <AssignMenu
            onPick={(id) => {
              assign(selected, id);
              toast(`Assigned ${selected.length} properties to ${member(id).name}`);
            }}
          />
          <BulkBtn
            icon={Send}
            label="Publish"
            onClick={() => {
              publish(selected);
              toast(`Published on Zamulk with a “Verified” badge`);
            }}
          />
          <BulkBtn icon={Download} label="Export" onClick={() => exportCsv(selected)} />
          <button onClick={() => setSelected([])} aria-label="Clear selection" className="grid size-[36px] place-items-center rounded-[10px] text-muted hover:bg-page">
            <X className="size-[17px]" />
          </button>
        </div>
      )}

      {adding && <AddModal onClose={() => setAdding(false)} />}
    </div>
  );
}

function TreeBtn({ on, onClick, depth, count, label, bold, icon }: { on: boolean; onClick: () => void; depth: number; count: number; label: string; bold?: boolean; icon?: boolean }) {
  return (
    <button onClick={onClick} className={`flex w-full items-center gap-[6px] rounded-[9px] py-[7px] pr-[8px] text-left transition ${on ? "bg-brand-50 font-semibold text-brand-700" : "text-ink hover:bg-page"} ${bold ? "font-semibold" : ""}`} style={{ paddingLeft: 8 + depth * 14 }}>
      {icon ? <FileText className="size-[15px] text-muted" /> : depth < 2 ? <ChevronRight className={`size-[13px] text-muted transition-transform ${on ? "rotate-90" : ""}`} /> : <span className="w-[13px]" />}
      <span className="flex-1 truncate">{label}</span>
      <span className={`text-[12px] tabular-nums ${on ? "text-brand-700" : "text-muted"}`}>{count}</span>
    </button>
  );
}

function Check3({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button role="checkbox" aria-checked={on} aria-label={label} onClick={onClick} className={`grid size-[18px] place-items-center rounded-[5px] border transition ${on ? "border-brand-600 bg-brand-600 text-white" : "border-[#c5d1e0] bg-white hover:border-brand-400"}`}>
      {on && <Check className="size-[12px]" strokeWidth={3} />}
    </button>
  );
}

function Fresh({ days, closed }: { days: number; closed?: boolean }) {
  const old = days >= 7 && !closed;
  return (
    <span className={`flex items-center gap-[4px] text-[12px] font-semibold whitespace-nowrap ${closed ? "text-muted" : old ? "text-[#d97706]" : "text-verified-dark"}`}>
      {old ? <Clock3 className="size-[13px]" /> : <Check className="size-[13px]" strokeWidth={3} />}
      {days === 0 ? "Today" : `${days} d ago`}
    </span>
  );
}

function BulkBtn({ icon: I, label, onClick }: { icon: typeof Check; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex h-[36px] items-center gap-[6px] rounded-[10px] border border-line px-[12px] text-[13px] font-semibold text-ink transition hover:border-brand-400 hover:bg-brand-50">
      <I className="size-[15px]" /> {label}
    </button>
  );
}

function AssignMenu({ onPick }: { onPick: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <BulkBtn icon={UserRound} label="Assign agent" onClick={() => setOpen((o) => !o)} />
      {open && (
        <div className="desk-pop absolute bottom-[calc(100%+8px)] left-0 w-[200px] rounded-[12px] border border-line bg-white p-[6px] shadow-card">
          {TEAM.map((m) => (
            <button
              key={m.id}
              onClick={() => {
                onPick(m.id);
                setOpen(false);
              }}
              className="flex w-full items-center gap-[8px] rounded-[8px] px-[8px] py-[6px] text-left text-[13px] hover:bg-page"
            >
              <span className="relative size-[24px] overflow-hidden rounded-full">
                <Image src={m.photo} alt="" fill sizes="24px" className="object-cover" />
              </span>
              {m.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const STEPS = ["Added", "Published", "Viewing", "Booked"] as const;
function Drawer({ r, onClose }: { r: RegItem; onClose: () => void }) {
  const { setStatus, confirm, toast, isStale } = useDesk();
  const photos = [r.img, "/img/interior-1.jpg", "/img/gallery-bedroom.jpg", "/img/gallery-terrace.jpg", "/img/gallery-kitchen.jpg"];
  const [idx, setIdx] = useState(0);
  const [sent, setSent] = useState<string[]>([]);
  const stage = r.status === "Booked" || r.status === "Sold" || r.status === "Rented" ? 3 : r.published ? 2 : 0;
  const matches = LEADS.filter((l) => l.property === r.id || (l.need.includes(r.area.split(" ")[0]) && l.stage !== "Closed")).slice(0, 3);
  const m = member(r.agent);

  return (
    <aside className="drawer desk-card sticky top-[88px] max-h-[calc(100vh-110px)] overflow-y-auto p-[14px]">
      <div className="flex items-center gap-[8px]">
        <span className="rounded-[7px] bg-brand-50 px-[8px] py-[2px] text-[12px] font-semibold text-brand-700">
          {r.type} · {r.area}
        </span>
        <span className="text-[12px] text-muted">ID: {r.id}</span>
        <button onClick={onClose} aria-label="Close" className="ml-auto grid size-[30px] place-items-center rounded-[8px] text-muted hover:bg-page">
          <X className="size-[17px]" />
        </button>
      </div>
      <div className="relative mt-[10px] h-[190px] overflow-hidden rounded-[12px]">
        <Image key={idx} src={photos[idx]} alt="" fill sizes="400px" className="tick-in object-cover" />
        <button onClick={() => setIdx((idx + photos.length - 1) % photos.length)} aria-label="Previous photo" className="absolute top-1/2 left-[8px] grid size-[30px] -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow">
          <ChevronLeft className="size-[16px]" />
        </button>
        <button onClick={() => setIdx((idx + 1) % photos.length)} aria-label="Next photo" className="absolute top-1/2 right-[8px] grid size-[30px] -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow">
          <ChevronRight className="size-[16px]" />
        </button>
        <span className="absolute right-[8px] bottom-[8px] rounded-[6px] bg-black/55 px-[7px] py-[1px] text-[11.5px] text-white">
          {idx + 1} / {photos.length}
        </span>
      </div>
      <div className="mt-[8px] grid grid-cols-5 gap-[6px]">
        {photos.map((p, i) => (
          <button key={p} onClick={() => setIdx(i)} className={`relative h-[40px] overflow-hidden rounded-[7px] ring-2 transition ${i === idx ? "ring-brand-600" : "ring-transparent opacity-75 hover:opacity-100"}`}>
            <Image src={p} alt="" fill sizes="80px" className="object-cover" />
          </button>
        ))}
      </div>

      <div className="mt-[12px] flex items-start">
        <div>
          <div className="text-[22px] font-bold text-ink">
            PKR {fmtShort(r.price).replace("Cr", "Crore")}
            {r.purpose === "Rent" && <span className="text-[13px] font-semibold text-muted"> / month</span>}
          </div>
          <div className="text-[14px] font-semibold text-ink">
            {r.name} · Plot {r.plot}
          </div>
          <div className="flex items-center gap-[4px] text-[12.5px] text-muted">
            <MapPin className="size-[13px]" /> {r.society} {r.phase}, {r.sector}
          </div>
        </div>
        {isStale(r) ? (
          <button
            onClick={() => {
              confirm([r.id]);
              toast("Re-confirmed with the owner");
            }}
            className="ml-auto flex items-center gap-[5px] rounded-[8px] border border-[#fcd9a8] bg-[#fff7ea] px-[8px] py-[4px] text-[11.5px] font-semibold text-[#b45309] hover:bg-[#ffefd5]"
          >
            <RefreshCw className="size-[12px]" /> Re-confirm ({r.confirmedDays} d)
          </button>
        ) : (
          <span className="pop-in ml-auto flex items-center gap-[5px] rounded-[8px] bg-[#e7f7ee] px-[8px] py-[4px] text-[11.5px] font-semibold text-verified-dark">
            <CheckCircle2 className="size-[13px]" /> {r.confirmedDays === 0 ? "Confirmed just now" : `Confirmed ${r.confirmedDays} d ago`}
          </span>
        )}
      </div>
      <div className="mt-[10px] grid grid-cols-3 divide-x divide-line rounded-[10px] border border-line text-[12.5px] text-ink">
        <span className="flex items-center justify-center gap-[5px] py-[7px]">
          <Maximize className="size-[14px] text-muted" /> {r.area}
        </span>
        <span className="flex items-center justify-center gap-[5px] py-[7px]">
          <BedDouble className="size-[14px] text-muted" /> {r.type === "House" ? "4 Beds" : r.type === "Flat" ? "2 Beds" : "—"}
        </span>
        <span className="flex items-center justify-center gap-[5px] py-[7px]">
          <Bath className="size-[14px] text-muted" /> {r.type === "House" ? "4 Baths" : r.type === "Flat" ? "2 Baths" : "—"}
        </span>
      </div>

      <Sub>Owner</Sub>
      <div className="flex items-center gap-[10px]">
        <span className="grid size-[38px] place-items-center rounded-full bg-brand-50 text-[13px] font-bold text-brand-700">
          {r.owner
            .split(" ")
            .map((p) => p[0])
            .join("")}
        </span>
        <span className="flex-1">
          <span className="block text-[14px] font-semibold text-ink">{r.owner}</span>
          <span className="block text-[12px] text-muted">{r.ownerPhone}</span>
        </span>
        <button onClick={() => toast(`Calling ${r.owner}…`, "info")} aria-label="Call owner" className="grid size-[34px] place-items-center rounded-[9px] border border-line text-brand-600 hover:bg-brand-50">
          <Phone className="size-[15px]" />
        </button>
        <button onClick={() => toast(`WhatsApp opened with ${r.owner}`)} aria-label="WhatsApp owner" className="grid size-[34px] place-items-center rounded-[9px] border border-line text-[#1faa53] hover:bg-[#eefaf3]">
          <WhatsAppIcon className="size-[16px]" />
        </button>
      </div>
      <div className="mt-[8px] flex items-center gap-[8px] text-[12.5px] text-muted">
        Agent:
        <span className="relative size-[20px] overflow-hidden rounded-full">
          <Image src={m.photo} alt="" fill sizes="20px" className="object-cover" />
        </span>
        <b className="font-semibold text-ink">{m.name}</b>
      </div>

      <Sub>Documents</Sub>
      {["Allotment letter.pdf", r.type === "Plot" ? "Possession letter.pdf" : "NOC.pdf"].map((d) => (
        <div key={d} className="mb-[6px] flex items-center gap-[8px] rounded-[9px] bg-page px-[10px] py-[7px] text-[13px] text-ink">
          <FileText className="size-[15px] text-muted" /> {d}
          <CheckCircle2 className="ml-auto size-[16px] text-verified" />
        </div>
      ))}

      <Sub>Status</Sub>
      <div className="relative flex justify-between px-[8px]">
        <span className="absolute top-[9px] right-[20px] left-[20px] h-[2px] bg-[#e3eaf3]" />
        <span className="absolute top-[9px] left-[20px] h-[2px] bg-brand-600 transition-all duration-500" style={{ width: `calc(${(stage / 3) * 100}% - ${(stage / 3) * 40}px)` }} />
        {STEPS.map((s, i) => (
          <span key={s} className="relative flex w-[60px] flex-col items-center text-center">
            <span className={`grid size-[20px] place-items-center rounded-full border-2 transition ${i < stage ? "border-brand-600 bg-brand-600 text-white" : i === stage ? "border-brand-600 bg-white" : "border-[#c8d3e1] bg-white"}`}>{i < stage && <Check className="size-[11px]" strokeWidth={3.5} />}</span>
            <span className={`mt-[4px] text-[11.5px] ${i === stage ? "font-bold text-brand-700" : "text-muted"}`}>{s}</span>
          </span>
        ))}
      </div>
      <div className="mt-[10px] flex gap-[6px]">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => {
              setStatus(r.id, s);
              toast(`Status changed to ${s}`);
            }}
            aria-pressed={r.status === s}
            className={`flex-1 rounded-[8px] border py-[5px] text-[12px] font-semibold transition ${r.status === s ? `border-transparent ${STATUS_STYLE[s]}` : "border-line text-ink/70 hover:border-brand-200"}`}
          >
            {s}
          </button>
        ))}
      </div>

      <Sub>
        Matching leads ({matches.length})
        <ArrowLeftRight className="ml-auto size-[14px] text-muted" />
      </Sub>
      {matches.length === 0 && <p className="text-[12.5px] text-muted">No open leads match yet. We’ll notify you when one does.</p>}
      {matches.map((l) => (
        <div key={l.id} className="mb-[8px] flex items-center gap-[10px]">
          <span className="grid size-[34px] place-items-center rounded-full bg-page text-[12px] font-bold text-ink/70">
            {l.name
              .split(" ")
              .map((p) => p[0])
              .join("")}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-semibold text-ink">{l.name}</span>
            <span className="block truncate text-[11.5px] text-muted">
              {l.need} · {l.budget}
            </span>
          </span>
          {sent.includes(l.id) ? (
            <span className="pop-in flex items-center gap-[4px] text-[12px] font-semibold text-verified-dark">
              <CheckCircle2 className="size-[14px]" /> Sent
            </span>
          ) : (
            <button
              onClick={() => {
                setSent((s) => [...s, l.id]);
                toast(`Listing sent to ${l.name} on WhatsApp`);
              }}
              className="flex h-[30px] items-center gap-[5px] rounded-[8px] border border-[#bfe6cd] px-[8px] text-[12px] font-semibold text-[#15803d] hover:bg-[#eefaf3]"
            >
              <WhatsAppIcon className="size-[13px]" /> Send
            </button>
          )}
        </div>
      ))}
    </aside>
  );
}

function Sub({ children }: { children: React.ReactNode }) {
  return <div className="mt-[14px] mb-[8px] flex items-center text-[14px] font-bold text-ink">{children}</div>;
}

function AddModal({ onClose }: { onClose: () => void }) {
  const { addProperty, toast } = useDesk();
  const [f, setF] = useState({ name: "10 Marla House", type: "House", sector: "Overseas A", plot: "", price: "", owner: "", purpose: "Sale" });
  const valid = f.plot.trim() && +f.price.replace(/\D/g, "") > 0 && f.owner.trim();
  const save = () => {
    if (!valid) return;
    addProperty({
      id: `P-${1054 + Math.floor(Math.random() * 900)}`,
      name: f.name,
      type: f.type as RegItem["type"],
      purpose: f.purpose as RegItem["purpose"],
      society: "Bahria Town",
      phase: "Phase 8",
      sector: f.sector,
      block: "Block A",
      plot: f.plot,
      area: f.name.split(" ").slice(0, 2).join(" "),
      price: +f.price.replace(/\D/g, ""),
      owner: f.owner,
      ownerPhone: "+92 300 •••• 000",
      status: "Available",
      agent: "ali",
      img: "/img/hero-villa.jpg",
      confirmedDays: 0,
      published: false,
    });
    toast(`${f.name}, Plot ${f.plot} added to your register`);
    onClose();
  };
  const field = "h-[40px] w-full rounded-[10px] border border-[#d5deea] px-[12px] text-[14px] outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10";
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#0b1f3a]/35 backdrop-blur-[2px]" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="palette w-[calc(100%-20px)] max-w-[520px] rounded-[18px] bg-white p-[22px] shadow-[0_40px_80px_-30px_rgb(4_18_40/0.6)]" role="dialog" aria-label="Add property">
        <div className="flex items-center">
          <h2 className="text-[19px] font-bold text-ink">Add property to register</h2>
          <button onClick={onClose} aria-label="Close" className="ml-auto grid size-[32px] place-items-center rounded-[8px] text-muted hover:bg-page">
            <X className="size-[17px]" />
          </button>
        </div>
        <p className="text-[13px] text-muted">Bahria Town › Phase 8. Owner details stay private to your agency.</p>
        <div className="mt-[14px] grid grid-cols-1 gap-[12px] sm:grid-cols-2">
          <label className="text-[12.5px] sm:col-span-2 font-semibold text-ink">
            Property
            <input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={`${field} mt-[4px] font-normal`} />
          </label>
          <label className="text-[12.5px] font-semibold text-ink">
            Sector / block
            <select value={f.sector} onChange={(e) => setF({ ...f, sector: e.target.value })} className={`${field} mt-[4px] bg-white font-normal`}>
              {["Overseas A", "Sector F", "Sector E", "Usman Block", "Ali Block", "Sector N"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="text-[12.5px] font-semibold text-ink">
            Plot no.
            <input value={f.plot} onChange={(e) => setF({ ...f, plot: e.target.value.slice(0, 8) })} placeholder="e.g. 214" className={`${field} mt-[4px] font-normal`} />
          </label>
          <label className="text-[12.5px] font-semibold text-ink">
            {f.purpose === "Sale" ? "Demand (PKR)" : "Rent (PKR / month)"}
            <input value={f.price ? (+f.price.replace(/\D/g, "")).toLocaleString("en-IN") : ""} onChange={(e) => setF({ ...f, price: e.target.value.replace(/\D/g, "").slice(0, 11) })} inputMode="numeric" placeholder="1,85,00,000" className={`${field} mt-[4px] font-normal`} />
          </label>
          <label className="text-[12.5px] font-semibold text-ink">
            Purpose
            <select value={f.purpose} onChange={(e) => setF({ ...f, purpose: e.target.value })} className={`${field} mt-[4px] bg-white font-normal`}>
              <option>Sale</option>
              <option>Rent</option>
            </select>
          </label>
          <label className="text-[12.5px] sm:col-span-2 font-semibold text-ink">
            Owner name
            <input value={f.owner} onChange={(e) => setF({ ...f, owner: e.target.value })} placeholder="e.g. Khalid Mehmood" className={`${field} mt-[4px] font-normal`} />
          </label>
        </div>
        <div className="mt-[18px] flex items-center justify-end gap-[10px]">
          <button onClick={onClose} className="h-[40px] rounded-[10px] border border-line px-[16px] text-[14px] font-semibold text-ink hover:bg-page">
            Cancel
          </button>
          <button onClick={save} disabled={!valid} className="btn-primary flex h-[40px] items-center gap-[6px] rounded-[10px] px-[18px] text-[14px] font-semibold disabled:opacity-50">
            <Plus className="size-[16px]" /> Add to register
          </button>
        </div>
      </div>
    </div>
  );
}

