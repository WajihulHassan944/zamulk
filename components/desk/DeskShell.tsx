"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Bell,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Coins,
  CornerDownLeft,
  Handshake,
  HelpCircle,
  House,
  ImageIcon,
  Info,
  Layers,
  LogOut,
  Menu,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  Target,
  User,
  UserPlus,
  Users,
  UsersRound,
  X,
} from "lucide-react";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { WhatsAppIcon } from "../icons";
import { DeskProvider, useDesk } from "./store";
import { fmtShort } from "@/lib/desk";

const NAV = [
  { href: "/desk", label: "Dashboard", icon: House },
  { href: "/desk/register", label: "Property register", icon: Layers, count: "312" },
  { href: "/desk/leads", label: "Leads", icon: Users, badge: true },
  { href: "/desk/deals", label: "Deals", icon: Handshake },
  { href: "/desk/commissions", label: "Commissions", icon: Coins },
  { href: "/desk/listings", label: "Listings", icon: ImageIcon },
  { href: "/desk/wanted", label: "Wanted matches", icon: Target, count: "9" },
  { href: "/desk/team", label: "Team", icon: UsersRound },
  { href: "/desk/reports", label: "Reports", icon: BarChart3 },
  { href: "/desk/settings", label: "Settings", icon: Settings },
] as const;

/** Below xl the sidebar becomes an off-canvas drawer; phones also get a bottom tab bar. */
const NavCtx = createContext<{ open: boolean; setOpen: (v: boolean) => void }>({ open: false, setOpen: () => {} });

