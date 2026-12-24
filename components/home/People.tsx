import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Star } from "lucide-react";
import { HomeHead, SEC } from "./Discover";
import { ContactButtons } from "../LeadGate";
import { delay } from "../motion-utils";
import { agentPath, areaLabel, brokers } from "@/lib/agents";

/** Four preferred agents: who they are, where they work, how fast they reply. */
export function FeaturedAgents() {
  return (
    <section id="agents" className={`${SEC} sec-gap`}>
      <HomeHead title="Preferred agents" href="/agents" cta="All agents" />
      <div className="mt-[16px] swipe-row -mx-[16px] flex gap-[12px] overflow-x-auto px-[16px] [scroll-padding-inline:16px] pb-[4px] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:mt-[20px] lg:grid-cols-4 lg:gap-[18px]">
        {brokers.slice(0, 4).map((b, i) => (
          <article key={b.id} data-reveal="soft" style={delay(i * 50)} className="group relative flex flex-col max-sm:my-px max-sm:w-[80%] max-sm:shrink-0 rounded-[16px] bg-white p-[16px] ring-1 ring-line transition hover:ring-brand-400">
            <div className="flex items-center gap-[12px]">
              <span className="relative size-[60px] shrink-0 overflow-hidden rounded-full">
                <Image src={b.photo} alt="" fill sizes="60px" className="object-cover" />
              </span>
              <div className="min-w-0">
                <h3 className="flex items-center gap-[5px] text-[16px] font-semibold text-ink">
                  <Link href={agentPath(b)} className="truncate after:absolute after:inset-0 after:rounded-[16px] group-hover:text-brand-600">{b.name}</Link>
                  <BadgeCheck className="size-[16px] shrink-0 fill-brand-600 text-white" aria-label="Verified agent" />
                </h3>
                <p className="truncate text-[13px] text-muted">{b.agency}</p>
              </div>
            </div>
            <p className="mt-[14px] truncate text-[13.5px] text-ink">{b.areas.map(areaLabel).join(", ")}</p>
            <p className="mt-[4px] flex items-center gap-[5px] text-[13px] text-muted">
              <Star className="size-[14px] fill-[#f5a623] text-[#f5a623]" /> {b.rating} · replies in {b.replyMins} min
            </p>
            <ContactButtons id={b.id} agency={b.agency} title={`Agent ${b.name}`} size="sm" className="mt-[14px]" />
          </article>
        ))}
      </div>
    </section>
  );
}
