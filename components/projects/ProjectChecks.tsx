import { Building2, HardHat, ReceiptText, ShieldCheck } from "lucide-react";
import type { Project } from "@/lib/projects";

/** The four checks behind every project. On a project's own page, each one shows what was found. */
export function ProjectChecks({ p }: { p?: Project }) {
  const rows = [
    [ShieldCheck, "Approval", p ? p.noc : "The NOC, matched with CDA, RDA or LDA records."],
    [Building2, "Developer", p ? p.developer : "A registered company with a real office."],
    [HardHat, "Progress", p ? (p.progress >= 100 ? "Completed" : `${p.progress}% built`) : "How much is built, from dated site photos."],
    [ReceiptText, "Payment plan", p ? `${p.downPct}% down, then ${p.years} ${p.years === 1 ? "year" : "years"}` : "The developer’s own published prices."],
  ] as const;
  return (
    <ul className="grid gap-[18px] rounded-[18px] bg-[#EFFAF4] p-[18px] sm:grid-cols-2 lg:grid-cols-4 lg:p-[26px]">
      {rows.map(([I, t, sub]) => (
        <li key={t} className="flex gap-[12px]">
          <I className={`mt-[1px] size-[22px] shrink-0 ${p && !p.approved && t === "Approval" ? "text-[#b46a00]" : "text-verified-dark"}`} strokeWidth={1.8} />
          <span>
            <span className="block text-[15px] font-semibold text-ink">{t}</span>
            <span className="mt-[2px] block text-[13.5px] leading-relaxed text-ink/75">{sub}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
