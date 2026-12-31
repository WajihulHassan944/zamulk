import { ShieldCheck } from "lucide-react";

/** The client's rule about scams, in the same words everywhere people can contact each other. */
export function SafeNote({ className = "" }: { className?: string }) {
  return (
    <p className={`flex gap-[10px] rounded-[13px] bg-[#fff8ea] px-[13px] py-[11px] text-[13px] leading-[1.5] text-[#6b4708] ${className}`}>
      <ShieldCheck aria-hidden className="mt-[1px] size-[17px] shrink-0 text-[#b7791f]" strokeWidth={1.9} />
      <span>
        <b className="font-semibold">Keep the talk here.</b> Zamulk records these messages, so there is proof if something goes wrong. If you deal with a dealer only on WhatsApp, we are not responsible for a scam.
      </span>
    </p>
  );
}
