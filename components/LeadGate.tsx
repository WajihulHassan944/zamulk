"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Lock, Phone, ShieldCheck, X } from "lucide-react";
import { WhatsAppIcon } from "./icons";
import { showPhone, useAccount } from "@/lib/account";
import { shortlist, useShortlist } from "@/lib/shortlist";
import { CONTACT } from "@/lib/site";

/**
 * Lead capture for every WhatsApp / Call button. The first time a visitor contacts an agent we ask for a
 * name and mobile number; after that, contact opens straight away. Every contact is logged as a lead
 * (shown to the agency in Broker Desk) and routed through the Zamulk WhatsApp line so it can be tracked.
 */
type Req = { id: string; agency: string; title: string; via: "whatsapp" | "call"; /** one question, instead of the general message */ ask?: string };
const listeners = new Set<(r: Req) => void>();
export const requestContact = (r: Req) => listeners.forEach((f) => f(r));

const waNumber = CONTACT.whatsapp.replace(/\D/g, "");

function act(r: Req, lead: { name: string; phone: string }) {
  shortlist.logLead(r.id, r.via, r.ask);
  if (r.via === "whatsapp") {
    const text = `Assalam o Alaikum, I'm ${lead.name} (${lead.phone}). ${r.ask ? `About "${r.title}" listed by ${r.agency} on Zamulk: ${r.ask}` : `I'm interested in "${r.title}" listed by ${r.agency} on Zamulk.`} Ref: ${r.id}`;
    window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  } else {
    window.location.href = `tel:${CONTACT.phones[0].replace(/\s/g, "")}`;
  }
}

export function ContactButtons({ id, agency, title, size = "md", className = "" }: { id: string; agency: string; title: string; size?: "sm" | "md"; className?: string }) {
  const h = size === "sm" ? "h-[34px] px-[12px] text-[13px]" : "h-[42px] text-[14px]";
  return (
    <div className={`grid grid-cols-[1.35fr_1fr] gap-[8px] ${className}`}>
      <button
        onClick={(e) => {
          e.preventDefault();
          requestContact({ id, agency, title, via: "whatsapp" });
        }}
        className={`relative z-[2] flex items-center justify-center gap-[6px] rounded-[10px] border border-[#bfe6cd] bg-[#e9f8ef] font-semibold text-ink transition hover:bg-[#dbf4e5] ${h}`}
      >
        <WhatsAppIcon className={size === "sm" ? "size-[16px] text-[#1faa53]" : "size-[19px] text-[#1faa53]"} /> WhatsApp
      </button>
      <button
        onClick={(e) => {
          e.preventDefault();
          requestContact({ id, agency, title, via: "call" });
        }}
        className={`relative z-[2] flex items-center justify-center gap-[6px] rounded-[10px] border border-[#d9e1ec] bg-white font-semibold text-ink transition hover:border-brand-400 ${h}`}
      >
        <Phone className={size === "sm" ? "size-[14px] fill-ink" : "size-[16px] fill-ink"} strokeWidth={1.5} /> Call
      </button>
    </div>
  );
}

