"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, ChevronRight, Menu, Plus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { NAV_GROUPS } from "@/lib/nav";

const nav = [
  { label: "Buy", href: "/properties/buy", hint: "Verified homes & plots" },
  { label: "Rent", href: "/properties/rent", hint: "Houses, flats & shops" },
  {
    label: "Projects",
    href: "/projects",
    hint: "New launches & payment plans",
  },
  { label: "Agents", href: "/agents", hint: "Find a verified broker" },
  { label: "Wanted", href: "/wanted", hint: "Post what you’re looking for" },
  { label: "Broker Desk", href: "/broker-desk", hint: "Software for agencies" },
  {
    label: "Overseas",
    href: "/overseas",
    hint: "Inspections for Pakistanis abroad",
  },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(false);
  const moreTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hoverMore = (on: boolean) => {
    clearTimeout(moreTimer.current);
    moreTimer.current = setTimeout(() => setMore(on), on ? 60 : 180);
  };
  // close the Explore panel whenever the route changes
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMore(false);
  }
  const isActive = (href: string) =>
    pathname === href ||
    pathname.startsWith(href + "/") ||
    (href === "/properties/buy" && pathname.startsWith("/property/"));

  // Close the menu on navigation; lock page scroll while it is open.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className="site-header sticky top-0 z-50 border-b border-line/70 bg-white/90 backdrop-blur-md">
        <div className="hdr-in mx-auto flex h-[62px] max-w-[1440px] items-center px-[16px] sm:px-[24px] lg:h-[76px] xl:h-[88px] xl:px-[44px]">
          <Link href="/" aria-label="Zamulk home" className="shrink-0">
            <Image
              src="/brand/zamulk-logo.png"
              alt="Zamulk"
              width={151}
              height={138}
              priority
              className="h-[42px] w-auto lg:h-[56px] xl:h-[70px]"
            />
          </Link>

          <nav
            className="ml-[36px] hidden items-center gap-[22px] xl:flex min-[1400px]:ml-[64px] min-[1400px]:gap-[34px]"
            aria-label="Main"
          >
            {nav.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`nav-link text-[14.5px] font-semibold transition-colors hover:text-brand-600 ${active ? "is-active text-brand-600" : "text-ink"}`}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="relative" onMouseEnter={() => hoverMore(true)} onMouseLeave={() => hoverMore(false)}>
              <button
                onClick={() => setMore((m) => !m)}
                aria-expanded={more}
                aria-controls="explore-menu"
                className={`nav-link flex items-center gap-[4px] text-[14.5px] font-semibold transition-colors hover:text-brand-600 ${more ? "text-brand-600" : "text-ink"}`}
              >
                Explore <ChevronDown className={`size-[15px] transition-transform duration-300 ${more ? "rotate-180" : ""}`} />
              </button>
            </div>
          </nav>

          <div className="ml-auto flex items-center">
            <div className="hidden items-center gap-3 text-[14.5px] font-semibold xl:flex">
              <button className="text-brand-600">EN</button>
              <span className="h-5 w-px bg-line" />
              <button className="font-medium text-ink/80" lang="ur">
                اردو
              </button>
            </div>
            <span className="mx-6 hidden h-8 w-px bg-line xl:block" />
            <Link
              href="/sign-in"
              aria-current={pathname === "/sign-in" ? "page" : undefined}
              className={`nav-link hidden text-[14.5px] font-semibold transition-colors hover:text-brand-600 sm:inline ${pathname === "/sign-in" ? "is-active text-brand-600" : "text-ink"}`}
            >
              Sign in
            </Link>
            <Link
              href="/add-property"
              className="btn-primary ml-[14px] inline-flex h-[38px] items-center gap-[6px] rounded-[10px] px-[13px] text-[13.5px] font-semibold sm:ml-[20px] lg:h-[46px] lg:rounded-[11px] lg:px-[26px] lg:text-[14.5px] xl:ml-8"
            >
              <Plus className="size-[16px] lg:hidden" strokeWidth={2.5} />
              <span className="sm:hidden">Add</span>
              <span className="hidden sm:inline">Add Property</span>
            </Link>
            <button
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="ml-[10px] grid size-[40px] place-items-center rounded-[10px] text-ink transition hover:bg-page xl:hidden"
            >
              {open ? (
                <X className="size-[22px]" />
              ) : (
                <Menu className="size-[22px]" />
              )}
            </button>
          </div>
        </div>
        {more && (
          <div
            id="explore-menu"
            onMouseEnter={() => hoverMore(true)}
            onMouseLeave={() => hoverMore(false)}
            className="explore-panel absolute inset-x-0 top-full hidden border-b border-line bg-white/97 shadow-[0_24px_50px_-28px_rgb(15_42_82/0.45)] backdrop-blur-md xl:block"
          >
            <div className="mx-auto grid max-w-[1440px] grid-cols-6 gap-[28px] px-[44px] pt-[26px] pb-[30px]">
              {NAV_GROUPS.map((g, i) => (
                <div key={g.title} className="menu-item" style={{ animationDelay: `${i * 30}ms` }}>
                  <div className="text-[11.5px] font-bold tracking-[0.14em] text-muted uppercase">{g.title}</div>
                  <ul className="mt-[10px] space-y-[7px]">
                    {g.links.map(([l, h]) => (
                      <li key={h}>
                        <Link href={h} onClick={() => setMore(false)} className={`text-[13.5px] transition-colors hover:text-brand-600 ${isActive(h) ? "font-semibold text-brand-600" : "text-ink"}`}>
                          {l}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </header>

      {open && (
        <div
          id="mobile-menu"
          className="mobile-menu fixed inset-x-0 top-[62px] bottom-0 z-[49] overflow-y-auto border-t border-line bg-white px-[16px] pt-[10px] pb-[calc(24px+env(safe-area-inset-bottom))] sm:px-[24px] lg:top-[76px] xl:hidden"
        >
          <nav aria-label="Main" className="mx-auto max-w-[640px]">
            {nav.map((item, i) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className="menu-item flex items-center gap-[12px] border-b border-line/70 py-[14px]"
                  style={{ animationDelay: `${40 + i * 35}ms` }}
                >
                  <span className="min-w-0 flex-1">
                    <span
                      className={`block text-[17px] font-semibold ${active ? "text-brand-600" : "text-ink"}`}
                    >
                      {item.label}
                    </span>
                    <span className="block text-[13px] text-muted">
                      {item.hint}
                    </span>
                  </span>
                  <ChevronRight
                    className={`size-[18px] ${active ? "text-brand-600" : "text-ink/30"}`}
                  />
                </Link>
              );
            })}
            <div className="menu-item mt-[18px] space-y-[16px]" style={{ animationDelay: "280ms" }}>
              {NAV_GROUPS.map((g) => (
                <div key={g.title}>
                  <div className="text-[11.5px] font-bold tracking-[0.14em] text-muted uppercase">{g.title}</div>
                  <div className="mt-[8px] flex flex-wrap gap-[6px]">
                    {g.links.map(([l, h]) => (
                      <Link key={h} href={h} onClick={() => setOpen(false)} className={`rounded-full border px-[11px] py-[6px] text-[13px] font-semibold ${isActive(h) ? "border-brand-600 bg-brand-50 text-brand-700" : "border-line text-ink"}`}>
                        {l}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div
              className="menu-item mt-[18px] grid grid-cols-2 gap-[10px]"
              style={{ animationDelay: "300ms" }}
            >
              <Link
                href="/sign-in"
                className="grid h-[46px] place-items-center rounded-[12px] border border-line text-[15px] font-semibold text-ink"
              >
                Sign in
              </Link>
              <Link
                href="/add-property"
                className="btn-primary grid h-[46px] place-items-center rounded-[12px] text-[15px] font-semibold"
              >
                Add Property
              </Link>
            </div>
            <div
              className="menu-item mt-[16px] flex items-center justify-center gap-[14px] text-[14px] font-semibold"
              style={{ animationDelay: "330ms" }}
            >
              <button className="text-brand-600">English</button>
              <span className="h-4 w-px bg-line" />
              <button className="font-medium text-ink/70" lang="ur">
                اردو
              </button>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
