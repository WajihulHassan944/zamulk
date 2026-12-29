"use client";

import { useState } from "react";
import { CircleCheck } from "lucide-react";
import { WhatsAppIcon } from "../icons";
import { Choice, Field, Labelled } from "../ui/Field";
import { TownSelect } from "../ui/TownSelect";
import { showPhone, toPhone, useAccount } from "@/lib/account";
import { addRequest, tellTeam } from "@/lib/requests";
import { townName } from "@/lib/towns";

const PLACES = ["House", "Flat", "Farmhouse", "Society", "Shop or office", "Hall or hotel"] as const;
const SIZES = ["Under 10 marla", "10 marla to 1 kanal", "Over 1 kanal", "A whole society"] as const;

/** "Want a 360 tour of your place?" The details open in WhatsApp, ready to send. */
export function TourForm() {
  const { user } = useAccount();
  const [f, setF] = useState({ name: "", phone: "", place: PLACES[0] as (typeof PLACES)[number], city: "", size: SIZES[1] as (typeof SIZES)[number], day: "", note: "" });
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);
  const set = (p: Partial<typeof f>) => setF({ ...f, ...p });
  const name = f.name || user?.name || "";
  const typed = f.phone || (user ? showPhone(user.phone) : "");
  const phone = user && !f.phone ? user.phone : toPhone("92", typed) ?? (/^\s*\+\d[\d\s-]{8,}$/.test(typed) ? typed.replace(/[\s-]/g, "") : null);
  const bad = { name: name.trim().length < 2, phone: !phone, city: !f.city };

  if (sent)
    return (
      <div className="py-[28px] text-center" role="status">
        <CircleCheck className="mx-auto size-[40px] text-verified" strokeWidth={1.6} />
        <p className="mt-[10px] text-[17px] font-semibold text-ink">Press send in WhatsApp and we take it from there</p>
        <p className="mx-auto mt-[5px] max-w-[420px] text-[14px] text-muted">We reply with a price and a day for the shoot. If WhatsApp did not open, call us on 051 8731288.</p>
        <button type="button" onClick={() => setSent(false)} className="mt-[14px] text-[14px] font-medium text-brand-600 hover:underline">
          Ask for another tour
        </button>
      </div>
    );
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        if (Object.values(bad).some(Boolean)) return;
        const about = `${f.place}, ${f.size}, ${townName(f.city)}${f.day ? `, on ${f.day}` : ""}`;
        addRequest({ kind: "tour", name: name.trim(), phone: phone!, about });
        tellTeam(["Assalam o Alaikum, I would like a 360 tour made.", `Name: ${name.trim()}`, `Phone: ${typed}`, `Place: ${f.place}, ${f.size}`, `City: ${townName(f.city)}`, f.day && `Best day: ${f.day}`, f.note.trim() && `Note: ${f.note.trim()}`]);
        setSent(true);
      }}
      className="grid gap-[18px] sm:grid-cols-2"
    >
      <Labelled label="What should we film?" className="sm:col-span-2">
        <Choice options={PLACES} value={f.place} onChange={(place) => set({ place })} />
      </Labelled>
      <Labelled label="How big is it?" className="sm:col-span-2">
        <Choice options={SIZES} value={f.size} onChange={(size) => set({ size })} />
      </Labelled>
      <Labelled label="City">
        <TownSelect value={f.city} onChange={(city) => set({ city })} />
        {tried && bad.city && <p className="mt-[5px] text-[12.5px] text-[#b42318]">Choose the city.</p>}
      </Labelled>
      <Field label="Best day (optional)" type="date" value={f.day} onChange={(e) => set({ day: e.target.value })} />
      <Field label="Your name" autoComplete="name" value={name} onChange={(e) => set({ name: e.target.value })} error={tried && bad.name ? "Enter your name." : undefined} />
      <Field label="Mobile number" type="tel" autoComplete="tel" placeholder="0300 1234567" value={typed} onChange={(e) => set({ phone: e.target.value })} error={tried && bad.phone ? "Enter a mobile number." : undefined} />
      <Field className="sm:col-span-2" label="Anything else? (optional)" placeholder="For example: the house is furnished, keys are with the guard" value={f.note} onChange={(e) => set({ note: e.target.value })} />
      <div className="sm:col-span-2">
        <button type="submit" className="btn-primary flex h-[48px] w-full items-center justify-center gap-[9px] rounded-[11px] px-[26px] text-[15px] font-semibold sm:w-auto">
          <WhatsAppIcon className="size-[18px]" /> Ask for a tour
        </button>
        <p className="mt-[9px] text-[12.5px] text-muted">Opens WhatsApp with these details filled in. You send it yourself.</p>
      </div>
    </form>
  );
}
