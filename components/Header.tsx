import Image from "next/image";
import Link from "next/link";

const nav = ["Buy", "Rent", "Projects", "Agents", "Wanted", "Broker Desk", "Overseas"];

export function Header() {
  return (
    <header className="site-header sticky top-0 z-50 border-b border-line/70 bg-white/90 backdrop-blur-md">
      <div className="hdr-in mx-auto flex h-[88px] max-w-[1440px] items-center px-[44px]">
        <Link href="/" aria-label="Zamulk home" className="shrink-0">
          <Image
            src="/brand/zamulk-logo.png"
            alt="Zamulk"
            width={151}
            height={138}
            priority
            className="h-[70px] w-auto"
          />
        </Link>

        <nav className="ml-[72px] flex items-center gap-[38px]" aria-label="Main">
          {nav.map((item) => (
            <Link
              key={item}
              href={`#${item.toLowerCase().replace(" ", "-")}`}
              className="nav-link text-[15.5px] font-semibold text-ink transition-colors hover:text-brand-600"
            >
              {item}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center">
          <div className="flex items-center gap-3 text-[15.5px] font-semibold">
            <button className="text-brand-600">EN</button>
            <span className="h-5 w-px bg-line" />
            <button className="font-medium text-ink/80" lang="ur">
              اردو
            </button>
          </div>
          <span className="mx-6 h-8 w-px bg-line" />
          <Link href="#signin" className="nav-link text-[15.5px] font-semibold text-ink transition-colors hover:text-brand-600">
            Sign in
          </Link>
          <Link
            href="#add-property"
            className="btn-primary ml-8 inline-flex h-[46px] items-center rounded-[11px] px-[26px] text-[15.5px] font-semibold"
          >
            Add Property
          </Link>
        </div>
      </div>
    </header>
  );
}
