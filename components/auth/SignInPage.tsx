"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Briefcase, User } from "lucide-react";
import { account, homeOf, safeNext, useAccount, type Role } from "@/lib/account";

const ROLES = [
  { id: "member", label: "Personal", sub: "Buy, sell or rent", icon: User },
  { id: "agent", label: "Agent", sub: "Run your agency", icon: Briefcase },
] as const;
const CODE = 6;

/** One short form for signing in and signing up: name, mobile, then a code. */
export function SignInPage() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const { user, ready } = useAccount();
  const [role, setRole] = useState<Role>("member");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [step, setStep] = useState<"details" | "code">("details");
  const [code, setCode] = useState("");
  const codeBox = useRef<HTMLInputElement>(null);

  const digits = phone.replace(/\D/g, "").replace(/^(92|0)/, "");
  const valid = name.trim().length > 1 && /^3\d{9}$/.test(digits);

  useEffect(() => {
    if (ready && user) router.replace(next ?? homeOf(user.role));
  }, [ready, user, next, router]);
  useEffect(() => {
    if (step === "code") codeBox.current?.focus();
  }, [step]);

  const typeCode = (v: string) => {
    const c = v.replace(/\D/g, "").slice(0, CODE);
    setCode(c);
    if (c.length === CODE) account.signIn({ name: name.trim(), phone: `0${digits}`, role });
  };
  const field = "mt-[6px] h-[48px] w-full rounded-[12px] border border-[#d6e0ec] px-[14px] text-[15px] text-ink outline-none transition placeholder:text-muted focus:border-brand-400 focus:ring-4 focus:ring-brand-400/15";

  return (
    <main className="mx-auto grid max-w-[1040px] items-stretch gap-[40px] px-[16px] py-[28px] sm:px-[24px] lg:grid-cols-[1fr_420px] lg:py-[56px]">
      <div className="mx-auto w-full max-w-[420px] lg:order-2 lg:max-w-none lg:py-[12px]">
        {step === "details" ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (valid) setStep("code");
            }}
          >
            <h1 className="font-display text-[28px] leading-tight font-bold text-ink">Sign in or join</h1>
            <p className="mt-[6px] text-[14.5px] text-muted">{next === "/add-property" ? "You need an account to list a property. It’s free." : "Save homes, list property and reply to enquiries."}</p>
            <div className="mt-[20px] grid grid-cols-2 gap-[10px]" role="group" aria-label="Account type">
              {ROLES.map(({ id, label, sub, icon: I }) => (
                <button key={id} type="button" onClick={() => setRole(id)} aria-pressed={role === id} className={`rounded-[14px] border p-[14px] text-left transition ${role === id ? "border-brand-600 bg-brand-50 ring-1 ring-brand-600" : "border-line hover:border-brand-400"}`}>
                  <I className={`size-[20px] ${role === id ? "text-brand-600" : "text-ink/60"}`} strokeWidth={1.9} />
                  <span className="mt-[8px] block text-[15px] font-semibold text-ink">{label}</span>
                  <span className="block text-[12.5px] text-muted">{sub}</span>
                </button>
              ))}
            </div>
            <label className="mt-[16px] block text-[13.5px] font-medium text-ink">
              Your name
              <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={field} />
            </label>
            <label className="mt-[14px] block text-[13.5px] font-medium text-ink">
              Mobile number
              <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="0300 1234567" className={field} />
            </label>
            <button disabled={!valid} className="btn-primary mt-[18px] h-[48px] w-full rounded-[12px] text-[15px] font-semibold disabled:opacity-50">
              Continue
            </button>
            <p className="mt-[14px] text-[12.5px] leading-relaxed text-muted">
              By continuing you agree to our <Link href="/terms-conditions" className="text-brand-600 hover:underline">Terms</Link> and <Link href="/privacy-policy" className="text-brand-600 hover:underline">Privacy Policy</Link>.
            </p>
          </form>
        ) : (
          <div>
            <h1 className="font-display text-[28px] leading-tight font-bold text-ink">Enter your code</h1>
            <p className="mt-[6px] text-[14.5px] text-muted">
              For 0{digits}.{" "}
              <button onClick={() => (setStep("details"), setCode(""))} className="font-semibold text-brand-600 hover:underline">
                Change number
              </button>
            </p>
            <label className="mt-[20px] block text-[13.5px] font-medium text-ink">
              6-digit code
              <input ref={codeBox} value={code} onChange={(e) => typeCode(e.target.value)} inputMode="numeric" autoComplete="one-time-code" className={`${field} text-center !text-[22px] tracking-[0.5em] tabular-nums`} />
            </label>
            <p className="mt-[14px] rounded-[12px] bg-[#FFF6EA] px-[14px] py-[10px] text-[13px] text-[#7a4b06]">Preview: no code is sent yet. Type any 6 digits.</p>
          </div>
        )}
      </div>
      <div className="relative hidden min-h-[520px] overflow-hidden rounded-[22px] lg:block">
        <Image src="/img/px/house-9.webp" alt="" fill sizes="560px" className="object-cover" priority />
      </div>
    </main>
  );
}
