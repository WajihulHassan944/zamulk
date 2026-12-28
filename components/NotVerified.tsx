"use client";

import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { Sheet } from "./ui/Sheet";

const CHECKS: Record<What, string[]> = {
  property: ["Visit it before you pay anything, even a token.", "Match the owner’s name and CNIC with the papers.", "Confirm the file with the society’s own office."],
  agent: ["Meet at their office, not only on the phone.", "Ask to see their CNIC and dealer licence.", "Pay the owner directly and keep a receipt."],
  agency: ["Visit the office before you pay anything.", "Ask to see their dealer licence.", "Pay the owner directly and keep a receipt."],
};
type What = "property" | "agent" | "agency";

const key = (what: What, id: string) => `zamulk-seen-${what}-${id}`;
const never = () => () => {};
/** The dialog shows once per visit for each property; the band on the page always stays. */
const seen = (k: string) => {
  try {
    return sessionStorage.getItem(k) === "1";
  } catch {
    return false;
  }
};

/** Tells people plainly that they are looking at something Zamulk has not checked: a dialog first, then a band that stays. */
export function NotVerifiedNotice({ what, id, seeHref }: { what: What; id: string; seeHref?: string }) {
  const k = key(what, id);
  const already = useSyncExternalStore(never, () => seen(k), () => true);
  const [closed, setClosed] = useState(false);
  const close = () => {
    try {
      sessionStorage.setItem(k, "1");
    } catch {}
    setClosed(true);
  };
  const a = what === "property" ? "a non-verified property" : what === "agent" ? "a non-verified agent" : "a non-verified agency";
  const href = seeHref ?? `/agents?status=verified${what === "agency" ? "&view=agencies" : ""}`;
  const others = what === "property" ? "See verified ones" : what === "agent" ? "See verified agents" : "See verified agencies";

  return (
    <>
      <section aria-label={`Not verified ${what}`} className="mt-[14px] flex flex-wrap items-center gap-x-[14px] gap-y-[10px] rounded-[14px] border border-[#f1d9ae] bg-[#FFF6EA] px-[16px] py-[13px] text-[14px] text-[#5e3a04]">
        <ShieldAlert aria-hidden className="size-[22px] shrink-0 text-[#b46a00]" strokeWidth={1.9} />
        <p className="min-w-0 flex-1 basis-[240px] leading-[1.5]">
          <b className="font-semibold">You are viewing {a}.</b> Zamulk has not checked {what === "property" ? "its papers, photos or owner" : "their papers or office"} yet.
        </p>
        <Link href={href} className="font-semibold text-[#7a4700] underline underline-offset-[3px] hover:text-ink">
          {others}
        </Link>
      </section>

      {!already && !closed && (
        <Sheet
          title={`Non-verified ${what}`}
          onClose={close}
          footer={
            <>
              <Link href={href} onClick={close} className="grid h-[46px] flex-1 place-items-center rounded-[11px] border border-line text-[14px] font-semibold text-ink transition hover:border-brand-400">
                {others}
              </Link>
              <button type="button" onClick={close} className="btn-primary h-[46px] flex-1 rounded-[11px] text-[14.5px] font-semibold">
                Continue
              </button>
            </>
          }
        >
          <span className="grid size-[52px] place-items-center rounded-full bg-[#FFF6EA]">
            <ShieldAlert aria-hidden className="size-[27px] text-[#b46a00]" strokeWidth={1.8} />
          </span>
          <p className="font-display mt-[14px] text-[21px] leading-[1.25] font-bold text-ink">You are viewing {a}</p>
          <p className="mt-[8px] text-[14.5px] leading-[1.6] text-ink/75">Zamulk has not checked {what === "property" ? "its papers, photos or owner" : "their papers or office"} yet. Before you go ahead:</p>
          <ul className="mt-[12px] space-y-[9px] text-[14.5px] leading-[1.5] text-ink">
            {CHECKS[what].map((c) => (
              <li key={c} className="flex gap-[10px]">
                <span aria-hidden className="mt-[9px] size-[5px] shrink-0 rounded-full bg-[#b46a00]" /> {c}
              </li>
            ))}
          </ul>
        </Sheet>
      )}
    </>
  );
}
