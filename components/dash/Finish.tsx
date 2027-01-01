import Link from "next/link";
import { asksIn, missing, type Page, type Values } from "@/lib/profile";

/** On the first page of a dashboard, until every question has an answer: how far it is, and what is left. */
export function Finish({ pages, v, papers, href, why }: { pages: Page[]; v: Values; /** false when none were sent */ papers?: boolean; href: string; why: string }) {
  const gone = [...missing(pages, v).map((a) => (a.short ?? a.label).replace(/^[A-Z](?![A-Z])/, (c) => c.toLowerCase())), ...(papers === false ? ["papers"] : [])];
  if (!gone.length) return null;
  const all = asksIn(pages, v).filter((a) => !a.spare).length + (papers === undefined ? 0 : 1);
  const part = Math.round(((all - gone.length) / all) * 100);
  return (
    <section aria-label="Finish your profile" className="mb-[16px] flex flex-wrap items-center gap-x-[20px] gap-y-[12px] rounded-[20px] bg-white p-[18px] ring-1 ring-line/80 lg:px-[22px]">
      <div className="min-w-[220px] flex-1">
        <h2 className="text-[16px] font-semibold text-ink">
          Your profile is {part}% complete
        </h2>
        <span aria-hidden className="mt-[8px] block h-[5px] max-w-[420px] overflow-hidden rounded-full bg-line">
          <span className="block h-full rounded-full bg-brand-600" style={{ width: `${part}%` }} />
        </span>
        <p className="mt-[8px] text-[13.5px] leading-snug text-muted">
          {why} Still to add: {gone.slice(0, 3).join(", ")}
          {gone.length > 3 && ` and ${gone.length - 3} more`}.
        </p>
      </div>
      <Link href={href} className="btn-primary grid h-[40px] place-items-center rounded-full px-[20px] text-[14px] font-semibold">
        Finish it
      </Link>
    </section>
  );
}
