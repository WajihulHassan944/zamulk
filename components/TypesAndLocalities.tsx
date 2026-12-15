import Link from "next/link";
import { Building2, FileText, Home, Layers, Sprout, Store } from "lucide-react";
import { delay } from "./motion-utils";

const types = [
  { icon: Home, label: "Houses", count: "2,340 listings", href: "/properties/buy/residential/house" },
  { icon: Layers, label: "Plots", count: "3,920 listings", href: "/properties/buy/residential/plot" },
  { icon: Building2, label: "Flats", count: "1,180 listings", href: "/properties/buy/residential/flat" },
  { icon: Store, label: "Commercial", count: "840 listings", href: "/properties/buy/commercial" },
  { icon: Sprout, label: "Farmhouses", count: "260 listings", href: "/properties/buy/agricultural/farmhouse" },
  { icon: FileText, label: "Plot Files", count: "1,420 listings", href: "/properties/buy/residential/plot" },
];

export function PropertyTypes() {
  return (
    <section className="mx-auto max-w-[1440px] px-[16px] sm:px-[24px] lg:px-[30px] pt-[40px] lg:pt-[54px]">
      <div data-reveal>
      <div className="eyebrow">Browse by property type</div>
      <h2 className="font-display mt-[6px] text-[22px] leading-[1.12] font-extrabold text-ink lg:mt-[8px] lg:text-[28px]">
        Find the right property for you
      </h2>
      </div>
      <div className="mt-[18px] grid grid-cols-3 gap-[10px] lg:mt-[24px] lg:grid-cols-6 lg:gap-[20px]">
        {types.map(({ icon: Icon, label, count, href }, i) => (
          <Link
            key={label}
            href={href}
            data-reveal="soft"
            style={delay(i * 50)}
            className="card hover-lift group flex h-[108px] flex-col px-[4px] lg:h-[144px] lg:px-0 items-center justify-center text-center"
          >
            <Icon className="size-[30px] text-brand-600 lg:size-[44px] transition-transform duration-200 group-hover:-translate-y-[2px]" strokeWidth={1.6} />
            <div className="mt-[8px] text-[14px] font-bold lg:mt-[12px] lg:text-[17px] tracking-[-0.01em] text-ink">{label}</div>
            <div className="mt-[2px] text-[11.5px] text-muted lg:mt-[4px] lg:text-[14px]">{count}</div>
          </Link>
        ))}
      </div>
    </section>
  );
}
