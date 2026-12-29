"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { Bell, ChevronLeft, Ellipsis, Globe, LogOut, Search, Settings } from "lucide-react";
import { account, useAccount } from "@/lib/account";

type Icon = ComponentType<{ className?: string; strokeWidth?: number }>;
export type DashLink = { href: string; label: string; icon: Icon; on?: boolean; count?: number };
export type DashGroup = { title: string; links: DashLink[] };
export type Notice = { text: string; ago: string };

const VIEWS = [
  { href: "/account", label: "Customer", at: "/account" },
  { href: "/desk", label: "Agent", at: "/desk" },
  { href: "/developer", label: "Developer", at: "/developer" },
  { href: "/admin", label: "Admin", at: "/admin" },
];

/** Closes a menu on an outside tap, Escape or a change of page. */
function useMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const path = usePathname();
  const [last, setLast] = useState(path);
  if (last !== path) {
    setLast(path);
    setOpen(false);
  }
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  return [open, setOpen, ref] as const;
}

const MENU = "desk-pop absolute top-[calc(100%+8px)] right-0 z-40 rounded-[16px] border border-line bg-white p-[6px] shadow-float";
const ITEM = "flex w-full items-center gap-[10px] rounded-[10px] px-[11px] py-[9px] text-left text-[14px] text-ink transition hover:bg-page";

