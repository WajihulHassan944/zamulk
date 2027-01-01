"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, Calculator, CheckCircle2, Coins, CornerDownLeft, Gavel, Handshake, House, ImageIcon, Layers, Plus, Search, Settings, Store, Target, UserPlus, Users, UsersRound } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { DashShell, type DashLink } from "../dash/DashShell";
import { Finish } from "../dash/Finish";
import { DeskProvider, useDesk } from "./store";
import { showPhone, useAccount } from "@/lib/account";
import { pageFirst, pageOf, useChanges } from "@/lib/changes";
import { fmtShort } from "@/lib/desk";
import { AGENCY, answersOf } from "@/lib/profile";

const MAIN: DashLink[] = [
  { href: "/desk", label: "Dashboard", icon: House },
  { href: "/desk/register", label: "Properties", icon: Layers },
  { href: "/desk/leads", label: "Leads", icon: Users },
  { href: "/desk/deals", label: "Deals", icon: Handshake },
  { href: "/desk/commissions", label: "Commission", icon: Coins },
];
const MORE: DashLink[] = [
  { href: "/desk/listings", label: "Listings", icon: ImageIcon },
  { href: "/desk/add", label: "Add property", icon: Plus },
  { href: "/desk/wanted", label: "Wanted matches", icon: Target },
  { href: "/desk/auction", label: "Auction room", icon: Gavel },
  { href: "/desk/calculators", label: "Calculators", icon: Calculator },
  { href: "/desk/agency", label: "Agency page", icon: Store },
  { href: "/desk/team", label: "Team", icon: UsersRound },
  { href: "/desk/reports", label: "Reports", icon: BarChart3 },
  { href: "/desk/settings", label: "Settings", icon: Settings },
];
const NAV = [...MAIN, ...MORE];
const openPalette = () => window.dispatchEvent(new Event("desk-search"));
const NOTICES = [
  { text: "Usman Baig messaged about the 10 Marla in Overseas A", ago: "4 min ago" },
  { text: "A new wanted request matches 3 of your listings", ago: "22 min ago" },
  { text: "Sara Khan closed a deal: 1 Kanal villa, Sector P", ago: "Yesterday" },
];

export function DeskShell({ children }: { children: ReactNode }) {
  return (
    <DeskProvider>
      <Frame>{children}</Frame>
      <Toasts />
    </DeskProvider>
  );
}

function Frame({ children }: { children: ReactNode }) {
  const { user, ready } = useAccount();
  const { leads } = useDesk();
  const mine = user?.role === "agent";
  const path = usePathname();
  const changes = useChanges();
  const nav = MAIN.map((l) => (l.href === "/desk/leads" ? { ...l, count: leads.filter((x) => x.stage === "New").length } : l));
  return (
    <DashShell home="/desk" groups={[{ title: "Work", links: nav }, { title: "Agency", links: MORE }]} bar={nav.slice(0, 4)} search={<SearchField />} notices={NOTICES} user={{ name: mine ? user.name : "Ali Raza", sub: mine ? (user.agency?.name ?? showPhone(user.phone)) : "Owner, Enclave Properties", photo: mine ? user.agency?.photo : "/img/broker-4.jpg" }} tools={<Tools />}>
      {ready && !(mine && user.agency?.verified) && (
        <div className="mb-[14px] flex flex-wrap items-center gap-x-[16px] gap-y-[10px] rounded-[16px] bg-brand-50 px-[18px] py-[12px] text-[14px] text-ink">
          <p className="min-w-[220px] flex-1 leading-snug">
            {!mine ? (
              "You’re looking at a sample agency. Add yours to start with your own listings and leads."
            ) : user.agency ? (
              <>
                <b className="font-semibold">We’re checking {user.agency.name}.</b> You can set everything up now. The green tick appears once we’ve visited your office. Figures here are examples for now.
              </>
            ) : (
              "Add your agency’s details so we can verify you."
            )}
          </p>
          {!mine && !user && (
            <Link href="/sign-in?next=/desk" className="font-semibold text-brand-700 hover:underline">
              Sign in
            </Link>
          )}
          {!(mine && user.agency) && (
            <Link href="/sign-up?type=agent" className="btn-primary grid h-[38px] place-items-center rounded-full px-[18px] text-[13.5px] font-semibold">
              {mine ? "Add details" : "Create agency account"}
            </Link>
          )}
        </div>
      )}
      {path === "/desk" && mine && user.agency && <Finish pages={AGENCY} v={{ ...answersOf(AGENCY, user.agency), ...pageOf(changes, user.phone, pageFirst(user.agency)) }} papers={!!user.agency.papers?.length} href="/desk/settings" why="A full profile is checked sooner." />}
      {children}
    </DashShell>
  );
}

