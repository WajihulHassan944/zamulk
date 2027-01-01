"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, ChevronDown, CircleAlert } from "lucide-react";
import { COUNTRIES, showPhone, toPhone } from "@/lib/account";

export const field = "h-[52px] w-full rounded-[12px] border border-[#d6e0ec] bg-white px-[14px] text-[15px] font-normal text-ink outline-none transition placeholder:text-muted focus:border-brand-400 focus:ring-4 focus:ring-brand-400/15 aria-invalid:border-[#d92d20]";
export const bigBtn = "btn-primary h-[52px] w-full rounded-[12px] text-[15px] font-semibold disabled:opacity-50";

const SAYS = {
  member: { title: "Find your place in Pakistan.", points: ["Save homes and book visits", "List your property in four short steps", "Every listing checked with its owner"] },
  agent: { title: "Run your agency from one place.", points: ["Leads, deals and commission together", "Listings with a verified green tick", "Your whole team on one desk"] },
  developer: { title: "Sell your projects from one place.", points: ["Projects, units and instalments together", "Buyers see which approvals you hold", "Every enquiry in one list"] },
};

/** The full-screen page around every sign-in and sign-up step: the form, beside a brand panel on wide screens. */
export function AuthFrame({ side = "member", aside, onBack, children }: { side?: keyof typeof SAYS; aside: ReactNode; /** a step back inside the form; without it, Back leaves the page. null hides it */ onBack?: (() => void) | null; children: ReactNode }) {
  const router = useRouter();
  // Opened straight from a link there is nothing behind it, so Back goes to the homepage
  const leave = () => (window.history.length > 1 ? router.back() : router.push("/"));
  const says = SAYS[side];
  return (
    <div className="grid min-h-dvh bg-white lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
      <aside className="relative hidden overflow-hidden bg-navy-800 lg:block">
        <div className="sticky top-0 flex h-dvh max-h-[1100px] flex-col px-[48px] pt-[40px] xl:px-[64px] xl:pt-[48px]">
          <Link href="/" aria-label="Zamulk home" className="w-fit">
            <Image src="/brand/zamulk-logo-white.png" alt="Zamulk" width={151} height={138} className="h-[64px] w-auto" preload />
          </Link>
          <div className="mt-[clamp(28px,9vh,104px)] max-w-[460px]">
            <p className="font-display text-[36px] leading-[1.12] font-semibold tracking-[-0.02em] text-white xl:text-[44px]">{says.title}</p>
            <ul className="mt-[26px] space-y-[13px]">
              {says.points.map((t) => (
                <li key={t} className="flex items-center gap-[12px] text-[15.5px] text-white/85">
                  <span className="grid size-[22px] shrink-0 place-items-center rounded-full bg-white/12 text-white">
                    <Check className="size-[13px]" strokeWidth={2.6} />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          {/* The homepage street, in white ink */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 aspect-[960/400] max-h-[36vh] w-full">
            <Image src="/img/islamabad-street-white.webp" alt="" fill quality={90} sizes="52vw" className="object-contain object-left-bottom opacity-70 [mask-image:linear-gradient(90deg,#000_60%,transparent_98%)]" />
          </div>
        </div>
      </aside>

      <div className="flex min-h-dvh flex-col px-[20px] sm:px-[40px]">
        <div className="flex h-[76px] shrink-0 items-center justify-between gap-[16px] lg:h-[96px]">
          <div className="flex items-center gap-[10px]">
            {onBack !== null && (
              <button type="button" onClick={onBack ?? leave} className="flex h-[40px] items-center gap-[7px] rounded-full pr-[16px] pl-[12px] text-[14px] font-medium text-ink ring-1 ring-line transition hover:text-brand-700 hover:ring-brand-400 max-sm:w-[40px] max-sm:justify-center max-sm:p-0">
                <ArrowLeft className="size-[17px]" /> <span className="max-sm:sr-only">Back</span>
              </button>
            )}
            <Link href="/" aria-label="Zamulk home" className="lg:hidden">
              <Image src="/brand/zamulk-logo.png" alt="Zamulk" width={151} height={138} className="h-[48px] w-auto" />
            </Link>
          </div>
          <div className="ml-auto text-right text-[14px] text-muted">{aside}</div>
        </div>
        <main className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-[24px] lg:pb-[48px]">{children}</main>
        <nav aria-label="Help and legal" className="flex shrink-0 flex-wrap justify-center gap-x-[24px] gap-y-[6px] py-[22px] text-[13px] text-muted">
          <Link href="/contact-us" className="hover:text-ink">Help</Link>
          <Link href="/terms-conditions" className="hover:text-ink">Terms</Link>
          <Link href="/privacy-policy" className="hover:text-ink">Privacy</Link>
          <Link href="/" className="hover:text-ink">Back to Zamulk</Link>
        </nav>
      </div>
    </div>
  );
}

/** "New to Zamulk? Create an account", in the top corner. */
export const Swap = ({ ask, href, children }: { ask: string; href: string; children: ReactNode }) => (
  <>
    <span className="max-sm:hidden">{ask} </span>
    <Link href={href} className="ml-[8px] inline-grid h-[40px] place-items-center rounded-full px-[18px] font-semibold text-ink ring-1 ring-line transition hover:text-brand-700 hover:ring-brand-400">
      {children}
    </Link>
  </>
);

export const Title = ({ children, sub }: { children: ReactNode; sub?: ReactNode }) => (
  <>
    <h1 className="font-display text-[30px] leading-[1.15] font-semibold tracking-[-0.015em] text-ink sm:text-[34px]">{children}</h1>
    {sub && <p className="mt-[8px] text-[15px] leading-relaxed text-muted">{sub}</p>}
  </>
);

export const Problem = ({ id, children }: { id?: string; children: ReactNode }) => (
  <p id={id} role="alert" className="mt-[6px] flex items-start gap-[6px] text-[13px] leading-snug text-[#b42318]">
    <CircleAlert className="mt-[1px] size-[15px] shrink-0" strokeWidth={2} /> {children}
  </p>
);

export function Labelled({ label, optional, error, children }: { label: string; optional?: boolean; error?: string | false; children: ReactNode }) {
  return (
    <div>
      <label className="block text-[13.5px] font-medium text-ink">
        {label} {optional && <span className="font-normal text-muted">(optional)</span>}
        <span className="mt-[6px] block">{children}</span>
      </label>
      {error && <Problem>{error}</Problem>}
    </div>
  );
}

/** Country code and mobile number. `value.phone` is the full number once it is a real one. */
export type PhoneValue = { country: string; typed: string };
export const phoneOf = (v: PhoneValue) => toPhone(v.country, v.typed);
export const PHONE_HELP = (v: PhoneValue) => (v.country === "92" ? "Enter an 11-digit mobile number, like 0300 1234567." : "Enter your mobile number without the country code.");

export function PhoneField({ value, onChange, error, autoFocus }: { value: PhoneValue; onChange: (v: PhoneValue) => void; error?: boolean; autoFocus?: boolean }) {
  return (
    <div>
      <label htmlFor="phone" className="block text-[13.5px] font-medium text-ink">
        Mobile number
      </label>
      <div className="mt-[6px] flex gap-[8px]">
        <span className="relative shrink-0">
          <select aria-label="Country code" value={value.country} onChange={(e) => onChange({ ...value, country: e.target.value })} className={`${field} !w-[92px] cursor-pointer appearance-none !text-transparent`}>
            {COUNTRIES.map((c) => (
              <option key={c.value} value={c.value} className="text-ink">
                {c.hint} ({c.label})
              </option>
            ))}
          </select>
          {/* The list names the country; the closed box only has room for its code */}
          <span aria-hidden className="pointer-events-none absolute top-1/2 left-[14px] -translate-y-1/2 text-[15px] text-ink">
            +{value.country}
          </span>
          <ChevronDown className="pointer-events-none absolute top-[18px] right-[11px] size-[16px] text-ink/60" />
        </span>
        <input id="phone" value={value.typed} onChange={(e) => onChange({ ...value, typed: e.target.value })} type="tel" inputMode="tel" autoComplete="tel-national" autoFocus={autoFocus} aria-invalid={error || undefined} aria-describedby={error ? "phone-help" : undefined} placeholder={value.country === "92" ? "0300 1234567" : "Mobile number"} className={field} />
      </div>
      {error && <Problem id="phone-help">{PHONE_HELP(value)}</Problem>}
    </div>
  );
}

const CODE = 6;
const WAIT = 30;
/** Until codes are really sent, any six digits work except this one, which shows the wrong-code message. */
const WRONG = "000000";

/** Confirms a mobile number with a six-digit code. */
export function CodeStep({ phone, onBack, onDone, title = "Enter your code" }: { phone: string; onBack: () => void; onDone: () => void; title?: string }) {
  const [code, setCode] = useState("");
  const [bad, setBad] = useState(false);
  const [left, setLeft] = useState(WAIT);
  const [sent, setSent] = useState(1);
  const box = useRef<HTMLInputElement>(null);
  useEffect(() => box.current?.focus(), []);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  const type = (v: string) => {
    const c = v.replace(/\D/g, "").slice(0, CODE);
    setCode(c);
    setBad(false);
    if (c.length < CODE) return;
    if (c === WRONG) {
      setBad(true);
      setCode("");
    } else onDone();
  };

  return (
    <div>
      <Title
        sub={
          <>
            We send it by SMS to <b className="font-semibold text-ink">{showPhone(phone)}</b>.{" "}
            <button type="button" onClick={onBack} className="font-semibold text-brand-600 hover:underline">
              Change number
            </button>
          </>
        }
      >
        {title}
      </Title>
      <label className="relative mt-[22px] block">
        <span className="sr-only">6-digit code</span>
        <input ref={box} value={code} onChange={(e) => type(e.target.value)} inputMode="numeric" autoComplete="one-time-code" aria-invalid={bad || undefined} className="peer absolute inset-0 z-10 size-full cursor-text opacity-0" />
        <span aria-hidden className="grid grid-cols-6 gap-[8px] peer-focus:[&>[data-next=true]]:border-brand-500 peer-focus:[&>[data-next=true]]:ring-4 peer-focus:[&>[data-next=true]]:ring-brand-400/15">
          {Array.from({ length: CODE }, (_, i) => (
            <span key={i} data-next={i === Math.min(code.length, CODE - 1)} className={`font-display grid h-[56px] place-items-center rounded-[12px] border bg-white text-[22px] font-semibold text-ink transition ${bad ? "border-[#d92d20]" : "border-[#d6e0ec]"}`}>
              {code[i]}
            </span>
          ))}
        </span>
      </label>
      {bad && <Problem>That code isn’t right. Check the message and try again.</Problem>}
      <p className="mt-[16px] text-[14px] text-muted" aria-live="polite">
        {left > 0 ? (
          <>
            {sent > 1 && "Sent again. "}You can ask for a new code in <span className="tabular-nums">{left}</span> seconds.
          </>
        ) : (
          <>
            Didn’t get it?{" "}
            <button type="button" onClick={() => (setLeft(WAIT), setSent(sent + 1), setCode(""), setBad(false), box.current?.focus())} className="font-semibold text-brand-600 hover:underline">
              Send a new code
            </button>
          </>
        )}
      </p>
      <p className="mt-[22px] border-t border-line pt-[16px] text-[13px] leading-relaxed text-muted">Preview: no SMS is sent yet. Type any 6 digits to continue, or {WRONG} to see the wrong-code message.</p>
    </div>
  );
}

/** Tappable choices: one, or as many as fit. */
export function Chips({ label, options, value, onChange, small }: { label: string; options: readonly string[]; value: string[]; onChange: (v: string) => void; small?: boolean }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-[8px]">
      {options.map((o) => (
        <button key={o} type="button" aria-pressed={value.includes(o)} onClick={() => onChange(o)} className={`rounded-full border transition ${small ? "h-[36px] px-[14px] text-[13.5px]" : "h-[40px] px-[16px] text-[14px]"} ${value.includes(o) ? "border-brand-600 bg-brand-50 font-semibold text-brand-700" : "border-[#d6e0ec] text-ink hover:border-brand-400"}`}>
          {o}
        </button>
      ))}
    </div>
  );
}