/** The frame around every dashboard: a sidebar of pages, and search, notices and your profile on top. Phones get a bottom bar. */
export function DashShell({ home, groups, bar, search, notices = [], user, tools, children }: { home: string; groups: DashGroup[]; bar: DashLink[]; search?: ReactNode; notices?: Notice[]; user: { name: string; sub: string; photo?: string }; tools?: ReactNode; children: ReactNode }) {
  const path = usePathname();
  const signedIn = useAccount().user;
  const [rail, setRail] = useState(false);
  const [seen, setSeen] = useState(false);
  const [bellOpen, setBellOpen, bellRef] = useMenu();
  const [meOpen, setMeOpen, meRef] = useMenu();
  const isOn = (l: DashLink) => l.on ?? (l.href === home ? path === home : path.startsWith(l.href));
  const round = "relative grid size-[42px] shrink-0 place-items-center rounded-full bg-white text-ink ring-1 ring-line transition hover:ring-brand-400";
  const rest = groups.flatMap((g) => g.links).filter((l) => !bar.some((b) => b.href === l.href));

  const views = (
    <div className="grid grid-cols-2 gap-[2px] rounded-[10px] bg-page p-[3px]">
      {VIEWS.map((v) => (
        <Link key={v.at} href={v.href} aria-current={path.startsWith(v.at) ? "page" : undefined} className={`rounded-[8px] py-[6px] text-center text-[12.5px] ${path.startsWith(v.at) ? "bg-white font-semibold text-ink shadow-soft" : "text-ink/65 hover:text-ink"}`}>
          {v.label}
        </Link>
      ))}
    </div>
  );

  return (
    <div data-rail={rail} className="desk min-h-screen bg-[#f4f7fb] lg:pl-[76px] wide:pl-[252px]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[76px] flex-col border-r border-line bg-white lg:flex wide:w-[252px]">
        <Link href={home} aria-label="Dashboard home" className="flex h-[82px] shrink-0 items-center justify-center wide:justify-start wide:px-[24px]">
          <Image src="/brand/zamulk-logo.png" alt="Zamulk" width={151} height={138} className="h-[44px] w-auto wide:h-[54px]" priority />
        </Link>
        <nav aria-label="Dashboard" className="desk-scroll flex-1 overflow-y-auto px-[14px] pt-[6px] pb-[14px]">
          {groups.map((g, i) => (
            <div key={g.title} className={i ? "mt-[14px] border-t border-line pt-[14px] wide:mt-[clamp(6px,2vh,20px)] wide:border-0 wide:pt-0" : ""}>
              <div className="mb-[4px] hidden px-[12px] text-[12px] font-medium text-muted wide:block">{g.title}</div>
              <ul className="space-y-[2px]">
                {g.links.map((l) => {
                  const on = isOn(l);
                  return (
                    <li key={l.href}>
                      <Link href={l.href} title={l.label} aria-label={l.label} aria-current={on ? "page" : undefined} className={`relative flex h-[clamp(30px,4.6vh,42px)] items-center justify-center gap-[12px] rounded-[12px] text-[14px] transition wide:justify-start wide:px-[12px] ${on ? "bg-navy-800 font-semibold text-white" : "font-medium text-ink/75 hover:bg-page hover:text-ink"}`}>
                        <l.icon className={`size-[19px] shrink-0 ${on ? "" : "text-ink/55"}`} strokeWidth={1.8} />
                        <span className="hidden min-w-0 flex-1 truncate wide:block">{l.label}</span>
                        {!!l.count && (
                          <>
                            <span className={`hidden rounded-full px-[8px] py-[1px] text-[12px] font-semibold tabular-nums wide:block ${on ? "bg-white/20" : "bg-brand-50 text-brand-700"}`}>{l.count}</span>
                            <span aria-hidden className="absolute top-[8px] right-[9px] size-[8px] rounded-full bg-brand-500 ring-2 ring-white wide:hidden" />
                          </>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
        <div className="shrink-0 space-y-[8px] border-t border-line p-[14px] [@media(max-height:860px)]:py-[9px]">
          <div className="hidden wide:block">
            <div className="mb-[7px] px-[2px] text-[12px] font-medium text-muted">Preview another dashboard</div>
            {views}
          </div>
          <Link href="/" title="Go to Zamulk" aria-label="Go to Zamulk" className="flex h-[40px] items-center justify-center gap-[12px] rounded-[12px] text-[14px] font-medium text-ink/75 transition hover:bg-page hover:text-ink wide:justify-start wide:px-[12px]">
            <Globe className="size-[19px] text-ink/55" strokeWidth={1.8} /> <span className="hidden wide:block">Go to Zamulk</span>
          </Link>
        </div>
        {/* Below 1400px the sidebar is always the narrow one, so there is nothing to fold */}
        <button onClick={() => setRail(!rail)} aria-label={rail ? "Show menu labels" : "Hide menu labels"} title={rail ? "Show menu labels" : "Hide menu labels"} className="absolute top-[29px] -right-[13px] hidden size-[26px] place-items-center rounded-full bg-white text-ink/70 shadow-soft ring-1 ring-line transition hover:text-brand-600 min-[1400px]:grid">
          <ChevronLeft className={`size-[15px] transition-transform ${rail ? "rotate-180" : ""}`} strokeWidth={2.2} />
        </button>
      </aside>

      <header className="sticky top-0 z-30 bg-[#f4f7fb]/90 backdrop-blur-md">
        <div className="mx-auto flex h-[66px] max-w-[1480px] items-center gap-[10px] px-[14px] sm:px-[24px] lg:h-[82px] xl:px-[32px]">
          <Link href={home} aria-label="Dashboard home" className="shrink-0 lg:hidden">
            <Image src="/brand/zamulk-logo.png" alt="Zamulk" width={151} height={138} className="h-[42px] w-auto" priority />
          </Link>
          {search}
          <div className="ml-auto flex shrink-0 items-center gap-[8px]">
            {tools}
            {notices.length > 0 && (
              <div ref={bellRef} className="relative">
                <button onClick={() => (setBellOpen(!bellOpen), setSeen(true))} aria-expanded={bellOpen} aria-label="Notifications" className={round}>
                  <Bell className="size-[19px]" strokeWidth={1.8} />
                  {!seen && <span className="absolute top-[10px] right-[11px] size-[8px] rounded-full bg-[#e5484d] ring-2 ring-white" />}
                </button>
                {bellOpen && (
                  <div className={`${MENU} w-[min(320px,calc(100vw-28px))] max-sm:-right-[50px]`}>
                    {notices.map((n) => (
                      <div key={n.text} className="rounded-[10px] px-[11px] py-[9px]">
                        <div className="text-[13.5px] leading-snug text-ink">{n.text}</div>
                        <div className="mt-[2px] text-[12px] text-muted">{n.ago}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            <div ref={meRef} className="relative">
              <button onClick={() => setMeOpen(!meOpen)} aria-expanded={meOpen} aria-label="Your profile" className="flex items-center gap-[9px] rounded-full bg-white p-[3px] ring-1 ring-line transition hover:ring-brand-400 sm:pr-[14px]">
                <span className="relative grid size-[36px] place-items-center overflow-hidden rounded-full bg-brand-600 text-[14px] font-semibold text-white">
                  {user.photo ? <Image src={user.photo} alt="" fill sizes="36px" unoptimized={user.photo.startsWith("data:")} className="object-cover" /> : user.name.charAt(0).toUpperCase()}
                </span>
                <span className="hidden max-w-[120px] truncate text-[14px] font-medium text-ink sm:block">{user.name.split(" ")[0]}</span>
              </button>
              {meOpen && (
                <div className={`${MENU} w-[236px]`}>
                  <div className="px-[11px] pt-[8px] pb-[10px]">
                    <div className="truncate text-[15px] font-semibold text-ink">{user.name}</div>
                    <div className="truncate text-[12.5px] text-muted">{user.sub}</div>
                  </div>
                  <div className="border-t border-line px-[11px] pt-[10px] pb-[8px] wide:hidden">
                    <div className="text-[12px] text-muted">Preview another dashboard</div>
                    <div className="mt-[7px]">{views}</div>
                  </div>
                  <div className="border-t border-line pt-[5px]">
                    <Link href="/" className={ITEM}>
                      <Globe className="size-[17px] text-muted" strokeWidth={1.8} /> Go to Zamulk
                    </Link>
                    {signedIn && (
                      <Link href="/account/settings" className={ITEM}>
                        <Settings className="size-[17px] text-muted" strokeWidth={1.8} /> Account settings
                      </Link>
                    )}
                    {signedIn && (
                      <button onClick={account.signOut} className={ITEM}>
                        <LogOut className="size-[17px] text-muted" strokeWidth={1.8} /> Sign out
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1480px] px-[14px] pt-[8px] pb-[100px] sm:px-[24px] lg:pb-[44px] xl:px-[32px]">{children}</main>

      <nav aria-label="Dashboard" className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
        {bar.map((l) => (
          <Link key={l.href} href={l.href} aria-current={isOn(l) ? "page" : undefined} className={`flex h-[60px] flex-1 flex-col items-center justify-center gap-[4px] text-[11.5px] font-medium ${isOn(l) ? "text-brand-600" : "text-ink/60"}`}>
            <l.icon className="size-[20px]" strokeWidth={isOn(l) ? 2.2 : 1.8} /> {l.label}
          </Link>
        ))}
        {rest.length > 0 && (
          <PhoneMore on={rest.some(isOn)}>
            {(close) => (
              <div className={`${MENU} !top-auto !bottom-[calc(100%+10px)] max-h-[calc(100dvh-150px)] w-[220px] overflow-y-auto`}>
                {rest.map((l) => (
                  <Link key={l.href} href={l.href} onClick={close} className={`${ITEM} ${isOn(l) ? "bg-brand-50 font-semibold text-brand-700" : ""}`}>
                    <l.icon className="size-[17px]" strokeWidth={1.8} /> <span className="flex-1">{l.label}</span>
                    {!!l.count && <span className="text-[12px] text-muted tabular-nums">{l.count}</span>}
                  </Link>
                ))}
              </div>
            )}
          </PhoneMore>
        )}
      </nav>
    </div>
  );
}

function PhoneMore({ on, children }: { on: boolean; children: (close: () => void) => ReactNode }) {
  const [phoneOpen, setPhoneOpen, phoneRef] = useMenu();
  return (
    <div ref={phoneRef} className="relative flex-1">
      <button onClick={() => setPhoneOpen(!phoneOpen)} aria-expanded={phoneOpen} className={`flex h-[60px] w-full flex-col items-center justify-center gap-[4px] text-[11.5px] font-medium ${on ? "text-brand-600" : "text-ink/60"}`}>
        <Ellipsis className="size-[20px]" strokeWidth={1.8} /> More
      </button>
      {phoneOpen && children(() => setPhoneOpen(false))}
    </div>
  );
}

/** The search box in the top bar. Phones have no room for it and use the pages instead. */
export function TopSearch({ hint, onSearch }: { hint: string; onSearch: (words: string) => void }) {
  return (
    <form
      role="search"
      className="hidden h-[44px] w-full max-w-[380px] items-center gap-[10px] rounded-full bg-white px-[16px] ring-1 ring-line transition focus-within:ring-2 focus-within:ring-brand-400 sm:flex"
      onSubmit={(e) => {
        e.preventDefault();
        onSearch(String(new FormData(e.currentTarget).get("q") ?? "").trim());
      }}
    >
      <Search className="size-[17px] shrink-0 text-muted" strokeWidth={2} />
      <input name="q" type="search" aria-label={hint} placeholder={hint} className="w-full min-w-0 bg-transparent text-[14px] text-ink outline-none placeholder:text-muted" />
    </form>
  );
}