/** Looks like a field and opens the search window. */
function SearchField() {
  return (
    <button onClick={openPalette} className="hidden h-[44px] w-full max-w-[380px] items-center gap-[10px] rounded-full bg-white px-[16px] text-left text-[14px] text-muted ring-1 ring-line transition hover:ring-brand-400 sm:flex">
      <Search className="size-[17px]" strokeWidth={2} /> <span className="flex-1 truncate">Search properties, leads, owners…</span>
      <kbd className="rounded-[6px] bg-page font-sans px-[7px] py-[2px] text-[11.5px] font-medium text-muted ring-1 ring-line max-lg:hidden">Ctrl K</kbd>
    </button>
  );
}

/** Search everything (Ctrl K) and add something new. */
function Tools() {
  const [palette, setPalette] = useState(false);
  const [adding, setAdding] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((p) => !p);
      }
      if (e.key === "Escape") setAdding(false);
    };
    const down = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setAdding(false);
    const show = () => setPalette(true);
    window.addEventListener("desk-search", show);
    window.addEventListener("keydown", key);
    document.addEventListener("pointerdown", down);
    return () => {
      window.removeEventListener("desk-search", show);
      window.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", down);
    };
  }, []);
  return (
    <>
      <button onClick={() => setPalette(true)} aria-label="Search (Ctrl K)" title="Search (Ctrl K)" className="grid sm:hidden size-[42px] place-items-center rounded-full bg-white text-ink ring-1 ring-line transition hover:ring-brand-400">
        <Search className="size-[18px]" strokeWidth={1.9} />
      </button>
      <div ref={ref} className="relative">
        <button onClick={() => setAdding((o) => !o)} aria-expanded={adding} aria-label="Add" className="btn-primary flex h-[42px] items-center gap-[7px] rounded-full px-[13px] text-[14px] font-semibold sm:px-[18px]">
          <Plus className="size-[17px]" /> <span className="hidden sm:inline">Add</span>
        </button>
        {adding && (
          <div className="desk-pop absolute top-[calc(100%+8px)] right-0 z-40 w-[220px] rounded-[16px] border border-line bg-white p-[6px] shadow-float">
            {([[ImageIcon, "Listing on Zamulk", "/desk/add"], [Layers, "Property in register", "/desk/register?new=1"], [UserPlus, "Lead", "/desk/leads?new=1"], [Handshake, "Deal", "/desk/deals"]] as const).map(([I, t, h]) => (
              <Link key={t} href={h} onClick={() => setAdding(false)} className="flex items-center gap-[10px] rounded-[10px] px-[11px] py-[9px] text-[14px] text-ink hover:bg-page">
                <I className="size-[17px] text-brand-600" strokeWidth={1.8} /> {t}
              </Link>
            ))}
          </div>
        )}
      </div>
      {palette && <CommandPalette onClose={() => setPalette(false)} />}
    </>
  );
}

