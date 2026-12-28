"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, ChevronRight, Menu, Plus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { homeOf, useAccount } from "@/lib/account";

const nav = [
  { label: "Buy", href: "/properties/buy" },
  { label: "Rent", href: "/properties/rent" },
  { label: "Projects", href: "/projects" },
  { label: "Agents", href: "/agents" },
  { label: "Wanted", href: "/wanted" },
  { label: "Auction", href: "/auction-room" },
];
/** Everything else worth finding, in three short lists. The site map has the rest. */
const MORE: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Explore",
    links: [
      { label: "Search on the map", href: "/search-on-maps" },
      { label: "Societies", href: "/societies" },
      { label: "360° tours", href: "/vision360" },
      { label: "Plan your investment", href: "/projects/plan-your-investment" },
      { label: "Overseas help", href: "/overseas" },
      { label: "Business directory", href: "/business-directory" },
    ],
  },
  {
    title: "Tools",
    links: [
      { label: "Price check", href: "/property-assessment" },
      { label: "Area converter", href: "/calculate-area" },
      { label: "Measure a plot", href: "/calculate-area-on-maps" },
      { label: "Home finance", href: "/home-finance" },
      { label: "Construction cost", href: "/construction-cost" },
      { label: "Rental yield", href: "/rental-yield" },
    ],
  },
  {
    title: "Help and news",
    links: [
      { label: "Talk to agents", href: "/communication" },
      { label: "Forum", href: "/forum" },
      { label: "News", href: "/news" },
      { label: "Broker Desk", href: "/broker-desk" },
      { label: "Contact us", href: "/contact-us" },
      { label: "All pages", href: "/site-map" },
    ],
  },
];

export function Header() {
  const pathname = usePathname();
  const { user } = useAccount();
  const me = user ? { href: homeOf(user.role), label: "Dashboard" } : { href: "/sign-in", label: "Sign in" };
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(false);
  const moreTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hoverMore = (on: boolean) => {
    clearTimeout(moreTimer.current);
    moreTimer.current = setTimeout(() => setMore(on), on ? 60 : 180);
  };
  // close the More menu whenever the route changes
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
                More <ChevronDown className={`size-[15px] transition-transform duration-300 ${more ? "rotate-180" : ""}`} />
              </button>
              {more && (
                <div id="explore-menu" className="pop-in absolute top-full left-1/2 ml-[-300px] pt-[14px]">
                  <div className="grid w-[600px] grid-cols-3 gap-[6px] rounded-[16px] border border-line bg-white p-[14px] shadow-float">
                    {MORE.map((g) => (
                      <div key={g.title}>
                        <p className="px-[10px] pt-[4px] pb-[6px] text-[12.5px] text-muted">{g.title}</p>
                        <ul>
                          {g.links.map((l) => (
                            <li key={l.href}>
                              <Link href={l.href} onClick={() => setMore(false)} className={`block rounded-[9px] px-[10px] py-[8px] text-[14px] whitespace-nowrap transition hover:bg-page ${isActive(l.href) ? "font-medium text-brand-600" : "text-ink"}`}>
                                {l.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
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
              href={me.href}
              className={`nav-link hidden text-[14.5px] font-semibold transition-colors hover:text-brand-600 sm:inline text-ink`}
            >
              {me.label}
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
      </header>

      {open && (
        <div
          id="mobile-menu"
          className="mobile-menu fixed inset-x-0 top-[62px] bottom-0 z-[49] overflow-y-auto border-t border-line bg-white px-[16px] pt-[10px] pb-[calc(24px+env(safe-area-inset-bottom))] sm:px-[24px] lg:top-[76px] xl:hidden"
        >
          <nav aria-label="Main" className="mx-auto max-w-[640px]">
            {nav.map((item, i) => (
              <Link key={item.href} href={item.href} aria-current={isActive(item.href) ? "page" : undefined} className={`menu-item flex items-center justify-between border-b border-line/70 py-[14px] text-[17px] font-semibold ${isActive(item.href) ? "text-brand-600" : "text-ink"}`} style={{ animationDelay: `${40 + i * 30}ms` }}>
                {item.label} <ChevronRight className="size-[18px] text-ink/30" />
              </Link>
            ))}
            {MORE.map((g, i) => (
              <div key={g.title} className="menu-item pt-[18px]" style={{ animationDelay: `${200 + i * 30}ms` }}>
                <p className="text-[13px] text-muted">{g.title}</p>
                <div className="mt-[2px] grid grid-cols-2 gap-x-[16px]">
                  {g.links.map((l) => (
                    <Link key={l.href} href={l.href} className={`py-[9px] text-[15px] ${isActive(l.href) ? "text-brand-600" : "text-ink"}`}>
                      {l.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
            <div
              className="menu-item mt-[18px] grid grid-cols-2 gap-[10px]"
              style={{ animationDelay: "300ms" }}
            >
              <Link
                href={me.href}
                className="grid h-[46px] place-items-center rounded-[12px] border border-line text-[15px] font-semibold text-ink"
              >
                {me.label}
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
