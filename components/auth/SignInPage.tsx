"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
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
  const full = phoneOf(phone);
  const signUp = `/sign-up${next ? `?next=${encodeURIComponent(next)}` : ""}`;

  useEffect(() => {
    if (ready && user) router.replace(next ?? homeOf(user.role));
  }, [ready, user, next, router]);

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
          <Title sub={next === "/add-property" ? "You need an account to list a property. It’s free." : "Enter your mobile number and we’ll send you a code. No password needed."}>{next === "/add-property" ? "Sign in to continue" : "Welcome back"}</Title>
          <div className="mt-[28px]">
            <PhoneField value={phone} onChange={setPhone} error={tried && !full} />
          </div>
          <button className={`${bigBtn} mt-[18px]`}>Send code</button>
          <p className="mt-[20px] text-[14px] leading-relaxed text-muted">
            Lost your number?{" "}
            <Link href="/contact-us" className="text-brand-600 hover:underline">
              Contact us
            </Link>{" "}
            and we’ll move your account to a new one.
          </p>
        </form>
      )}
    </AuthFrame>
  );
}
