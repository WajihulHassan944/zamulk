import Image from "next/image";
import Link from "next/link";

const nav = ["Buy", "Rent", "Projects", "Agents", "Wanted", "Broker Desk", "Overseas"];

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-[100px] max-w-[1440px] items-center px-[44px]">
        <Link href="/" aria-label="Zamulk home" className="shrink-0">
          <Image
            src="/brand/zamulk-logo.png"
            alt="Zamulk"
            width={151}
            height={138}
            priority
            className="h-[80px] w-auto"
          />
        </Link>

        <nav className="ml-[88px] flex items-center gap-[44px]" aria-label="Main">
          {nav.map((item) => (
            <Link
              key={item}
              href={`#${item.toLowerCase().replace(" ", "-")}`}
              className="text-[17px] font-semibold text-ink transition-colors hover:text-brand-600"
            >
              {item}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center">
          <div className="flex items-center gap-3 text-[17px] font-semibold">
            <button className="text-brand-600">EN</button>
            <span className="h-5 w-px bg-line" />
            <button className="font-medium text-ink/80" lang="ur">
              اردو
            </button>
          </div>
          <span className="mx-6 h-8 w-px bg-line" />
          <Link href="#signin" className="text-[17px] font-semibold text-ink hover:text-brand-600">
            Sign in
          </Link>
          <Link
            href="#add-property"
            className="btn-primary ml-8 inline-flex h-[52px] items-center rounded-[12px] px-[30px] text-[17px] font-semibold"
          >
            Add Property
          </Link>
        </div>
      </div>
    </header>
  );
}
