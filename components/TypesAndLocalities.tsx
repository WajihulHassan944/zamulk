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
    <section className="mx-auto max-w-[1440px] px-[30px] pt-[60px]">
      <div data-reveal>
      <div className="eyebrow">Browse by property type</div>
      <h2 className="font-display mt-[10px] text-[38.5px] leading-none font-extrabold text-ink">
        Find the right property for you
      </h2>
      </div>
      <div className="mt-[28px] grid grid-cols-6 gap-[20px]">
        {types.map(({ icon: Icon, label, count }, i) => (
          <a
            key={label}
            href="#"
            data-reveal="soft"
            style={delay(i * 50)}
            className="card hover-lift group flex h-[176px] flex-col items-center justify-center text-center"
          >
            <Icon className="size-[58px] text-brand-600 transition-transform duration-200 group-hover:-translate-y-[2px]" strokeWidth={1.6} />
            <div className="mt-[14px] text-[21px] font-bold tracking-[-0.01em] text-ink">{label}</div>
            <div className="mt-[6px] text-[16.5px] text-muted">{count}</div>
          </a>
        ))}
      </div>
    </section>
  );
}

export function Localities() {
  return (
    <section className="mx-auto max-w-[1440px] px-[30px] pt-[54px] pb-[56px]">
      <div data-reveal>
      <div className="eyebrow">Explore top localities</div>
      <h2 className="font-display mt-[10px] text-[38.5px] leading-none font-extrabold text-ink">
        Popular areas with real, active listings
      </h2>
      </div>
      <div className="mt-[28px] grid grid-cols-4 gap-[20px]">
        {localities.map((l, i) => (
          <a
            key={l.name}
            href="#"
            data-reveal
            style={delay(i * 90)}
            className="hover-lift img-zoom settle-img group relative block h-[248px] overflow-hidden rounded-[16px] shadow-card"
          >
            <Image src={l.img} alt={l.name} fill sizes="345px" className="object-cover" />
            <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(8,30,40,0.88)_0%,rgba(8,30,40,0.55)_30%,rgba(8,30,40,0)_58%)]" />
            <div className="absolute inset-0 bg-[#0b1f3a]/0 transition-colors duration-500 group-hover:bg-[#0b1f3a]/15" />
            <div className="absolute inset-x-[22px] bottom-[18px] text-white">
              <div className="text-[21px] font-bold tracking-[-0.01em] whitespace-nowrap drop-shadow">{l.name}</div>
              <div className="mt-[6px] flex items-center gap-2 text-[15px] text-white/95">
                <Building2 className="size-[20px]" strokeWidth={1.8} />
                {l.count}
                <ArrowRight className="ml-auto size-[22px]" strokeWidth={2.2} />
              </div>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
