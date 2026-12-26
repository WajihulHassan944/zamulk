"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Briefcase, Heart, ShieldCheck, Tag, type LucideIcon } from "lucide-react";
import { AuthFrame, CodeStep, PhoneField, Swap, Title, bigBtn, phoneOf, type PhoneValue } from "./kit";
import { account, homeOf, safeNext, showPhone, useAccount } from "@/lib/account";
import { shortlist } from "@/lib/shortlist";

/** Sign in with a mobile number and a code. A number we don't know carries on to sign up, already confirmed. */
export function SignInPage() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const { user, ready } = useAccount();
  const [phone, setPhone] = useState<PhoneValue>({ country: "92", typed: "" });
  const [tried, setTried] = useState(false);
  const [step, setStep] = useState<"phone" | "code">("phone");
  // The dashboard picked under "Look inside first"
  const [look, setLook] = useState<string | null>(null);
  const full = phoneOf(phone);
  const signUp = `/sign-up${next ? `?next=${encodeURIComponent(next)}` : ""}`;

  useEffect(() => {
    if (ready && user) router.replace(look ?? next ?? homeOf(user.role));
  }, [ready, user, look, next, router]);

  const done = () => {
    if (!full) return;
    const known = account.find(full);
    if (known) {
      // Contacting an agent uses this person's details, not whoever used the browser before
      shortlist.saveLead({ name: known.name, phone: showPhone(full).replace(/\s/g, "") });
      return void account.signIn(full);
    }
    account.setConfirmed(full);
    router.push(signUp);
  };

  const lookInside = (href: string) => {
    setLook(href);
    account.trySample();
  };

  return (
    <AuthFrame side={next?.startsWith("/desk") ? "agent" : "member"} aside={<Swap ask="New to Zamulk?" href={signUp}>Create an account</Swap>}>
      {step === "code" && full ? (
        <CodeStep phone={full} onBack={() => setStep("phone")} onDone={done} />
      ) : (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            setTried(true);
            if (full) setStep("code");
          }}
        >
          <Title sub={next === "/add-property" ? "You need an account to list a property. It’s free." : "We’ll text you a code. No password needed."}>{next === "/add-property" ? "Sign in to continue" : "Welcome back"}</Title>
          <div className="mt-[28px]">
            <PhoneField value={phone} onChange={setPhone} error={tried && !full} />
          </div>
          <button className={`${bigBtn} mt-[18px]`}>Send code</button>
          <p className="mt-[16px] text-[14px] leading-relaxed text-muted">
            Lost your number?{" "}
            <Link href="/contact-us" className="text-brand-600 hover:underline">
              Contact us
            </Link>
          </p>
          <LookInside onPick={lookInside} />
        </form>
      )}
    </AuthFrame>
  );
}

const LOOKS: { icon: LucideIcon; label: string; sub: string; href: string; tint: string; sample?: boolean }[] = [
  { icon: Heart, label: "Buyer", sub: "Saved homes, visits", href: "/account", tint: "bg-brand-50 text-brand-600", sample: true },
  { icon: Tag, label: "Seller", sub: "Listings, enquiries", href: "/account?tab=selling", tint: "bg-[#e7f7ee] text-verified-dark", sample: true },
  { icon: Briefcase, label: "Agent", sub: "Leads, deals, team", href: "/desk", tint: "bg-[#FFF3DC] text-[#8a5300]" },
  { icon: ShieldCheck, label: "Admin", sub: "Approvals, agents", href: "/admin", tint: "bg-navy-800 text-white" },
];
const LOOK = "group flex w-full items-center gap-[11px] max-sm:flex-col max-sm:items-start max-sm:gap-[9px] rounded-[14px] border border-[#d6e0ec] bg-white p-[11px] text-left transition duration-200 hover:-translate-y-[2px] hover:border-brand-400 hover:shadow-card focus-visible:border-brand-500";

/** Preview only: every dashboard, one tap away, with sample data. Remove once real sign-in is connected. */
function LookInside({ onPick }: { onPick: (href: string) => void }) {
  const inside = ({ icon: I, label, sub, tint }: (typeof LOOKS)[number]): ReactNode => (
    <>
      <span className={`grid size-[36px] shrink-0 place-items-center rounded-[11px] sm:size-[40px] ${tint}`}>
        <I className="size-[18px]" strokeWidth={1.8} />
      </span>
      <span className="min-w-0">
        <span className="block text-[14.5px] leading-tight font-semibold text-ink transition-colors group-hover:text-brand-600">{label}</span>
        <span className="mt-[2px] block text-[12.5px] leading-snug text-muted">{sub}</span>
      </span>
    </>
  );
  return (
    <section aria-labelledby="look" className="mt-[26px]">
      <div className="flex items-center gap-[14px]">
        <span aria-hidden className="h-px flex-1 bg-line" />
        <h2 id="look" className="font-sans text-[13.5px] font-medium text-muted">
          Or look inside with sample data
        </h2>
        <span aria-hidden className="h-px flex-1 bg-line" />
      </div>
      <ul className="mt-[16px] grid grid-cols-2 gap-[10px]">
        {LOOKS.map((l) => (
          <li key={l.label}>
            {l.sample ? (
              <button type="button" onClick={() => onPick(l.href)} className={LOOK}>
                {inside(l)}
              </button>
            ) : (
              <Link href={l.href} className={LOOK}>
                {inside(l)}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