/** Mounted once in the site layout. */
export function LeadGate() {
  const { lead: given } = useShortlist();
  const { user } = useAccount();
  // Someone signed in has told us already
  const lead = user ? { name: user.name, phone: showPhone(user.phone).replace(/\s/g, "") } : given;
  const [req, setReq] = useState<Req | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [alerts, setAlerts] = useState(true);
  const leadRef = useRef(lead);
  useEffect(() => {
    leadRef.current = lead;
  });

  useEffect(() => {
    const f = (r: Req) => {
      if (leadRef.current) {
        act(r, leadRef.current);
        setToast(`Enquiry sent to ${r.agency}. It’s saved in your Zamulk history.`);
      } else setReq(r);
    };
    listeners.add(f);
    return () => {
      listeners.delete(f);
    };
  }, []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    if (!req) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setReq(null);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [req]);

  const digits = phone.replace(/\D/g, "");
  const valid = name.trim().length > 1 && /^(92)?0?3\d{9}$/.test(digits);

  return (
    <>
      {req && (
        <div className="fixed inset-0 z-[90] grid place-items-end bg-[#0b1f44]/45 backdrop-blur-[2px] sm:place-items-center" onClick={() => setReq(null)}>
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="lead-title"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              if (!valid) return;
              const l = { name: name.trim(), phone: digits };
              shortlist.saveLead(l);
              act(req, l);
              setToast(`Thanks ${l.name.split(" ")[0]}! ${req.agency} will see your enquiry right away.`);
              setReq(null);
            }}
            className="pop-in w-full max-w-[420px] rounded-t-[22px] bg-white p-[20px] shadow-float sm:rounded-[20px] sm:p-[24px]"
          >
            <div className="flex items-start justify-between gap-[12px]">
              <span className={`grid size-[44px] place-items-center rounded-[14px] ${req.via === "whatsapp" ? "bg-[#e9f8ef] text-[#1faa53]" : "bg-brand-50 text-brand-600"}`}>
                {req.via === "whatsapp" ? <WhatsAppIcon className="size-[24px]" /> : <Phone className="size-[20px]" />}
              </span>
              <button type="button" onClick={() => setReq(null)} aria-label="Close" className="grid size-[32px] place-items-center rounded-full bg-page text-ink hover:bg-brand-50">
                <X className="size-[16px]" />
              </button>
            </div>
            <h2 id="lead-title" className="font-display mt-[12px] text-[19px] font-extrabold text-ink">
              {req.via === "whatsapp" ? "WhatsApp" : "Call"} {req.agency}
            </h2>
            <p className="mt-[4px] text-[13.5px] leading-relaxed text-muted">
              Share your name and mobile once. The agent gets your enquiry for <b className="text-ink">{req.title}</b> and can reply even if you miss the chat.
            </p>
            <label className="mt-[16px] block text-[12.5px] font-semibold text-ink">
              Your name
              <input value={name} onChange={(e) => setName(e.target.value)} autoFocus autoComplete="name" placeholder="e.g. Ali Raza" className="mt-[5px] h-[44px] w-full rounded-[11px] border border-[#d9e1ec] px-[12px] text-[14px] font-normal outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-400/20" />
            </label>
            <label className="mt-[12px] block text-[12.5px] font-semibold text-ink">
              Mobile number
              <span className="mt-[5px] flex h-[44px] items-center overflow-hidden rounded-[11px] border border-[#d9e1ec] focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-400/20">
                <span className="grid h-full place-items-center border-r border-line bg-page px-[10px] text-[13.5px] font-semibold">+92</span>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="300 1234567" className="h-full min-w-0 flex-1 px-[12px] text-[14px] font-normal outline-none" />
              </span>
            </label>
            <label className="mt-[12px] flex cursor-pointer items-center gap-[8px] text-[13px] text-ink">
              <input type="checkbox" checked={alerts} onChange={(e) => setAlerts(e.target.checked)} className="size-[16px] accent-brand-600" />
              Send me similar homes on WhatsApp
            </label>
            <button disabled={!valid} className={`mt-[16px] flex h-[46px] w-full items-center justify-center gap-[8px] rounded-[12px] text-[14.5px] font-semibold text-white transition disabled:opacity-50 ${req.via === "whatsapp" ? "bg-[#1faa53] hover:bg-[#178f45]" : "btn-primary"}`}>
              {req.via === "whatsapp" ? <WhatsAppIcon className="size-[18px]" /> : <Phone className="size-[16px]" />}
              Continue to {req.via === "whatsapp" ? "WhatsApp" : "call"}
            </button>
            <p className="mt-[10px] flex items-center justify-center gap-[6px] text-[12px] text-muted">
              <Lock className="size-[12px]" /> Shared only with this agent. <ShieldCheck className="size-[12px]" /> No spam.
            </p>
          </form>
        </div>
      )}
      <div aria-live="polite" className={`pointer-events-none fixed inset-x-0 bottom-[86px] z-[95] flex justify-center px-[14px] transition duration-300 ${toast ? "translate-y-0 opacity-100" : "translate-y-[10px] opacity-0"}`}>
        {toast && (
          <span className="flex items-center gap-[8px] rounded-full bg-ink px-[16px] py-[10px] text-[13.5px] font-medium text-white shadow-float">
            <CheckCircle2 className="size-[16px] text-[#7ee2a8]" /> {toast}
          </span>
        )}
      </div>
    </>
  );
}
