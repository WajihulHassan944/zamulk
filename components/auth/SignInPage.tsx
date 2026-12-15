"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Bookmark, Building2, Check, CheckCircle2, Home, Loader2, Mail, MapPin, PencilLine, ShieldCheck, User, Users } from "lucide-react";
import { useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import { WhatsAppIcon } from "../icons";

const ROLES = [
  { id: "buyer", label: "Buying / renting", short: "Buy / rent", icon: Home, next: { href: "/properties/buy", text: "Explore fresh homes" } },
  { id: "owner", label: "Owner", short: "Owner", icon: User, next: { href: "/add-property", text: "List your property" } },
  { id: "agent", label: "Agent / agency", short: "Agent", icon: Users, next: { href: "/broker-desk", text: "Open Broker Desk" } },
] as const;
type Role = (typeof ROLES)[number]["id"];
const RESEND = 45;

export function SignInPage() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [role, setRole] = useState<Role>("buyer");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [step, setStep] = useState<"phone" | "sending" | "otp" | "verifying" | "done">("phone");
  const [channel, setChannel] = useState<"WhatsApp" | "SMS">("WhatsApp");

  const digits = phone.replace(/\D/g, "");
  const valid = /^3\d{9}$/.test(digits) && (mode === "in" || name.trim().length > 1);
  const pretty = digits.length > 3 ? `${digits.slice(0, 3)} ${digits.slice(3, 10)}` : digits;

  useEffect(() => {
    if (step !== "sending") return;
    const t = window.setTimeout(() => setStep("otp"), 900);
    return () => clearTimeout(t);
  }, [step]);

  const send = (c: "WhatsApp" | "SMS") => {
    if (!valid) return;
    setChannel(c);
    setStep("sending");
  };
  const r = ROLES.find((x) => x.id === role)!;

  return (
    <main className="auth-shell grid grid-cols-1 lg:min-h-[calc(100vh-76px)] lg:grid-cols-[1fr_520px] xl:min-h-[calc(100vh-88px)] xl:grid-cols-[1fr_640px]">
      {/* Immersive panel */}
      <section className="relative overflow-hidden text-white">
        <Image src="/img/hero-villa.jpg" alt="" fill priority sizes="55vw" className="auth-photo object-cover object-[30%_60%]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#0b1f3a_0%,rgba(11,47,104,0.86)_34%,rgba(11,31,58,0.15)_70%,rgba(11,31,58,0.35)_100%)]" />
        <div className="relative px-[18px] pt-[28px] pb-[34px] sm:px-[32px] lg:px-[48px] lg:pt-[56px] lg:pb-0 xl:px-[64px] xl:pt-[64px]">
          <div className="hero-rise flex items-center gap-[10px] text-[12px] font-bold tracking-[0.18em] text-[#9ccdff]">
            <span className="h-[2px] w-[26px] rounded bg-[#9ccdff]" /> WELCOME TO ZAMULK
          </div>
          <h1 className="font-display mt-[12px] text-[28px] leading-[1.1] font-extrabold sm:text-[36px] lg:mt-[14px] xl:text-[44px] xl:leading-[1.08]">
            <span className="mask-line">
              <span>Every listing re-confirmed.</span>
            </span>
            <span className="mask-line">
              <span style={{ animationDelay: "0.12s" }}>Every agent verified.</span>
            </span>
          </h1>
          <p className="hero-rise mt-[12px] max-w-[520px] text-[14px] leading-relaxed lg:mt-[14px] lg:text-[16px] text-white/85" style={{ animationDelay: "0.3s" }}>
            Find trusted homes, deal with verified brokers and get faster replies, all on Zamulk.
          </p>
        </div>

        <div className="absolute right-[48px] bottom-[56px] hidden w-[360px] lg:block">
          <div className="glass-float" style={{ animationDelay: "0.5s" }}>
            <div className="auth-glass flex items-center gap-[12px]">
              <span className="grid size-[40px] place-items-center rounded-[11px] bg-brand-600 text-white">
                <Bookmark className="size-[19px]" />
              </span>
              <span>
                <span className="block text-[15px] font-bold text-ink">Saved search</span>
                <span className="block text-[13.5px] font-semibold text-brand-600">12 new homes since yesterday</span>
              </span>
            </div>
          </div>
          <div className="glass-float -mt-[6px] ml-[-56px]" style={{ animationDelay: "0.7s" }}>
            <div className="auth-glass flex items-center gap-[12px]">
              <span className="grid size-[40px] place-items-center rounded-full bg-[#25d366] text-white">
                <WhatsAppIcon className="size-[21px]" />
              </span>
              <span>
                <span className="block text-[15px] font-bold text-ink">Ali Raza replied</span>
                <span className="block text-[13px] text-muted">“Yes, it’s available. Visit at 5?” · 2 min ago</span>
              </span>
            </div>
          </div>
          <div className="glass-float -mt-[6px] ml-[-24px]" style={{ animationDelay: "0.9s" }}>
            <div className="auth-glass flex items-center gap-[12px]">
              <span className="relative h-[64px] w-[88px] shrink-0 overflow-hidden rounded-[10px]">
                <Image src="/img/listing-3.jpg" alt="" fill sizes="88px" className="object-cover" />
              </span>
              <span>
                <span className="block text-[15px] font-bold text-ink">5 Marla House</span>
                <span className="flex items-center gap-[4px] text-[12.5px] text-muted">
                  <MapPin className="size-[13px]" /> Ali Block, Bahria Town Ph 8
                </span>
                <span className="fresh-badge fresh-badge--new mt-[5px] inline-flex">Verified · Confirmed 3h ago</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Auth card */}
      <section className="flex items-start justify-center bg-[linear-gradient(180deg,#eef5fe,#f6f9fd)] px-[12px] pt-[0] pb-[30px] sm:px-[24px] lg:items-center lg:px-[40px] lg:py-[40px]">
        <div className="hero-rise card relative -mt-[18px] w-full max-w-[540px] overflow-hidden px-[16px] pt-[16px] pb-[22px] sm:px-[30px] sm:pt-[18px] sm:pb-[26px] lg:mt-0" style={{ animationDelay: "0.15s" }}>
          {step === "done" ? (
            <Welcome role={r} name={name} />
          ) : step === "otp" || step === "verifying" ? (
            <Otp phone={pretty} channel={channel} verifying={step === "verifying"} onBack={() => setStep("phone")} onDone={() => setStep("verifying")} onVerified={() => setStep("done")} />
          ) : (
            <div key="phone" className="auth-step">
              <div role="tablist" className="relative flex border-b border-line">
                {(
                  [
                    ["in", "Sign in"],
                    ["up", "Create account"],
                  ] as const
                ).map(([id, label]) => (
                  <button key={id} role="tab" aria-selected={mode === id} onClick={() => setMode(id)} className={`relative h-[50px] px-[20px] text-[17px] font-bold transition-colors ${mode === id ? "text-brand-600" : "text-ink/60 hover:text-ink"}`}>
                    {label}
                  </button>
                ))}
                <span className="absolute bottom-[-1px] h-[3px] rounded-full bg-brand-600 transition-all duration-400" style={mode === "in" ? { left: 0, width: 104 } : { left: 104, width: 172 }} />
              </div>

              <div className="mt-[18px] grid grid-cols-3 gap-[8px]">
                {ROLES.map((x) => (
                  <button key={x.id} onClick={() => setRole(x.id)} aria-pressed={role === x.id} className={`flex h-[44px] items-center justify-center gap-[7px] rounded-[11px] border px-[8px] text-[13px] font-semibold transition ${role === x.id ? "border-brand-200 bg-brand-50 text-brand-700" : "border-line text-ink hover:border-brand-200"}`}>
                    <x.icon className="size-[16px] shrink-0" />
                    <span className="truncate sm:hidden">{x.short}</span>
                    <span className="hidden truncate sm:inline">{x.label}</span>
                  </button>
                ))}
              </div>

              <div className={`collapse-row ${mode === "up" ? "is-open" : ""}`}>
                <div className="min-h-0">
                  <label className="mt-[16px] block text-[14px] font-semibold text-ink" htmlFor="auth-name">
                    {role === "agent" ? "Your name or agency name" : "Full name"}
                  </label>
                  <input id="auth-name" value={name} onChange={(e) => setName(e.target.value)} placeholder={role === "agent" ? "e.g. Enclave Properties" : "e.g. Ahmed Khan"} className="auth-input mt-[6px] w-full px-[14px]" autoComplete="name" />
                </div>
              </div>

              <label className="mt-[16px] block text-[14px] font-semibold text-ink" htmlFor="auth-phone">
                Phone number
              </label>
              <div className="auth-input mt-[6px] flex items-center">
                <span className="flex h-full items-center gap-[8px] border-r border-line pr-[12px] pl-[14px] text-[15px] font-semibold text-ink">
                  <PkFlag /> +92
                </span>
                <input
                  id="auth-phone"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  value={pretty}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").replace(/^0/, "").slice(0, 10))}
                  onKeyDown={(e) => e.key === "Enter" && send("WhatsApp")}
                  placeholder="300 1234567"
                  className="h-full flex-1 bg-transparent px-[14px] text-[16px] tracking-wide text-ink outline-none placeholder:text-ink/35"
                />
                {/^3\d{9}$/.test(digits) && <CheckCircle2 className="pop-in mr-[14px] size-[19px] text-verified" />}
              </div>

              <button onClick={() => send("WhatsApp")} disabled={!valid || step === "sending"} className="btn-primary mt-[16px] flex h-[52px] w-full items-center justify-center gap-[10px] rounded-[12px] text-[16px] font-semibold disabled:cursor-not-allowed disabled:opacity-55">
                {step === "sending" ? <Loader2 className="size-[19px] animate-spin" /> : <WhatsAppIcon className="size-[20px]" />}
                {step === "sending" ? "Sending code…" : "Send code on WhatsApp"}
              </button>
              <button onClick={() => send("SMS")} disabled={!valid} className="mx-auto mt-[10px] block text-[14px] font-semibold text-brand-600 hover:underline disabled:opacity-50 disabled:hover:no-underline">
                or send via SMS
              </button>

              <div className="my-[16px] flex items-center gap-[12px] text-[13px] text-muted">
                <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
              </div>
              <div className="space-y-[10px]">
                <button className="flex h-[48px] w-full items-center justify-center gap-[10px] rounded-[12px] border border-line text-[15px] font-semibold text-ink transition hover:border-brand-200 hover:bg-page">
                  <GoogleG /> Continue with Google
                </button>
                <button className="flex h-[48px] w-full items-center justify-center gap-[10px] rounded-[12px] border border-line text-[15px] font-semibold text-ink transition hover:border-brand-200 hover:bg-page">
                  <Mail className="size-[18px]" /> Continue with email
                </button>
              </div>
              <p className="mt-[16px] text-center text-[12.5px] text-muted">
                By continuing, you agree to Zamulk’s{" "}
                <Link href="/" className="text-brand-600 underline">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link href="/" className="text-brand-600 underline">
                  Privacy Policy
                </Link>
                .
              </p>
              <p className="mt-[10px] flex items-center justify-center gap-[6px] text-[12px] text-muted">
                <ShieldCheck className="size-[14px] text-verified" /> We never show your number to agents without your permission.
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

function Otp({ phone, channel, verifying, onBack, onDone, onVerified }: { phone: string; channel: string; verifying: boolean; onBack: () => void; onDone: () => void; onVerified: () => void }) {
  const [code, setCode] = useState<string[]>(Array(6).fill(""));
  const [left, setLeft] = useState(RESEND);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    refs.current[0]?.focus();
  }, []);
  useEffect(() => {
    if (left <= 0) return;
    const t = window.setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  useEffect(() => {
    if (!verifying) return;
    const t = window.setTimeout(onVerified, 900);
    return () => clearTimeout(t);
  }, [verifying, onVerified]);

  const commit = (next: string[]) => {
    setCode(next);
    if (next.every(Boolean)) onDone();
  };
  const type = (i: number, v: string) => {
    const d = v.replace(/\D/g, "").slice(-1);
    const next = [...code];
    next[i] = d;
    commit(next);
    if (d && i < 5) refs.current[i + 1]?.focus();
  };
  const key = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !code[i] && i > 0) refs.current[i - 1]?.focus();
    if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
    if (e.key === "ArrowRight" && i < 5) refs.current[i + 1]?.focus();
  };
  const paste = (e: ClipboardEvent<HTMLInputElement>) => {
    const d = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!d) return;
    e.preventDefault();
    const next = Array.from({ length: 6 }, (_, i) => d[i] ?? "");
    commit(next);
    refs.current[Math.min(d.length, 5)]?.focus();
  };

  return (
    <div key="otp" className="auth-step py-[10px]">
      <button onClick={onBack} className="flex items-center gap-[6px] text-[13.5px] font-semibold text-muted hover:text-ink">
        <ArrowLeft className="size-[15px]" /> Back
      </button>
      <h2 className="mt-[14px] text-[24px] font-bold text-ink">Verify your number</h2>
      <p className="mt-[6px] text-[14.5px] text-muted">
        Enter the 6-digit code sent to <b className="text-ink">+92 {phone}</b> on {channel}.{" "}
        <button onClick={onBack} className="inline-flex items-center gap-[3px] font-semibold text-brand-600 hover:underline">
          <PencilLine className="size-[13px]" /> Edit
        </button>
      </p>
      <div className={`mt-[22px] flex gap-[10px] ${verifying ? "otp-verifying" : ""}`}>
        {code.map((c, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            value={c}
            onChange={(e) => type(i, e.target.value)}
            onKeyDown={(e) => key(i, e)}
            onPaste={paste}
            inputMode="numeric"
            autoComplete="off"
            aria-label={`Digit ${i + 1}`}
            disabled={verifying}
            className={`otp-box ${c ? "is-filled" : ""}`}
            style={{ transitionDelay: verifying ? `${i * 60}ms` : undefined }}
          />
        ))}
      </div>
      <div className="mt-[20px] flex items-center gap-[12px]">
        {verifying ? (
          <span className="flex items-center gap-[8px] text-[14px] font-semibold text-brand-600">
            <Loader2 className="size-[18px] animate-spin" /> Verifying…
          </span>
        ) : left > 0 ? (
          <>
            <span className="relative grid size-[44px] place-items-center">
              <svg viewBox="0 0 44 44" className="absolute inset-0 -rotate-90">
                <circle cx="22" cy="22" r="19" fill="none" stroke="#e3ebf6" strokeWidth="3" />
                <circle cx="22" cy="22" r="19" fill="none" stroke="#1875e5" strokeWidth="3" strokeLinecap="round" pathLength={RESEND} strokeDasharray={`${left} ${RESEND}`} className="transition-[stroke-dasharray] duration-1000 ease-linear" />
              </svg>
              <span className="text-[12px] font-bold text-ink tabular-nums">0:{String(left).padStart(2, "0")}</span>
            </span>
            <span className="text-[14px] text-muted">Resend code in 0:{String(left).padStart(2, "0")}</span>
          </>
        ) : (
          <button onClick={() => setLeft(RESEND)} className="text-[14px] font-semibold text-brand-600 hover:underline">
            Resend code
          </button>
        )}
      </div>
      <p className="mt-[24px] rounded-[12px] bg-page px-[14px] py-[10px] text-[12.5px] text-muted">Didn’t get it? Check that WhatsApp is installed on this number, or go back and send the code by SMS.</p>
    </div>
  );
}

