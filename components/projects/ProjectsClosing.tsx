"use client";

/** Last row of the Projects page: three plain answers, and the way in for developers. */
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, ChevronDown, X } from "lucide-react";
import { ModelUpload } from "./ModelUpload";

const FAQ = [
  {
    q: "How are projects checked?",
    a: "We match every project with the public records of its authority (CDA, RDA or LDA) before we list it, and flag any change on the project page.",
  },
  {
    q: "When will I get the keys?",
    a: "The developer sets the date. Keys are usually handed over after the last instalment and the possession charges are cleared.",
  },
  {
    q: "What else will I pay?",
    a: "Transfer, documentation and possession charges differ by society and unit size. Ask for the developer’s published list before you book.",
  },
];

export function ProjectsClosing() {
  const [open, setOpen] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);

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
        <Building className="pointer-events-none absolute right-[10px] bottom-0 h-[140px] w-auto text-[#b7c7da] max-sm:opacity-40" />
        <h3 className="relative text-[19px] font-semibold text-ink">Are you a developer?</h3>
        <Link href="/advertise-with-us" className="relative mt-[10px] flex w-fit items-center gap-[6px] text-[14.5px] font-medium text-brand-600 hover:underline">
          List your project <ArrowRight className="size-[16px]" />
        </Link>
        <button type="button" onClick={() => dialog.current?.showModal()} className="relative mt-[8px] flex w-fit items-center gap-[6px] text-[14.5px] font-medium text-brand-600 hover:underline">
          Add a 3D walkthrough <ArrowRight className="size-[16px]" />
        </button>
      </div>

      <dialog ref={dialog} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()} aria-label="Add a 3D walkthrough" className="m-auto w-[min(440px,calc(100vw-32px))] rounded-[18px] bg-white p-[20px] shadow-float backdrop:bg-[#0e1726]/35">
        <div className="flex items-start justify-between gap-[12px]">
          <h3 className="text-[19px] font-semibold text-ink">Add a 3D walkthrough</h3>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Close" className="-mt-[4px] -mr-[6px] grid size-[34px] place-items-center rounded-full text-muted hover:bg-page hover:text-ink">
            <X className="size-[18px]" />
          </button>
        </div>
        <ModelUpload />
      </dialog>
    </div>
  );
}

/** Thin line drawing of a small block of homes. */
function Building({ className }: { className?: string }) {
  const floors = [0, 1, 2, 3];
  return (
    <svg viewBox="0 0 190 140" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M0 136h190" />
      <path d="M96 136V26l44-10 26 14v106M140 16v120" />
      <path d="M96 26v-8l44-10 26 14v8" />
      {floors.map((f) => (
        <g key={f}>
          <path d={`M103 ${44 + f * 23}l12-2.6v13l-12 2zM121 ${40 + f * 23.4}l12-2.6v13.4l-12 2z`} />
          <path d={`M146 ${37 + f * 24}l14 6.4v12l-14-5zM96 ${62 + f * 23}l44-7 26 10`} />
        </g>
      ))}
      <path d="M34 136V74l36-8 26 4M34 74l-10 4v58M70 66v70" />
      {[0, 1].map((f) => (
        <path key={f} d={`M41 ${86 + f * 24}l10-2v12l-10 2zM56 ${83 + f * 24}l9-2v12l-9 2zM76 ${80 + f * 24}l12 2v12l-12-2z`} />
      ))}
      <path d="M12 136v-14M12 122c-8-1-9-11-3-14 0-8 9-8 9-1 6 2 5 13-6 15ZM178 136v-12M178 124c-7-1-8-9-3-12 0-7 8-7 8-1 5 2 4 11-5 13Z" />
    </svg>
  );
}
