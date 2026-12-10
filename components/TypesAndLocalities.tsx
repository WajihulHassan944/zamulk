import Image from "next/image";
import { ArrowRight, Building2, FileText, Home, Layers, Sprout, Store } from "lucide-react";
import { delay } from "./motion-utils";

const types = [
  { icon: Home, label: "Houses", count: "2,340 listings" },
  { icon: Layers, label: "Plots", count: "3,920 listings" },
  { icon: Building2, label: "Apartments", count: "1,180 listings" },
  { icon: Store, label: "Commercial", count: "840 listings" },
  { icon: Sprout, label: "Farmhouses", count: "260 listings" },
  { icon: FileText, label: "Plot Files", count: "1,420 listings" },
];

const localities = [
  { img: "/img/locality-lahore.jpg", name: "DHA Lahore", count: "12,480 listings" },
  { img: "/img/locality-bahria.jpg", name: "Bahria Town Rawalpindi", count: "8,920 listings" },
  { img: "/img/locality-islamabad.jpg", name: "Gulberg Islamabad", count: "6,340 listings" },
  { img: "/img/locality-karachi.jpg", name: "Clifton Karachi", count: "4,180 listings" },
];

export function PropertyTypes() {
  return (
    <section className="mx-auto max-w-[1440px] px-[16px] sm:px-[24px] lg:px-[30px] pt-[44px] lg:pt-[60px]">
      <div data-reveal>
      <div className="eyebrow">Browse by property type</div>
      <h2 className="font-display mt-[8px] text-[24px] leading-[1.12] font-extrabold text-ink lg:mt-[10px] lg:text-[32px] lg:leading-none">
        Find the right property for you
      </h2>
      </div>
      <div className="mt-[18px] grid grid-cols-3 gap-[10px] lg:mt-[24px] lg:grid-cols-6 lg:gap-[20px]">
        {types.map(({ icon: Icon, label, count }, i) => (
          <a
            key={label}
            href="/buy"
            data-reveal="soft"
            style={delay(i * 50)}
            className="card hover-lift group flex h-[108px] flex-col px-[4px] lg:h-[144px] lg:px-0 items-center justify-center text-center"
          >
            <Icon className="size-[30px] text-brand-600 lg:size-[44px] transition-transform duration-200 group-hover:-translate-y-[2px]" strokeWidth={1.6} />
            <div className="mt-[8px] text-[14px] font-bold lg:mt-[12px] lg:text-[17px] tracking-[-0.01em] text-ink">{label}</div>
            <div className="mt-[2px] text-[11.5px] text-muted lg:mt-[4px] lg:text-[14px]">{count}</div>
          </a>
        ))}
      </div>
    </section>
  );
}

export function Localities() {
  return (
    <section className="mx-auto max-w-[1440px] px-[16px] sm:px-[24px] lg:px-[30px] pt-[40px] pb-[44px] lg:pt-[54px] lg:pb-[56px]">
      <div data-reveal>
      <div className="eyebrow">Explore top localities</div>
      <h2 className="font-display mt-[8px] text-[24px] leading-[1.12] font-extrabold text-ink lg:mt-[10px] lg:text-[32px] lg:leading-none">
        Popular areas with real, active listings
      </h2>
      </div>
      <div className="mt-[18px] grid grid-cols-2 gap-[10px] lg:mt-[24px] lg:grid-cols-4 lg:gap-[20px]">
        {localities.map((l, i) => (
          <a
            key={l.name}
            href="/buy"
            data-reveal
            style={delay(i * 90)}
            className="hover-lift img-zoom settle-img group relative block h-[150px] lg:h-[228px] overflow-hidden rounded-[16px] shadow-card"
          >
            <Image src={l.img} alt={l.name} fill sizes="(min-width: 1024px) 345px, 50vw" className="object-cover" />
            <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(8,30,40,0.88)_0%,rgba(8,30,40,0.55)_30%,rgba(8,30,40,0)_58%)]" />
            <div className="absolute inset-0 bg-[#0b1f3a]/0 transition-colors duration-500 group-hover:bg-[#0b1f3a]/15" />
            <div className="absolute inset-x-[12px] bottom-[12px] text-white lg:inset-x-[22px] lg:bottom-[18px]">
              <div className="text-[14.5px] leading-tight font-bold tracking-[-0.01em] drop-shadow lg:text-[18px] lg:whitespace-nowrap">{l.name}</div>
              <div className="mt-[4px] flex items-center gap-[6px] text-[12px] text-white/95 lg:mt-[6px] lg:gap-2 lg:text-[14px]">
                <Building2 className="hidden size-[20px] lg:block" strokeWidth={1.8} />
                {l.count}
                <ArrowRight className="ml-auto size-[16px] lg:size-[22px]" strokeWidth={2.2} />
              </div>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
