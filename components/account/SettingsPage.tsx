"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { BadgeCheck, Clock3 } from "lucide-react";
import { CodeStep, Labelled, PhoneField, Problem, field, phoneOf, type PhoneValue } from "../auth/kit";
import { Card } from "../dash/kit";
import { Abroad } from "../ui/Abroad";
import { Questions, showFirst, without } from "../ui/Questions";
import { TownSelect } from "../ui/TownSelect";
import { ALERTS, account, isEmail, showPhone, useAccount, type Alerts, type User } from "@/lib/account";
import { PERSON, answersOf, problems, tidy, type Values } from "@/lib/profile";

const small = "h-[42px] rounded-full px-[20px] text-[14px] font-semibold";
const plain = `${small} text-ink ring-1 ring-line transition hover:ring-brand-400`;
const NOTICES: [keyof Alerts, string, string][] = [
  ["homes", "New homes", "When a home matches what you search for"],
  ["replies", "Replies and visits", "When an agent answers or a visit changes"],
  ["prices", "Price drops", "When a saved home gets cheaper"],
];

export function SettingsPage() {
  const { user } = useAccount();
  if (!user) return null;
  return (
    <>
      <h1 className="text-[26px] font-bold text-ink lg:text-[32px]">Account settings</h1>
      <div className="mt-[18px] grid grid-cols-1 items-start gap-[16px] lg:gap-[20px] xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="space-y-[16px] lg:space-y-[20px]">
          <Details user={user} />
          <About user={user} />
          <Alert user={user} />
        </div>
        <div className="space-y-[16px] lg:space-y-[20px]">
          <Number user={user} />
          <Agent user={user} />
          <Leave />
        </div>
      </div>
    </>
  );
}

function Details({ user }: { user: User }) {
  const [f, setF] = useState({ name: user.name, email: user.email ?? "", city: user.city ?? "", overseas: user.overseas ?? "" });
  const [state, setState] = useState<"" | "bad" | "saved">("");
  const okName = f.name.trim().length > 1;
  const okEmail = !f.email.trim() || isEmail(f.email.trim());
  const edit = (patch: Partial<typeof f>) => (setF({ ...f, ...patch }), setState(""));
  return (
    <Card title="Your details">
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (!okName || !okEmail) return setState("bad");
          account.update({ name: f.name.trim(), email: f.email.trim() || undefined, city: f.city || undefined, overseas: f.overseas });
          setState("saved");
        }}
        className="grid gap-[16px] sm:grid-cols-2"
      >
        <Labelled label="Full name" error={state === "bad" && !okName && "Enter your name."}>
          <input value={f.name} onChange={(e) => edit({ name: e.target.value })} autoComplete="name" className={field} />
        </Labelled>
        <Labelled label="Email" optional error={state === "bad" && !okEmail && "Check your email address, like name@example.com."}>
          <input value={f.email} onChange={(e) => edit({ email: e.target.value })} type="email" autoComplete="email" className={field} />
        </Labelled>
        <div>
          <div className="text-[13.5px] font-medium text-ink">City</div>
          <TownSelect className="mt-[6px]" buttonClass={`${field} flex items-center text-left`} first="Any city" value={f.city} onChange={(city) => edit({ city })} />
        </div>
        <Abroad value={f.overseas} onChange={(overseas) => edit({ overseas })} buttonClass={`${field} flex items-center text-left`} />
        <div className="flex items-center gap-[14px] sm:col-span-2">
          <button className={`btn-primary ${small}`}>Save changes</button>
          <span role="status" className="text-[13.5px] text-verified-dark">
            {state === "saved" && "Saved"}
          </span>
        </div>
      </form>
    </Card>
  );
}

const ABOUT = PERSON.flatMap((p) => p.asks).filter((a) => a.key !== "city");
/** What they are looking for and how to reach them, as asked at sign-up. */
function About({ user }: { user: User }) {
  const [v, setV] = useState<Values>(() => answersOf(PERSON, user));
  const [bad, setBad] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  return (
    <Card id="about" title="About you and what you need">
      <form
        ref={form}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const wrong = problems(ABOUT, v);
          setBad(wrong);
          if (Object.keys(wrong).length) return void showFirst(form.current);
          // The city is changed in the card above
          account.update({ ...(tidy(PERSON, v) as Partial<User>), city: user.city });
          setSaved(true);
        }}
      >
        <Questions small asks={ABOUT} v={v} bad={bad} onChange={(next) => (setV({ ...v, ...next }), setBad(without(bad, next)), setSaved(false))} />
        <div className="mt-[20px] flex items-center gap-[14px]">
          <button className={`btn-primary ${small}`}>Save changes</button>
          <span role="status" className="text-[13.5px] text-verified-dark">
            {saved && "Saved"}
          </span>
        </div>
      </form>
    </Card>
  );
}

