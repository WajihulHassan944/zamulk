import { Clock3 } from "lucide-react";
import { LABELS, changed, type Change } from "@/lib/changes";

/** Tells an agency or company where its last change is: with our team, or sent back with a reason. */
export function ChangeNote({ last, className = "" }: { last?: Change; className?: string }) {
  if (!last || last.status === "Approved") return null;
  const waiting = last.status === "Waiting";
  return (
    <p className={`flex items-start gap-[10px] rounded-[13px] px-[14px] py-[11px] text-[13.5px] leading-[1.5] ${waiting ? "bg-[#fff8ea] text-[#6b4708]" : "bg-[#fdf0ef] text-[#8f1f16]"} ${className}`}>
      <Clock3 aria-hidden className="mt-[2px] size-[16px] shrink-0" strokeWidth={1.9} />
      {waiting ? `Waiting for our team: ${changed(last).map((k) => LABELS[k]?.toLowerCase() ?? k).join(", ")}. Buyers still see the page as it was.` : `Your last change was not approved${last.why ? `: ${last.why.replace(/^./, (c) => c.toLowerCase())}` : ""}. You can correct it and send it again.`}
    </p>
  );
}