export function DeskShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.classList.remove("menu-open");
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <DeskProvider>
      <NavCtx.Provider value={{ open, setOpen }}>
        <div className="desk grid min-h-screen grid-cols-1 bg-[#f3f6fb] xl:grid-cols-[248px_1fr]">
          <Sidebar />
          <div
            aria-hidden
            onClick={() => setOpen(false)}
            className={`fixed inset-0 z-40 bg-[#0b1f3a]/45 backdrop-blur-[2px] transition-opacity duration-300 xl:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
          />
          <div className="flex min-w-0 flex-col">
            <TopBar />
            <div className="flex-1 px-[12px] pt-[14px] pb-[96px] sm:px-[20px] sm:pt-[18px] lg:pb-[30px] xl:px-[26px] xl:pt-[20px]">{children}</div>
          </div>
        </div>
        <BottomNav />
        <Toasts />
      </NavCtx.Provider>
    </DeskProvider>
  );
}

const TABS = [
  { href: "/desk", label: "Home", icon: House },
  { href: "/desk/register", label: "Register", icon: Layers },
  { href: "/desk/leads", label: "Leads", icon: Users },
  { href: "/desk/deals", label: "Deals", icon: Handshake },
] as const;

function BottomNav() {
  const path = usePathname();
  const { setOpen } = useContext(NavCtx);
  return (
    <nav aria-label="Broker Desk" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
      {TABS.map((t) => {
        const on = t.href === "/desk" ? path === "/desk" : path.startsWith(t.href);
        return (
          <Link key={t.href} href={t.href} aria-current={on ? "page" : undefined} className={`relative flex h-[60px] flex-col items-center justify-center gap-[3px] text-[11px] font-semibold transition-colors ${on ? "text-brand-600" : "text-ink/60"}`}>
            {on && <span className="absolute top-0 h-[3px] w-[28px] rounded-b-full bg-brand-600" />}
            <t.icon className="size-[20px]" strokeWidth={on ? 2.2 : 1.8} />
            {t.label}
          </Link>
        );
      })}
      <button onClick={() => setOpen(true)} className="flex h-[60px] flex-col items-center justify-center gap-[3px] text-[11px] font-semibold text-ink/60">
        <Menu className="size-[20px]" strokeWidth={1.8} />
        More
      </button>
    </nav>
  );
}

function Sidebar() {
  const path = usePathname();
  const { staleCount, confirmAll, leads, toast } = useDesk();
  const [agencyOpen, setAgencyOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const { open, setOpen } = useContext(NavCtx);
  const newLeads = leads.filter((l) => l.stage === "New").length + 19;

  const runConfirmAll = () => {
    setConfirming(true);
    window.setTimeout(() => {
      const n = staleCount;
      confirmAll();
      setConfirming(false);
      toast(`${n} listings re-confirmed · badges refreshed on Zamulk`);
    }, 1100);
  };

  return (
    <aside
      className={`desk-side fixed inset-y-0 left-0 z-50 flex h-[100dvh] w-[272px] flex-col text-white shadow-[20px_0_60px_-20px_rgb(4_18_40/0.6)] transition-transform duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] xl:sticky xl:top-0 xl:z-auto xl:h-screen xl:w-auto xl:translate-x-0 xl:shadow-none ${open ? "translate-x-0" : "-translate-x-full"}`}
      aria-label="Broker Desk navigation"
    >
      <div className="flex items-center pr-[12px]">
        <Link href="/desk" className="flex items-center gap-[10px] px-[22px] pt-[18px]">
          <Image src="/brand/zamulk-logo-white.png" alt="Zamulk" width={151} height={138} className="h-[44px] w-auto" />
          <span className="text-[17px] leading-tight font-semibold text-white/90">Broker Desk</span>
        </Link>
        <button onClick={() => setOpen(false)} aria-label="Close menu" className="mt-[18px] ml-auto grid size-[36px] place-items-center rounded-[10px] text-white/70 hover:bg-white/10 xl:hidden">
          <X className="size-[19px]" />
        </button>
      </div>

      <div className="relative mx-[14px] mt-[16px]">
        <button onClick={() => setAgencyOpen((o) => !o)} aria-expanded={agencyOpen} className="flex w-full items-center gap-[10px] rounded-[12px] border border-white/12 bg-white/[0.06] px-[12px] py-[10px] text-left transition hover:bg-white/[0.1]">
          <Building2 className="size-[22px] text-white/80" strokeWidth={1.6} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[14px] font-semibold">Enclave Properties</span>
            <span className="block text-[12px] text-white/60">Agency plan</span>
          </span>
          <ChevronDown className={`size-[16px] text-white/60 transition-transform ${agencyOpen ? "rotate-180" : ""}`} />
        </button>
        {agencyOpen && (
          <div className="desk-pop absolute top-[calc(100%+6px)] right-0 left-0 z-30 rounded-[12px] bg-white p-[6px] text-ink shadow-[0_20px_40px_-16px_rgb(4_18_40/0.6)]">
            {[
              ["Enclave Properties", "Agency plan", true],
              ["Enclave Rentals", "Solo plan", false],
            ].map(([n, p, on]) => (
              <button key={n as string} onClick={() => setAgencyOpen(false)} className="flex w-full items-center gap-[10px] rounded-[8px] px-[10px] py-[8px] text-left hover:bg-page">
                <Building2 className="size-[18px] text-brand-600" />
                <span className="flex-1">
                  <span className="block text-[13.5px] font-semibold">{n as string}</span>
                  <span className="block text-[12px] text-muted">{p as string}</span>
                </span>
                {on && <Check className="size-[15px] text-brand-600" />}
              </button>
            ))}
            <div className="my-[4px] h-px bg-line" />
            <button onClick={() => setAgencyOpen(false)} className="flex w-full items-center gap-[10px] rounded-[8px] px-[10px] py-[8px] text-[13px] font-semibold text-brand-600 hover:bg-page">
              <Plus className="size-[15px]" /> Add another agency
            </button>
          </div>
        )}
      </div>

      <nav className="desk-scroll mt-[12px] min-h-0 flex-1 space-y-[1px] overflow-y-auto px-[10px]">
        {NAV.map((n) => {
          const on = n.href === "/desk" ? path === "/desk" : path.startsWith(n.href);
          return (
            <Link key={n.href} href={n.href} aria-current={on ? "page" : undefined} className={`desk-nav ${on ? "is-on" : ""}`}>
              <n.icon className="size-[19px] shrink-0" strokeWidth={1.8} />
              <span className="flex-1">{n.label}</span>
              {"badge" in n && <span className="rounded-full bg-[#ef4444] px-[8px] py-[1px] text-[11.5px] font-bold">{newLeads} new</span>}
              {"count" in n && <span className="rounded-full bg-white/12 px-[8px] py-[1px] text-[11.5px] font-semibold text-white/85">{n.count}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="px-[14px] pb-[10px]">
        {staleCount > 0 ? (
          <div className="rounded-[14px] border border-[#f5b35b]/50 bg-[#f59e0b]/[0.08] p-[14px]">
            <div className="flex items-center gap-[8px] text-[15px] font-bold">
              <AlertTriangle className="size-[18px] text-[#fbbf24]" /> Freshness
            </div>
            <p className="mt-[4px] text-[13px] text-white/75">
              <b className="text-white tabular-nums">{staleCount}</b> listings need re-confirming.
            </p>
            <button onClick={runConfirmAll} disabled={confirming} className="mt-[10px] flex h-[38px] w-full items-center justify-center gap-[8px] rounded-[10px] bg-[#fde9c4] text-[13.5px] font-bold text-[#0b1f3a] transition hover:bg-[#fff1d6]">
              {confirming ? "Confirming with owners…" : "Re-confirm all"} {!confirming && <ArrowRight className="size-[15px]" />}
            </button>
          </div>
        ) : (
          <div className="pop-in flex items-center gap-[10px] rounded-[14px] border border-[#4ade80]/30 bg-[#22c55e]/[0.1] p-[14px] text-[13px] text-white/85">
            <CheckCircle2 className="size-[20px] shrink-0 text-[#4ade80]" /> All listings are fresh. Next check in 7 days.
          </div>
        )}
      </div>

      <UserMenu />
    </aside>
  );
}

function UserMenu() {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative border-t border-white/10 px-[14px] py-[12px]">
      <button onClick={() => setOpen((o) => !o)} className="flex w-full items-center gap-[10px] rounded-[10px] p-[4px] text-left hover:bg-white/[0.06]">
        <span className="relative size-[40px] overflow-hidden rounded-full ring-2 ring-white/20">
          <Image src="/img/broker-4.jpg" alt="" fill sizes="40px" className="object-cover" />
        </span>
        <span className="flex-1">
          <span className="block text-[14.5px] font-semibold">Ali Raza</span>
          <span className="block text-[12px] text-white/60">Owner</span>
        </span>
        <MoreHorizontal className="size-[18px] text-white/60" />
      </button>
      {open && (
        <div className="desk-pop absolute right-[14px] bottom-[calc(100%-4px)] left-[14px] z-30 rounded-[12px] bg-white p-[6px] text-ink shadow-[0_20px_40px_-16px_rgb(4_18_40/0.6)]">
          {[
            [User, "My profile", "/desk/settings"],
            [Settings, "Agency settings", "/desk/settings"],
            [HelpCircle, "Help & training", "/desk/settings"],
            [LogOut, "Back to Zamulk.com", "/"],
          ].map(([I, t, h]) => {
            const Icon = I as typeof User;
            return (
              <Link key={t as string} href={h as string} onClick={() => setOpen(false)} className="flex items-center gap-[10px] rounded-[8px] px-[10px] py-[8px] text-[13.5px] hover:bg-page">
                <Icon className="size-[16px] text-muted" /> {t as string}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function TopBar() {
  const [palette, setPalette] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const [bell, setBell] = useState(false);
  const [unread, setUnread] = useState(3);
  const ref = useRef<HTMLDivElement>(null);
  const { setOpen } = useContext(NavCtx);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((p) => !p);
      }
      if (e.key === "Escape") {
        setNewOpen(false);
        setBell(false);
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) {
        setNewOpen(false);
        setBell(false);
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return (
    <header ref={ref} className="sticky top-0 z-20 flex h-[60px] items-center gap-[8px] border-b border-line/70 bg-[#f3f6fb]/85 px-[12px] backdrop-blur-md sm:gap-[14px] sm:px-[20px] xl:h-[68px] xl:px-[26px]">
      <button onClick={() => setOpen(true)} aria-label="Open menu" className="grid size-[40px] shrink-0 place-items-center rounded-[11px] text-ink transition hover:bg-white xl:hidden">
        <Menu className="size-[21px]" />
      </button>
      <button onClick={() => setPalette(true)} className="flex h-[40px] min-w-0 flex-1 items-center gap-[10px] rounded-[11px] border border-[#d9e1ec] bg-white px-[12px] text-left text-[14px] text-muted transition hover:border-brand-400 sm:h-[42px] sm:px-[14px] md:max-w-[440px]">
        <Search className="size-[17px] shrink-0" /> <span className="truncate"><span className="sm:hidden">Search…</span><span className="hidden sm:inline">Search properties, leads, owners…</span></span>
        <kbd className="ml-auto hidden md:inline rounded-[6px] border border-line bg-page px-[6px] py-[1px] text-[11.5px] font-semibold text-ink/70">Ctrl K</kbd>
      </button>

      <div className="relative md:ml-auto">
        <button onClick={() => setNewOpen((o) => !o)} aria-expanded={newOpen} aria-label="New" className="btn-primary flex h-[40px] items-center gap-[8px] rounded-[11px] px-[11px] text-[14.5px] font-semibold sm:h-[42px] sm:pr-[12px] sm:pl-[16px]">
          <Plus className="size-[17px]" /> <span className="hidden sm:inline">New</span> <span className="ml-[4px] hidden h-[20px] w-px bg-white/35 sm:block" /> <ChevronDown className={`hidden size-[15px] transition-transform sm:block ${newOpen ? "rotate-180" : ""}`} />
        </button>
        {newOpen && (
          <div className="desk-pop absolute top-[calc(100%+6px)] right-0 z-30 w-[220px] rounded-[12px] border border-line bg-white p-[6px] shadow-card">
            {[
              [Layers, "Property", "Add to your register", "/desk/register?new=1"],
              [UserPlus, "Lead", "From a call or walk-in", "/desk/leads?new=1"],
              [Handshake, "Deal", "Record a token or sale", "/desk/deals"],
            ].map(([I, t, s, h]) => {
              const Icon = I as typeof User;
              return (
                <Link key={t as string} href={h as string} onClick={() => setNewOpen(false)} className="flex items-center gap-[10px] rounded-[8px] px-[10px] py-[8px] hover:bg-page">
                  <span className="grid size-[32px] place-items-center rounded-[9px] bg-brand-50 text-brand-600">
                    <Icon className="size-[16px]" />
                  </span>
                  <span>
                    <span className="block text-[14px] font-semibold text-ink">{t as string}</span>
                    <span className="block text-[12px] text-muted">{s as string}</span>
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      <div className="relative">
        <button
          onClick={() => {
            setBell((b) => !b);
            setUnread(0);
          }}
          aria-label="Notifications"
          className="relative grid size-[42px] place-items-center rounded-[11px] text-ink transition hover:bg-white"
        >
          <Bell className="size-[20px]" />
          {unread > 0 && <span className="absolute top-[8px] right-[9px] size-[9px] rounded-full bg-[#ef4444] ring-2 ring-[#f3f6fb]" />}
        </button>
        {bell && (
          <div className="desk-pop fixed top-[64px] right-[10px] left-[10px] z-30 rounded-[14px] sm:absolute sm:top-[calc(100%+6px)] sm:right-0 sm:left-auto sm:w-[340px] border border-line bg-white p-[8px] shadow-card">
            <div className="px-[8px] pt-[4px] pb-[8px] text-[14px] font-bold text-ink">Notifications</div>
            {[
              [WhatsAppIcon, "text-[#1faa53]", "Usman Baig messaged about 10 Marla, Overseas A", "4 min ago"],
              [Target, "text-brand-600", "New wanted request matches 3 of your listings", "22 min ago"],
              [AlertTriangle, "text-[#d97706]", "5 Marla House (P-1044) not confirmed for 9 days", "1 h ago"],
              [Info, "text-muted", "Sara Khan closed a deal: 1 Kanal Villa, Sector P", "Yesterday"],
            ].map(([I, c, t, a], i) => {
              const Icon = I as typeof User;
              return (
                <div key={i} className="flex gap-[10px] rounded-[10px] px-[8px] py-[8px] hover:bg-page">
                  <Icon className={`mt-[2px] size-[17px] shrink-0 ${c as string}`} />
                  <span className="flex-1">
                    <span className="block text-[13px] leading-snug text-ink">{t as string}</span>
                    <span className="block text-[11.5px] text-muted">{a as string}</span>
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <span className="hidden h-[42px] items-center gap-[8px] rounded-[11px] border border-line bg-white px-[14px] text-[13.5px] font-semibold text-ink lg:flex">
        <WhatsAppIcon className="size-[19px] text-[#1faa53]" /> WhatsApp connected <span className="live-dot" />
      </span>
      {palette && <CommandPalette onClose={() => setPalette(false)} />}
    </header>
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
