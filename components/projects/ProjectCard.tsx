import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, ShieldAlert } from "lucide-react";
import { developerPath, pkr, planOf, projectPath, type Project } from "@/lib/projects";
import { delay } from "../motion-utils";

/** Approval line used wherever a project is listed. */
export function Approved({ p, className = "" }: { p: Project; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-[5px] text-[12.5px] ${p.approved ? "text-ink" : "w-fit rounded-[6px] bg-[#FFF6EA] px-[7px] py-[2px] font-medium text-[#8A5300]"} ${className}`}>
      {p.approved ? <BadgeCheck className="size-[16px] fill-verified text-white" strokeWidth={2.2} /> : <ShieldAlert className="size-[15px]" strokeWidth={2} />} {p.noc}
    </span>
  );
}

/** One project: what it costs a month, how far it is built and when the keys come. */
export function ProjectCard({ p, i = 0 }: { p: Project; i?: number }) {
  const plan = planOf(p);
  const ready = p.keys.year === 0;
  return (
    <article className="project-card group relative flex flex-col rounded-[16px] border border-line bg-white p-[10px] transition-colors duration-300 hover:border-brand-400 hover:bg-[#f7fbff]" style={delay(i * 60)}>
      <div className="img-zoom relative aspect-[16/10] overflow-hidden rounded-[10px] bg-page">
        <Image src={p.img} alt="" fill sizes="(min-width: 1280px) 330px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
      </div>
      <div className="flex flex-1 flex-col px-[6px] pt-[12px] pb-[6px]">
        <h3 className="truncate text-[15.5px] leading-snug font-semibold text-ink">
          <Link href={projectPath(p)} className="after:absolute after:inset-0 after:rounded-[16px]">
            {p.name}
          </Link>
        </h3>
        <div className="mt-[2px] truncate text-[13px] text-ink">
          By{" "}
          <Link href={developerPath(p.developer)} className="relative z-10 font-medium text-brand-700 hover:underline">
            {p.developer}
          </Link>
        </div>
        <div className="mt-[2px] truncate text-[13px] text-muted">{p.location}</div>

        <div className="mt-[12px] text-[19px] leading-none font-semibold text-brand-600 tabular-nums">
          {pkr(plan.monthly)}
          <span className="text-[13px] font-medium">/mo*</span>
        </div>
        <div className="mt-[6px] text-[13px] text-muted">from {pkr(p.from)}</div>
        <div className="mt-[3px] truncate text-[13px] text-ink">{p.units.join(", ")}</div>

        <div className="mt-[14px]">
          <div className="flex justify-between text-[12px] text-muted">
            <span>{ready ? "Completed" : `${p.progress}% built`}</span>
            <span className="text-ink">{ready ? "Ready now" : `Keys ${p.keys.label}*`}</span>
          </div>
          <span className="mt-[6px] block h-[4px] overflow-hidden rounded-full bg-[#e6eef8]">
            <span className={`bar-grow block h-full rounded-full ${ready ? "bg-verified" : "bg-brand-600"}`} style={{ width: `${p.progress}%` }} />
          </span>
        </div>

        <Approved p={p} className="mt-[13px]" />
        <span aria-hidden className="mt-[13px] flex h-[38px] items-center justify-center rounded-[10px] border border-brand-600 text-[13.5px] font-medium text-brand-600 transition-colors duration-300 group-hover:bg-brand-600 group-hover:text-white">
          View project
        </span>
      </div>
    </article>
  );
}
