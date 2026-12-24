"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { Bell, ChevronDown, Ellipsis, Globe, LogOut } from "lucide-react";
import { account, useAccount } from "@/lib/account";

type Icon = ComponentType<{ className?: string; strokeWidth?: number }>;
export type DashLink = { href: string; label: string; icon: Icon; on?: boolean; count?: number };
export type Notice = { text: string; ago: string };

const VIEWS = [
  { href: "/account", label: "Personal", at: "/account" },
  { href: "/desk", label: "Agent", at: "/desk" },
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

/** The frame around every dashboard: logo, a pill menu, notices and your profile. Phones get a bottom bar. */
export function DashShell({ home, nav, more = [], notices = [], user, tools, children }: { home: string; nav: DashLink[]; more?: DashLink[]; notices?: Notice[]; user: { name: string; sub: string; photo?: string }; tools?: ReactNode; children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const signedIn = useAccount().user;
  const [seen, setSeen] = useState(false);
  const [extraOpen, setExtraOpen, extraRef] = useMenu();
  const [bellOpen, setBellOpen, bellRef] = useMenu();
  const [meOpen, setMeOpen, meRef] = useMenu();
  const isOn = (l: DashLink) => l.on ?? (l.href === home ? path === home : path.startsWith(l.href));
  const moreOn = more.some(isOn);
  const pill = (on: boolean) => `flex h-[40px] items-center gap-[7px] rounded-full px-[17px] text-[14px] whitespace-nowrap transition ${on ? "bg-navy-800 font-medium text-white" : "text-ink/70 hover:bg-page hover:text-ink"}`;
  const round = "relative grid size-[42px] shrink-0 place-items-center rounded-full bg-white text-ink ring-1 ring-line transition hover:ring-brand-400";
  const bar = nav.slice(0, more.length ? 4 : 5);

  const moreMenu = (up: boolean) => (
    <div className={`${MENU} w-[210px] ${up ? "!top-auto !bottom-[calc(100%+10px)]" : ""}`}>
      {[...(up ? nav.slice(4) : []), ...more].map((l) => (
        <Link key={l.href} href={l.href} onClick={() => setExtraOpen(false)} className={`${ITEM} ${isOn(l) ? "bg-brand-50 font-medium text-brand-700" : ""}`}>
          <l.icon className="size-[17px]" strokeWidth={1.8} /> {l.label}
        </Link>
      ))}
    </div>
  );

  return (
    <div className="desk min-h-screen bg-[#f4f7fb]">
      <header className="sticky top-0 z-30 bg-[#f4f7fb]/90 backdrop-blur-md">
        <div className="mx-auto flex h-[66px] max-w-[1440px] items-center gap-[10px] px-[14px] sm:px-[24px] lg:h-[82px] xl:px-[44px]">
          <Link href={home} aria-label="Dashboard home" className="shrink-0">
            <Image src="/brand/zamulk-logo.png" alt="Zamulk" width={151} height={138} className="h-[42px] w-auto lg:h-[52px]" priority />
          </Link>
          <nav aria-label="Dashboard" className="mx-auto hidden items-center rounded-full bg-white p-[4px] ring-1 ring-line lg:flex">
            {nav.map((l) => (
              <Link key={l.href} href={l.href} aria-current={isOn(l) ? "page" : undefined} className={pill(isOn(l))}>
                {l.label}
                {!!l.count && <span className={`rounded-full px-[7px] text-[12px] tabular-nums ${isOn(l) ? "bg-white/20" : "bg-brand-50 text-brand-700"}`}>{l.count}</span>}
              </Link>
            ))}
            {more.length > 0 && (
              <div ref={extraRef} className="relative max-lg:hidden">
                <button onClick={() => setExtraOpen(!extraOpen)} aria-expanded={extraOpen} className={pill(moreOn)}>
                  {more.find(isOn)?.label ?? "More"} <ChevronDown className={`size-[15px] transition-transform ${extraOpen ? "rotate-180" : ""}`} />
                </button>
                {extraOpen && moreMenu(false)}
              </div>
            )}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-[8px] lg:ml-0">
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
                  {user.photo ? <Image src={user.photo} alt="" fill sizes="36px" className="object-cover" /> : user.name.charAt(0).toUpperCase()}
                </span>
                <span className="hidden max-w-[120px] truncate text-[14px] font-medium text-ink sm:block">{user.name.split(" ")[0]}</span>
              </button>
              {meOpen && (
                <div className={`${MENU} w-[236px]`}>
                  <div className="px-[11px] pt-[8px] pb-[10px]">
                    <div className="truncate text-[15px] font-semibold text-ink">{user.name}</div>
                    <div className="truncate text-[12.5px] text-muted">{user.sub}</div>
                  </div>
                  <div className="border-t border-line px-[11px] pt-[10px] pb-[8px]">
                    <div className="text-[12px] text-muted">Preview another dashboard</div>
                    <div className="mt-[7px] grid grid-cols-3 rounded-[10px] bg-page p-[3px]">
                      {VIEWS.map((v) => (
                        <Link key={v.at} href={v.href} aria-current={path.startsWith(v.at) ? "page" : undefined} className={`rounded-[8px] py-[6px] text-center text-[12.5px] ${path.startsWith(v.at) ? "bg-white font-medium text-ink shadow-soft" : "text-ink/65 hover:text-ink"}`}>
                          {v.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                  <div className="border-t border-line pt-[5px]">
                    <Link href="/" className={ITEM}>
                      <Globe className="size-[17px] text-muted" strokeWidth={1.8} /> Go to Zamulk
                    </Link>
                    {signedIn && (
                      <button onClick={() => (account.signOut(), router.push("/"))} className={ITEM}>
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

      <main className="mx-auto max-w-[1440px] px-[14px] pt-[8px] pb-[100px] sm:px-[24px] lg:pt-[12px] lg:pb-[44px] xl:px-[44px]">{children}</main>

      <nav aria-label="Dashboard" className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
        {bar.map((l) => (
          <Link key={l.href} href={l.href} aria-current={isOn(l) ? "page" : undefined} className={`flex h-[60px] flex-1 flex-col items-center justify-center gap-[4px] text-[11.5px] font-medium ${isOn(l) ? "text-brand-600" : "text-ink/60"}`}>
            <l.icon className="size-[20px]" strokeWidth={isOn(l) ? 2.2 : 1.8} /> {l.label}
          </Link>
        ))}
        {more.length > 0 && <PhoneMore on={moreOn}>{(close) => <div onClick={close}>{moreMenu(true)}</div>}</PhoneMore>}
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
