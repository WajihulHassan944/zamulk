"use client";

/** Last row of the Agents page: three plain answers, and the way in for agents. */
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";

const FAQ = [
  {
    q: "How do you check an agent?",
    a: "We match their CNIC, visit the office they work from and confirm the agency is registered. Agents who pass get the green tick, and we check again every year.",
  },
  {
    q: "Do I pay to contact an agent?",
    a: "No. Messages, calls and visits are free. If you go ahead with a deal, the agent tells you their fee before you sign anything.",
  },
  {
    q: "What if an agent does not reply?",
    a: "Tell us on WhatsApp. We chase the agent, and if you still hear nothing we introduce you to another one who covers the same area.",
  },
];

export function AgentsClosing() {
  const [open, setOpen] = useState(0);
  return (
    <div className="grid grid-cols-1 gap-[24px] lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-[48px]">
      <div className="divide-y divide-line border-y border-line">
        {FAQ.map((f, i) => (
          <div key={f.q}>
            <button type="button" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-[12px] py-[15px] text-left text-[15px] font-medium text-ink hover:text-brand-600">
              {f.q}
              <ChevronDown className={`size-[17px] shrink-0 text-muted transition-transform duration-300 ${open === i ? "rotate-180" : ""}`} />
            </button>
            <div className={`collapse-row ${open === i ? "is-open" : ""}`}>
              <div className="min-h-0">
                <p className="max-w-[680px] pb-[16px] text-[14px] leading-relaxed text-muted">{f.a}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="relative flex min-h-[176px] flex-col justify-center overflow-hidden rounded-[18px] border border-line bg-white px-[24px] py-[22px]">
        <Office className="pointer-events-none absolute right-[14px] bottom-[14px] h-[112px] w-auto text-[#8fbdf3] max-sm:opacity-40" />
        <h3 className="relative text-[19px] font-semibold text-ink">Are you an agent?</h3>
        <Link href="/broker-desk" className="relative mt-[10px] flex w-fit items-center gap-[6px] text-[14.5px] font-medium text-brand-600 hover:underline">
          Join Broker Desk <ArrowRight className="size-[16px]" />
        </Link>
        <Link href="/contact-us" className="relative mt-[8px] flex w-fit items-center gap-[6px] text-[14.5px] font-medium text-brand-600 hover:underline">
          List your agency <ArrowRight className="size-[16px]" />
        </Link>
      </div>
    </div>
  );
}

/** Thin line drawing of a small agency office. */
function Office({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 230 112" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" strokeLinecap="round" className={className} aria-hidden>
      <path d="M0 106h230M28 111h168l6-5" />
      <path d="M32 14 190 2l16 9v7l-14-6L32 23zM39 23v83M190 13v93M198 15v91" />
      <path d="M48 31h66v63H48zM52 35h58v55H52z" />
      <path d="M81 35v12M74 55c0-5 3-8 7-8s7 3 7 8zM79 55c0 3 4 3 4 0" />
      <path d="M58 78h42M60 78v12M98 78v12M60 81h12v9M62 76v-9c0-3 11-3 11 0v9M86 78v-6h9v6" />
      <path d="M132 34h48v72h-48zM136 38h19v64h-19zM157 38h19v64h-19zM152 62v17M160 62v17" />
      <path d="M113 94h14l-2 12h-10zM120 94V74M120 88c-8-1-11-7-11-12 6 1 11 5 11 12ZM120 84c7-1 10-7 9-13-6 2-9 7-9 13ZM120 78c-5-3-6-9-3-14 4 4 5 9 3 14Z" />
      <path d="M4 106c-3-7 3-12 8-10 2-8 13-8 14 0 6-1 9 5 6 10M203 106c-2-6 3-10 7-8 2-7 11-7 12 0 5 0 7 4 5 8" />
    </svg>
  );
}
