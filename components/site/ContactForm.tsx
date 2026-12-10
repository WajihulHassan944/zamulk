"use client";

import { CheckCircle2, Send } from "lucide-react";
import { useState } from "react";

const TOPICS = ["Buying", "Selling", "Renting", "Agency / Broker Desk", "Advertising", "Vision360", "Something else"];

/** Enquiry form. Demo only: no backend yet, so it confirms locally. */
export function ContactForm({ topics = TOPICS, cta = "Send message" }: { topics?: string[]; cta?: string }) {
  const [topic, setTopic] = useState(topics[0]);
  const [sent, setSent] = useState(false);

  if (sent)
    return (
      <div className="pop-in grid place-items-center rounded-[18px] bg-[#f2fbf6] px-[20px] py-[46px] text-center">
        <CheckCircle2 className="size-[44px] text-verified" strokeWidth={1.6} />
        <div className="mt-[12px] text-[19px] font-bold text-ink">Thanks, we’ve got it.</div>
        <p className="mt-[6px] max-w-[340px] text-[14px] text-muted">Someone from our team will reply on WhatsApp or by phone, usually within the hour.</p>
        <button onClick={() => setSent(false)} className="mt-[16px] text-[13.5px] font-semibold text-brand-600 hover:underline">
          Send another message
        </button>
      </div>
    );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
      className="space-y-[14px]"
    >
      <fieldset>
        <legend className="text-[12.5px] font-semibold text-ink">What can we help with?</legend>
        <div className="mt-[8px] flex flex-wrap gap-[8px]">
          {topics.map((t) => (
            <button
              type="button"
              key={t}
              onClick={() => setTopic(t)}
              aria-pressed={topic === t}
              className={`h-[34px] rounded-full border px-[13px] text-[13px] font-semibold transition ${topic === t ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-white text-ink hover:border-brand-300"}`}
            >
              {t}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="grid grid-cols-1 gap-[12px] sm:grid-cols-2">
        <label className="block text-[12.5px] font-semibold text-ink">
          Full name
          <input required className="auth-input mt-[6px] w-full px-[14px]" placeholder="e.g. Ahmed Khan" autoComplete="name" />
        </label>
        <label className="block text-[12.5px] font-semibold text-ink">
          Phone or WhatsApp
          <input required type="tel" className="auth-input mt-[6px] w-full px-[14px]" placeholder="+92 300 1234567" autoComplete="tel" />
        </label>
      </div>
      <label className="block text-[12.5px] font-semibold text-ink">
        Email <span className="font-normal text-muted">(optional)</span>
        <input type="email" className="auth-input mt-[6px] w-full px-[14px]" placeholder="you@example.com" autoComplete="email" />
      </label>
      <label className="block text-[12.5px] font-semibold text-ink">
        Message
        <textarea required rows={4} className="auth-input mt-[6px] block h-auto w-full resize-none px-[14px] py-[12px]" placeholder="Tell us a little about what you need" />
      </label>
      <button className="btn-primary flex h-[48px] w-full items-center justify-center gap-[8px] rounded-[12px] text-[15px] font-semibold sm:w-auto sm:px-[26px]">
        <Send className="size-[16px]" /> {cta}
      </button>
    </form>
  );
}
