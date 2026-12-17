import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ChevronRight } from "lucide-react";
import { IconAssessment, IconCrm, IconOverseas, IconVision } from "./ToolIcons";
import { TONE } from "./tones";
import { delay } from "../motion-utils";

/** Homepage section title: eyebrow, one title size, optional link. */
export function HomeHead({ eyebrow, title, sub, href, cta = "View all", id }: { eyebrow?: string; title: ReactNode; sub?: string; href?: string; cta?: string; id?: string }) {
  return (
    <div id={id} data-reveal className="flex scroll-mt-[100px] items-end justify-between gap-[12px]">
      <div className="min-w-0">
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h2 className="font-display mt-[6px] text-[22px] leading-[1.12] font-extrabold text-ink lg:mt-[8px] lg:text-[28px]">{title}</h2>
        {sub && <p className="mt-[6px] max-w-[620px] text-[13.5px] leading-relaxed text-muted lg:text-[14px]">{sub}</p>}
      </div>
      {href && (
        <Link href={href} className="flex shrink-0 items-center gap-[6px] text-[13px] font-semibold whitespace-nowrap text-brand-600 hover:underline lg:text-[14px]">
          {cta} <ArrowRight className="size-[17px]" strokeWidth={2.4} />
        </Link>
      )}
    </div>
  );
}

export const SEC = "mx-auto max-w-[1440px] px-[16px] sm:px-[24px] lg:px-[30px] xl:px-[44px]";

/** The four services people come to Zamulk for, straight under the search. */
export function ServiceTiles() {
  const items = [
    { icon: IconAssessment, title: "Free price assessment", sub: "Know what your property is worth in 2 minutes.", href: "/property-assessment", tone: TONE.sky },
    { icon: IconOverseas, title: "Overseas inspections", sub: "We visit and send a dated photo report.", href: "/overseas", tone: TONE.mint },
    { icon: IconVision, title: "Vision360 media", sub: "360° tours, drone shoots and floor plans.", href: "/vision360", tone: TONE.sand },
    { icon: IconCrm, title: "Broker Desk CRM", sub: "Run your agency from your phone.", href: "/broker-desk", tone: TONE.lilac },
  ];
  return (
    <section className={`${SEC} pt-[26px] lg:pt-[34px]`} aria-label="Zamulk services">
      <div className="grid grid-cols-2 gap-[10px] lg:grid-cols-4 lg:gap-[18px]">
        {items.map(({ icon: Icon, title, sub, href, tone }, i) => (
          <Link key={title} href={href} data-reveal="soft" style={delay(i * 60)} className="card hover-lift group flex flex-col gap-[10px] p-[14px] lg:flex-row lg:items-center lg:gap-[14px] lg:p-[18px]">
            <span className={`grid size-[48px] shrink-0 place-items-center rounded-[14px] lg:size-[56px] ${tone.bg}`}>
              <span className="block size-[28px] lg:size-[32px]">
                <Icon dark={tone.dark} light={tone.light} />
              </span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[14.5px] leading-tight font-semibold text-ink lg:text-[15.5px]">{title}</span>
              <span className="mt-[3px] block text-[12.5px] leading-snug text-muted lg:text-[13px]">{sub}</span>
            </span>
            <ChevronRight className="hidden size-[18px] shrink-0 text-ink/50 transition-transform group-hover:translate-x-[3px] lg:block" />
          </Link>
        ))}
      </div>
    </section>
  );
}
