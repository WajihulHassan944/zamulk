import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";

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