/** Ctrl/⌘K: one box to jump to any property, lead or screen. */
function CommandPalette({ onClose }: { onClose: () => void }) {
  const { register, leads } = useDesk();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus(), []);

  const items = useMemo(() => {
    const s = q.trim().toLowerCase();
    const match = (t: string) => !s || t.toLowerCase().includes(s);
    const pages = NAV.filter((n) => match(n.label)).map((n) => ({ group: "Go to", title: n.label, sub: "", href: n.href, icon: n.icon }));
    const props = register
      .filter((r) => match(`${r.name} ${r.sector} ${r.block} ${r.plot} ${r.owner} ${r.id}`))
      .slice(0, 5)
      .map((r) => ({ group: "Properties", title: `${r.name} · Plot ${r.plot}`, sub: `${r.sector}, ${r.phase} · PKR ${fmtShort(r.price)} · ${r.status}`, href: `/desk/register?open=${r.id}`, icon: Layers }));
    const ls = leads
      .filter((l) => match(`${l.name} ${l.need} ${l.id}`))
      .slice(0, 4)
      .map((l) => ({ group: "Leads", title: l.name, sub: `${l.need} · ${l.stage}`, href: `/desk/leads?open=${l.id}`, icon: Users }));
    return [...(s ? [] : pages.slice(0, 4)), ...props, ...ls, ...(s ? pages : [])];
  }, [q, register, leads]);

  const go = (i: number) => {
    const it = items[i];
    if (!it) return;
    router.push(it.href);
    onClose();
  };

  let lastGroup = "";
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-[#0b1f3a]/35 px-[10px] pt-[10vh] backdrop-blur-[2px] sm:pt-[12vh]" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="palette w-full max-w-[620px] overflow-hidden rounded-[18px] border border-line bg-white shadow-[0_40px_80px_-30px_rgb(4_18_40/0.6)]" role="dialog" aria-label="Search">
        <div className="flex items-center gap-[12px] border-b border-line px-[18px]">
          <Search className="size-[19px] text-muted" />
          <input
            ref={input}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setSel(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setSel((s) => Math.min(items.length - 1, s + 1));
              }
              if (e.key === "ArrowUp") {
                e.preventDefault();
                setSel((s) => Math.max(0, s - 1));
              }
              if (e.key === "Enter") go(sel);
              if (e.key === "Escape") onClose();
            }}
            placeholder="Search properties, leads, owners or pages…"
            className="h-[58px] flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-ink/40"
          />
          <kbd className="rounded-[6px] border border-line bg-page px-[6px] py-[1px] text-[11.5px] font-semibold text-muted">Esc</kbd>
        </div>
        <div className="max-h-[420px] overflow-y-auto p-[8px]">
          {items.length === 0 && <div className="px-[12px] py-[30px] text-center text-[14px] text-muted">No matches for “{q}”.</div>}
          {items.map((it, i) => {
            const head = it.group !== lastGroup ? it.group : null;
            lastGroup = it.group;
            return (
              <div key={`${it.group}-${it.title}-${i}`}>
                {head && <div className="px-[12px] pt-[10px] pb-[4px] text-[11.5px] font-bold tracking-[0.08em] text-muted uppercase">{head}</div>}
                <button onMouseEnter={() => setSel(i)} onClick={() => go(i)} className={`flex w-full items-center gap-[12px] rounded-[10px] px-[12px] py-[9px] text-left ${sel === i ? "bg-brand-50" : ""}`}>
                  <span className={`grid size-[32px] place-items-center rounded-[9px] ${sel === i ? "bg-brand-600 text-white" : "bg-page text-ink/70"}`}>
                    <it.icon className="size-[16px]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-semibold text-ink">{it.title}</span>
                    {it.sub && <span className="block truncate text-[12.5px] text-muted">{it.sub}</span>}
                  </span>
                  {sel === i && <CornerDownLeft className="size-[15px] text-brand-600" />}
                </button>
              </div>
            );
          })}
        </div>
        <div className="flex items-center gap-[16px] border-t border-line bg-page px-[18px] py-[8px] text-[12px] text-muted">
          <span>↑↓ to navigate</span>
          <span>↵ to open</span>
          <span className="ml-auto hidden sm:inline">Tip: search by plot number or owner name</span>
        </div>
      </div>
    </div>
  );
}

function Toasts() {
  const { toasts } = useDesk();
  return (
    <div className="pointer-events-none fixed right-[12px] bottom-[76px] left-[12px] z-50 flex flex-col items-end gap-[8px] sm:left-auto lg:right-[24px] lg:bottom-[24px]" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="desk-toast flex items-center gap-[10px] rounded-[12px] bg-[#0b1f3a] px-[16px] py-[11px] text-[13.5px] text-white shadow-[0_20px_40px_-16px_rgb(4_18_40/0.7)]">
          <CheckCircle2 className="size-[17px] text-[#4ade80]" /> {t.text}
        </div>
      ))}
    </div>
  );
}
