"use client";

import { useState } from "react";
import { CircleCheck } from "lucide-react";
import { WhatsAppIcon } from "../icons";
import { Dropdown } from "../ui/Dropdown";
import { FIELD, Field, Labelled } from "../ui/Field";
import { TownSelect } from "../ui/TownSelect";
import { COUNTRIES, toPhone, useAccount } from "@/lib/account";
import { addRequest, tellTeam } from "@/lib/requests";
import { townName } from "@/lib/towns";

const NEEDS = ["Check the property", "Find a tenant", "Collect rent", "Pay bills", "Repairs", "Sell it", "Buy one for me", "Transfer and papers"];
const ABROAD = COUNTRIES.filter((c) => c.value !== "92");
const box = `${FIELD} flex items-center gap-[8px] text-left`;

export function OverseasForm() {
  const { user } = useAccount();
  const [f, setF] = useState({ name: "", country: "971", phone: "", city: "", needs: [NEEDS[0]] });
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);
  const set = (p: Partial<typeof f>) => setF({ ...f, ...p });
  const name = f.name || user?.name || "";
  const phone = toPhone(f.country, f.phone);
  const bad = { name: name.trim().length < 2, phone: !phone, city: !f.city, needs: !f.needs.length };
  const country = ABROAD.find((c) => c.value === f.country)!;

  if (sent)
    return (
      <div className="py-[28px] text-center" role="status">
        <CircleCheck className="mx-auto size-[40px] text-verified" strokeWidth={1.6} />
        <p className="mt-[10px] text-[17px] font-semibold text-ink">Press send in WhatsApp and we take it from there</p>
        <p className="mx-auto mt-[5px] max-w-[420px] text-[14px] text-muted">We reply there and agree a time to call you.</p>
        <button type="button" onClick={() => setSent(false)} className="mt-[14px] text-[14px] font-medium text-brand-600 hover:underline">
          Send another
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
        addRequest({ kind: "overseas", name: name.trim(), phone: phone!, about: `${f.needs.join(", ")}. Property in ${townName(f.city)}, owner in ${country.hint}` });
        tellTeam(["Assalam o Alaikum, I live abroad and need help with my property.", `Name: ${name.trim()}`, `Phone: ${phone}`, `I live in: ${country.hint}`, `Property in: ${townName(f.city)}`, `I need: ${f.needs.join(", ")}`]);
        setSent(true);
      }}
      className="grid gap-[18px] sm:grid-cols-2"
    >
      <Labelled label="What do you need?" className="sm:col-span-2">
        <div className="flex flex-wrap gap-[8px]">
          {NEEDS.map((n) => {
            const on = f.needs.includes(n);
            return (
              <button key={n} type="button" aria-pressed={on} onClick={() => set({ needs: on ? f.needs.filter((x) => x !== n) : [...f.needs, n] })} className={`h-[40px] rounded-[10px] border px-[14px] text-[14px] transition ${on ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-line text-ink hover:border-brand-400"}`}>
                {n}
              </button>
            );
          })}
        </div>
        {tried && bad.needs && <p className="mt-[5px] text-[12.5px] text-[#b42318]">Choose at least one.</p>}
      </Labelled>
      <Labelled label="Where do you live?">
        <Dropdown label="Country" value={f.country} onChange={(country) => set({ country })} buttonClass={box} options={ABROAD.map((c) => ({ value: c.value, label: c.hint }))} />
      </Labelled>
      <Labelled label="Where is the property?">
        <TownSelect value={f.city} onChange={(city) => set({ city })} />
        {tried && bad.city && <p className="mt-[5px] text-[12.5px] text-[#b42318]">Choose the city.</p>}
      </Labelled>
      <Field label="Your name" autoComplete="name" value={name} onChange={(e) => set({ name: e.target.value })} error={tried && bad.name ? "Enter your name." : undefined} />
      <Field label={`WhatsApp number (+${f.country})`} type="tel" autoComplete="tel-national" value={f.phone} onChange={(e) => set({ phone: e.target.value })} error={tried && bad.phone ? "Enter your WhatsApp number." : undefined} />
      <div className="sm:col-span-2">
        <button type="submit" className="btn-primary flex h-[48px] w-full items-center justify-center gap-[9px] rounded-[11px] px-[26px] text-[15px] font-semibold sm:w-auto">
          <WhatsAppIcon className="size-[18px]" /> Send on WhatsApp
        </button>
        <p className="mt-[9px] text-[12.5px] text-muted">Opens WhatsApp with these details filled in. You send it yourself.</p>
      </div>
    </form>
  );
}