function Alert({ user }: { user: User }) {
  const on = user.alerts ?? ALERTS;
  return (
    <Card title="Tell me about">
      <ul>
        {NOTICES.map(([k, label, sub]) => (
          <li key={k} className="flex items-center gap-[14px] border-t border-line py-[13px] first:border-0 first:pt-0 last:pb-0">
            <span className="flex-1">
              <span className="block text-[14.5px] font-semibold text-ink">{label}</span>
              <span className="block text-[13px] text-muted">{sub}</span>
            </span>
            <button role="switch" aria-checked={on[k]} aria-label={label} onClick={() => account.update({ alerts: { ...on, [k]: !on[k] } })} className="mini-switch" />
          </li>
        ))}
      </ul>
    </Card>
  );
}

function Number({ user }: { user: User }) {
  const [step, setStep] = useState<"" | "phone" | "code">("");
  const [phone, setPhone] = useState<PhoneValue>({ country: "92", typed: "" });
  const [error, setError] = useState<"" | "bad" | "taken" | "same">("");
  const [changed, setChanged] = useState(false);
  const full = phoneOf(phone);
  return (
    <Card title={step === "code" ? undefined : "Mobile number"}>
      {step === "" && (
        <div className="flex flex-wrap items-center justify-between gap-[12px]">
          <span>
            <span className="block text-[16px] font-semibold text-ink tabular-nums">{showPhone(user.phone)}</span>
            <span className="block text-[13px] text-muted">{changed ? "Changed. Use this number to sign in from now on." : "You sign in with this number"}</span>
          </span>
          <button onClick={() => (setStep("phone"), setChanged(false))} className={plain}>
            Change
          </button>
        </div>
      )}
      {step === "phone" && (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (!full) return setError("bad");
            if (full === user.phone) return setError("same");
            if (account.find(full)) return setError("taken");
            setStep("code");
          }}
        >
          <PhoneField value={phone} onChange={(v) => (setPhone(v), setError(""))} error={error === "bad"} autoFocus />
          {error === "taken" && <Problem>Another account already uses that number.</Problem>}
          {error === "same" && <Problem>That is the number you have now.</Problem>}
          <div className="mt-[16px] flex gap-[10px]">
            <button className={`btn-primary ${small}`}>Send code</button>
            <button type="button" onClick={() => (setStep(""), setError(""))} className={plain}>
              Cancel
            </button>
          </div>
        </form>
      )}
      {step === "code" && full && (
        <CodeStep
          phone={full}
          onBack={() => setStep("phone")}
          onDone={() => {
            account.changePhone(full);
            setStep("");
            setPhone({ country: "92", typed: "" });
            setChanged(true);
          }}
        />
      )}
    </Card>
  );
}

function Agent({ user }: { user: User }) {
  const a = user.agency;
  return (
    <Card title={a ? "Your agency" : "Are you an agent?"}>
      {a ? (
        <>
          <div className="text-[15px] font-semibold text-ink">{a.name}</div>
          <div className="mt-[2px] text-[13.5px] text-muted">
            {a.office}, {a.city}
          </div>
          <div className={`mt-[10px] flex items-center gap-[7px] text-[13.5px] font-medium ${a.verified ? "text-verified-dark" : "text-[#8a5300]"}`}>
            {a.verified ? <BadgeCheck className="size-[17px]" /> : <Clock3 className="size-[17px]" />} {a.verified ? "Verified" : "We are checking your agency"}
          </div>
          <Link href="/desk/settings" className={`${plain} mt-[14px] inline-grid place-items-center`}>
            Edit agency
          </Link>
        </>
      ) : (
        <>
          <p className="text-[14px] leading-relaxed text-muted">Add your agency to list for clients and manage leads in Broker Desk. You keep this account.</p>
          <Link href="/sign-up?type=agent" className={`${plain} mt-[14px] inline-grid place-items-center`}>
            Add my agency
          </Link>
        </>
      )}
    </Card>
  );
}

function Leave() {
  const [sure, setSure] = useState(false);
  return (
    <Card title="Leave">
      {sure ? (
        <div>
          <p className="text-[14px] leading-relaxed text-ink">This deletes your account, listings and visits. It can’t be undone.</p>
          <div className="mt-[14px] flex flex-wrap gap-[10px]">
            <button onClick={account.remove} className={`${small} bg-[#b42318] text-white transition hover:bg-[#912018]`}>
              Delete account
            </button>
            <button onClick={() => setSure(false)} className={plain}>
              Keep it
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-[10px]">
          <button onClick={account.signOut} className={plain}>
            Sign out
          </button>
          <button onClick={() => setSure(true)} className="h-[42px] px-[10px] text-[14px] font-medium text-[#b42318] hover:underline">
            Delete my account
          </button>
        </div>
      )}
    </Card>
  );
}