function Welcome({ role, name }: { role: (typeof ROLES)[number]; name: string }) {
  return (
    <div className="auth-step py-[30px] text-center">
      <div className="success-burst relative mx-auto grid size-[96px] place-items-center">
        {Array.from({ length: 8 }, (_, i) => (
          <span key={i} className="burst-ray" style={{ rotate: `${i * 45}deg` }} />
        ))}
        <span className="success-check grid size-[72px] place-items-center rounded-full bg-verified text-white shadow-[0_12px_30px_-10px_rgb(22_163_74/0.7)]">
          <Check className="size-[38px]" strokeWidth={3} />
        </span>
      </div>
      <h2 className="font-display mt-[20px] text-[22px] font-extrabold text-ink sm:text-[28px]">Welcome to Zamulk{name.trim() ? `, ${name.trim().split(" ")[0]}` : ""}</h2>
      <p className="mt-[6px] text-[15px] text-muted">Your number is verified. Let’s find your next property.</p>
      <Link href={role.next.href} className="btn-primary mx-auto mt-[22px] flex h-[50px] w-full max-w-[300px] items-center justify-center gap-[8px] rounded-[12px] text-[15.5px] font-semibold">
        {role.next.text} <ArrowRight className="size-[17px]" />
      </Link>
      <div className="mt-[18px] grid grid-cols-1 gap-[10px] text-left sm:grid-cols-3">
        {[
          [Bookmark, "Saved searches", "Alerts on WhatsApp"],
          [Building2, "Verified agents", "Replies in minutes"],
          [ShieldCheck, "Fresh listings", "Re-confirmed weekly"],
        ].map(([I, t, s], i) => {
          const Icon = I as typeof Home;
          return (
            <div key={t as string} className="hero-rise rounded-[12px] border border-line p-[12px]" style={{ animationDelay: `${400 + i * 100}ms` }}>
              <Icon className="size-[18px] text-brand-600" />
              <div className="mt-[6px] text-[13px] font-bold text-ink">{t as string}</div>
              <div className="text-[12px] text-muted">{s as string}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PkFlag() {
  return (
    <svg viewBox="0 0 30 20" className="h-[18px] w-[27px] overflow-hidden rounded-[3px]" aria-hidden="true">
      <rect width="30" height="20" fill="#01411c" />
      <rect width="7.5" height="20" fill="#fff" />
      <circle cx="19" cy="10" r="5" fill="#fff" />
      <circle cx="20.4" cy="8.9" r="4.3" fill="#01411c" />
      <path d="m22.3 6.4.5 1.2 1.3-.1-1 .8.5 1.2-1.1-.7-1 .8.3-1.3-1-.8h1.3z" fill="#fff" />
    </svg>
  );
}

function GoogleG() {
  return (
    <svg viewBox="0 0 48 48" className="size-[19px]" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
