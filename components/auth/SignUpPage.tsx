"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Briefcase, Building2, Check, ChevronRight, Globe, Heart, House, ImagePlus, Search, User as Person } from "lucide-react";
import { Abroad } from "../ui/Abroad";
import { PapersPicker } from "../ui/Papers";
import { Questions, showFirst, without } from "../ui/Questions";
import { TownSelect } from "../ui/TownSelect";
import { AuthFrame, CodeStep, Labelled, PhoneField, Problem, Swap, Title, bigBtn, field, phoneOf, type PhoneValue } from "./kit";
import { ALERTS, BUILDER_PAPERS, PAPERS, account, homeOf, isEmail, safeNext, showPhone, useAccount, type Paper, type Role, type User } from "@/lib/account";
import { shrink } from "@/lib/photo";
import { AGENCY, COMPANY, PERSON, answersOf, problems, tidy, type Page, type Values } from "@/lib/profile";
import { BUY } from "@/lib/routes";
import { townName } from "@/lib/towns";
import { shortlist } from "@/lib/shortlist";

const TYPES = [
  { id: "member", label: "Customer", sub: "Buy, rent, or sell your own property", icon: Person },
  { id: "agent", label: "Agent or agency", sub: "List for clients and manage leads", icon: Briefcase },
  { id: "developer", label: "Developer", sub: "Sell societies and projects on instalments", icon: Building2 },
] as const;
/** After the number is confirmed, each kind of account has its own pages of questions. */
const PAGES: Record<Role, Page[]> = { member: PERSON, agent: AGENCY, developer: COMPANY };
const select = "field-btn flex h-[52px] w-full items-center gap-[9px] rounded-[12px] border border-[#d6e0ec] bg-white px-[14px] text-left text-[15px] text-ink transition hover:border-brand-400";

/** Create an account: who you are, your number, a code, then a few details that differ for people and agencies. */
export function SignUpPage() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const wantsAgent = params.get("type") === "agent" || !!next?.startsWith("/desk");
  const wantsDeveloper = params.get("type") === "developer" || !!next?.startsWith("/developer");
  const first: Role = wantsAgent ? "agent" : wantsDeveloper ? "developer" : "member";
  const { user, ready } = useAccount();

  const [step, setStep] = useState<string>(first === "member" ? "type" : "details");
  const [role, setRole] = useState<Role>(first);
  // Set when the sign-in page already confirmed this number
  const [confirmed, setConfirmed] = useState(() => account.getConfirmed());
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState<PhoneValue>({ country: "92", typed: "" });
  const [agreed, setAgreed] = useState(false);
  const [abroad, setAbroad] = useState<string | null>(null);
  const [tried, setTried] = useState(false);
  const full = confirmed ?? phoneOf(phone);

  // Someone already signed in either adds their agency here, or has nothing to sign up for.
  const upgrading = ready && !!user && step === "details" && ((wantsAgent && !user.agency) || (wantsDeveloper && !user.company));
  useEffect(() => {
    if (ready && user && !upgrading && (step === "type" || step === "details")) router.replace(next ?? homeOf(user.role));
  }, [ready, user, upgrading, step, next, router]);
  const pages = PAGES[role];
  // Someone who already had an account only sees the pages about their business
  const [adding, setAdding] = useState(false);
  const shown = upgrading ? pages[0].id : step;
  const page = pages.find((p) => p.id === shown);
  const order = [...(adding || upgrading ? [] : ["type", "details", "code"]), ...pages.map((p) => p.id)];

  const go = (s: string) => {
    setTried(false);
    setStep(s);
    window.scrollTo({ top: 0 });
  };
  const create = () => {
    if (!full) return;
    account.setConfirmed(null);
    if (account.find(full)) {
      account.signIn(full);
      return router.replace(next ?? homeOf(account.find(full)!.role));
    }
    account.signUp({ name: name.trim(), phone: full, role, email: email.trim() || undefined, overseas: abroad ?? "", alerts: ALERTS });
    // So contacting an agent never asks for the same details again
    shortlist.saveLead({ name: name.trim(), phone: showPhone(full).replace(/\s/g, "") });
    go(pages[0].id);
  };
  const okName = name.trim().length > 1;
  const okEmail = !email.trim() || isEmail(email.trim());
  const at = order.indexOf(shown);
  const before = page && pages[pages.indexOf(page) - 1];

  return (
    <AuthFrame
      side={role}
      onBack={shown === "code" ? () => go("details") : shown === "details" && !upgrading ? () => go("type") : shown === "type" || upgrading ? undefined : before ? () => go(before.id) : null}
      aside={
        !user && (
          <Swap ask="Already have an account?" href={`/sign-in${next ? `?next=${encodeURIComponent(next)}` : ""}`}>
            Sign in
          </Swap>
        )
      }
    >
      {at >= 0 && (
        <div className="mb-[28px] flex items-center gap-[12px]">
          <div className="flex flex-1 gap-[6px]" aria-hidden>
            {order.map((s, i) => (
              <span key={s} className={`h-[4px] flex-1 rounded-full transition-colors duration-300 ${i <= at ? "bg-brand-600" : "bg-line"}`} />
            ))}
          </div>
          <span className="shrink-0 text-[13px] text-muted">
            Step {at + 1} of {order.length}
          </span>
        </div>
      )}

      {shown === "type" && (
        <div>
          <Title sub="Free for everyone. Choose the one that fits you.">Create your account</Title>
          <div className="mt-[22px] space-y-[12px]">
            {TYPES.map(({ id, label, sub, icon: I }) => (
              <button key={id} type="button" onClick={() => (setRole(id), go("details"))} className="group flex w-full items-center gap-[14px] rounded-[16px] border border-[#d6e0ec] p-[16px] text-left transition hover:border-brand-500 hover:bg-brand-50/50">
                <span className="grid size-[46px] shrink-0 place-items-center rounded-[13px] bg-brand-50 text-brand-600">
                  <I className="size-[21px]" strokeWidth={1.8} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] font-semibold text-ink">{label}</span>
                  <span className="block text-[13.5px] text-muted">{sub}</span>
                </span>
                <ChevronRight className="size-[18px] text-ink/40 transition group-hover:translate-x-[3px] group-hover:text-brand-600" />
              </button>
            ))}
          </div>
        </div>
      )}

      {shown === "details" && (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            setTried(true);
            if (okName && okEmail && full && agreed && abroad !== null) {
              if (confirmed) create();
              else go("code");
            }
          }}
        >
          <Title sub={role === "agent" ? "First about you. Your agency comes after." : role === "developer" ? "First about you. Your company comes after." : "We only show your number to agents you contact."}>Your details</Title>
          <div className="mt-[22px] space-y-[16px]">
            <Labelled label="Full name" error={tried && !okName && "Enter your name."}>
              <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" aria-invalid={(tried && !okName) || undefined} className={field} />
            </Labelled>
            {confirmed ? (
              <div>
                <div className="text-[13.5px] font-medium text-ink">Mobile number</div>
                <div className="mt-[6px] flex h-[52px] items-center gap-[8px] rounded-[12px] bg-page px-[14px] text-[15px] text-ink">
                  <span className="flex-1">{showPhone(confirmed)}</span>
                  <span className="flex items-center gap-[4px] text-[13px] font-medium text-verified-dark">
                    <Check className="size-[15px]" strokeWidth={2.4} /> Confirmed
                  </span>
                  <button type="button" onClick={() => (account.setConfirmed(null), setConfirmed(null))} className="pl-[6px] text-[13.5px] font-semibold text-brand-600 hover:underline">
                    Change
                  </button>
                </div>
              </div>
            ) : (
              <PhoneField value={phone} onChange={setPhone} error={tried && !full} />
            )}
            <Labelled label="Email" optional error={tried && !okEmail && "Check your email address, like name@example.com."}>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" autoComplete="email" aria-invalid={(tried && !okEmail) || undefined} className={field} />
            </Labelled>
            <div>
              <Abroad value={abroad} onChange={setAbroad} buttonClass={select} />
              {tried && abroad === null && <Problem>Tell us where you live, so we can help the right way.</Problem>}
            </div>
            <div>
              <label className="flex cursor-pointer items-start gap-[10px] text-[13.5px] leading-relaxed text-ink">
                <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-[2px] size-[18px] shrink-0 accent-brand-600" />
                <span>
                  I agree to the{" "}
                  <Link href="/terms-conditions" target="_blank" className="text-brand-600 hover:underline">
                    Terms
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy-policy" target="_blank" className="text-brand-600 hover:underline">
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>
              {tried && !agreed && <Problem>Please agree to the terms to continue.</Problem>}
            </div>
          </div>
          <button className={`${bigBtn} mt-[20px]`}>{confirmed ? "Create account" : "Send code"}</button>
        </form>
      )}

      {shown === "code" && full && <CodeStep phone={full} title="Confirm your number" onBack={() => go("details")} onDone={create} />}
      {page && user && (
        <About
          key={page.id}
          page={page}
          role={role}
          onDone={() => {
            if (upgrading) setAdding(true);
            go(pages[pages.indexOf(page) + 1]?.id ?? "done");
          }}
        />
      )}
      {shown === "done" && user && (user.role !== "member" ? <AgencySent next={next} /> : <Welcome next={next} />)}
    </AuthFrame>
  );
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** One page of questions. What is answered is kept at once, so leaving halfway loses nothing. */
function About({ page, role, onDone }: { page: Page; role: Role; onDone: () => void }) {
  const user = useAccount().user!;
  const firm = role === "agent" ? user.agency : role === "developer" ? user.company : undefined;
  const pages = PAGES[role];
  const [v, setV] = useState<Values>(() => {
    const kept = answersOf(pages, role === "member" ? user : firm);
    return role === "member" || page.id !== "firm" ? kept : { ...kept, email: kept.email ?? user.email, phone: kept.phone ?? showPhone(user.phone) };
  });
  const [f, setF] = useState({ name: firm?.name ?? "", city: firm ? (user.city ?? "") : "", office: firm?.office ?? "", photo: firm?.photo ?? "", papers: firm?.papers ?? ([] as Paper[]) });
  const [bad, setBad] = useState<Record<string, string>>({});
  const form = useRef<HTMLFormElement>(null);
  const edit = (next: Partial<typeof f>) => (setF({ ...f, ...next }), setBad(without(bad, next)));
  const first = page.id === "firm";
  const what = role === "developer" ? "company" : "agency";

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const wrong = {
      ...(first && f.name.trim().length < 2 && { name: `Enter your ${what}’s name.` }),
      ...(first && !f.city && { city: "Choose the city you work in." }),
      ...(first && f.office.trim().length < 5 && { office: "Enter your office address, so we can visit." }),
      ...problems(page.asks, v),
    };
    setBad(wrong);
    if (Object.keys(wrong).length) return void showFirst(form.current);
    const answers = tidy(pages, v);
    if (role === "member") account.update(answers as Partial<User>);
    else {
      const base = { ...answers, name: f.name.trim(), city: townName(f.city)!, office: f.office.trim(), photo: f.photo || undefined, papers: f.papers, verified: false };
      // Areas belong to one city: a new city starts a new list
      const areas = firm && same(firm.city, base.city) ? ((v.areas as string[]) ?? []) : [];
      account.update(role === "developer" ? { role, city: f.city, company: base } : { role, city: f.city, agency: { ...base, areas: page.id === "work" ? ((v.areas as string[]) ?? []) : areas } });
    }
    onDone();
  };
  return (
    <form ref={form} noValidate onSubmit={submit}>
      <Title sub={page.sub}>{page.title}</Title>
      <div className="mt-[22px] space-y-[20px]">
        {first && (
          <>
            <Logo photo={f.photo} onChange={(photo) => setF((now) => ({ ...now, photo }))} />
            <Labelled label={role === "developer" ? "Company name" : "Agency name"} error={bad.name}>
              <input value={f.name} onChange={(e) => edit({ name: e.target.value })} autoComplete="organization" aria-invalid={!!bad.name || undefined} className={field} />
            </Labelled>
            <div data-bad={bad.city ? true : undefined}>
              <div className="text-[13.5px] font-medium text-ink">City</div>
              <TownSelect className="mt-[6px]" buttonClass={select} value={f.city} onChange={(city) => edit({ city })} />
              {bad.city && <Problem>{bad.city}</Problem>}
            </div>
            <Labelled label="Office address" error={bad.office}>
              <input value={f.office} onChange={(e) => edit({ office: e.target.value })} autoComplete="street-address" aria-invalid={!!bad.office || undefined} className={field} />
            </Labelled>
          </>
        )}
        <Questions asks={page.asks} v={v} bad={bad} city={f.city} onChange={(next) => (setV((now) => ({ ...now, ...next })), setBad(without(bad, next)))} />
        {page.id === "papers" && (
          <div>
            <div className="text-[13.5px] font-medium text-ink">
              Papers <span className="font-normal text-muted">(optional)</span>
            </div>
            <p className="mt-[2px] mb-[8px] text-[13px] text-muted">A clear photo or a PDF. Please do not send your CNIC; we see it at the office visit.</p>
            <PapersPicker kinds={role === "developer" ? BUILDER_PAPERS : PAPERS} value={f.papers} onChange={(papers) => setF({ ...f, papers })} />
          </div>
        )}
      </div>
      <button className={`${bigBtn} mt-[26px]`}>{page.id === "papers" ? "Send for checking" : page.id === "you" ? "Finish" : "Continue"}</button>
      {!first && (
        <button type="button" onClick={onDone} className="mt-[6px] h-[44px] w-full rounded-[12px] text-[14.5px] font-medium text-ink/70 hover:text-ink">
          I’ll add this later
        </button>
      )}
    </form>
  );
}

function Logo({ photo, onChange }: { photo: string; onChange: (photo: string) => void }) {
  const [bad, setBad] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  return (
    <div className="flex items-center gap-[14px]">
      <span className="relative grid size-[64px] shrink-0 place-items-center overflow-hidden rounded-[16px] bg-page text-ink/45 ring-1 ring-line">
        {photo ? <Image src={photo} alt="Your logo or photo" fill unoptimized className="object-cover" /> : <ImagePlus className="size-[22px]" strokeWidth={1.7} />}
      </span>
      <div className="min-w-0">
        <div className="text-[13.5px] font-medium text-ink">
          Logo or your photo <span className="font-normal text-muted">(optional)</span>
        </div>
        <button type="button" onClick={() => file.current?.click()} className="mt-[3px] text-[14px] font-semibold text-brand-600 hover:underline">
          {photo ? "Change" : "Choose a photo"}
        </button>
        {photo && (
          <button type="button" onClick={() => onChange("")} className="ml-[14px] text-[14px] text-ink/70 hover:underline">
            Remove
          </button>
        )}
        {bad && <Problem>We can’t read that file. Please use JPG or PNG.</Problem>}
      </div>
      <input
        ref={file}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const picked = e.target.files?.[0];
          e.target.value = "";
          if (!picked) return;
          setBad(false);
          try {
            onChange(await shrink(picked, 240));
          } catch {
            setBad(true);
          }
        }}
      />
    </div>
  );
}

function Welcome({ next }: { next: string | null }) {
  const user = useAccount().user!;
  const selling = user.wants?.includes("Sell or rent out") && !next;
  const to = next ?? (selling ? "/add-property" : "/account");
  const links = [
    { icon: Search, label: "Find a home", sub: "Search by area, size or price", href: BUY },
    { icon: House, label: "List a property", sub: "Four short steps", href: "/add-property" },
    ...(user.overseas ? [{ icon: Globe, label: "Help for people abroad", sub: "Video visits, papers and money transfer", href: "/overseas" }] : []),
    { icon: Heart, label: "Open your dashboard", sub: "Saved homes, visits and enquiries", href: "/account" },
  ].filter((l) => l.href !== to);
  return (
    <div>
      <span className="grid size-[56px] place-items-center rounded-full bg-[#e7f7ee] text-verified-dark">
        <Check className="size-[26px]" strokeWidth={2.4} />
      </span>
      <div className="mt-[16px]">
        <Title sub="Your account is ready.">Welcome, {user.name.split(" ")[0]}</Title>
      </div>
      <Link href={to} className={`${bigBtn} mt-[22px] grid place-items-center`}>
        {to === "/add-property" ? "List your property" : next ? "Continue" : "Go to my dashboard"}
      </Link>
      <ul className="mt-[20px] divide-y divide-line border-t border-line">
        {links.map(({ icon: I, label, sub, href }) => (
          <li key={label}>
            <Link href={href} className="group flex items-center gap-[14px] py-[13px]">
              <span className="grid size-[42px] place-items-center rounded-[12px] bg-brand-50 text-brand-600">
                <I className="size-[19px]" strokeWidth={1.8} />
              </span>
              <span className="flex-1">
                <span className="block text-[14.5px] font-semibold text-ink group-hover:text-brand-600">{label}</span>
                <span className="block text-[13px] text-muted">{sub}</span>
              </span>
              <ChevronRight className="size-[17px] text-ink/40" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AgencySent({ next }: { next: string | null }) {
  const user = useAccount().user!;
  const developer = user.role === "developer";
  const steps = [
    { label: "Number confirmed", sub: showPhone(user.phone), done: true },
    { label: "Details sent", sub: (developer ? user.company : user.agency)?.name ?? "", done: true },
    { label: "Office visit", sub: "We call to arrange it. Keep your CNIC and " + (developer ? "company" : "agency") + " papers ready.", done: false },
    { label: developer ? "Your projects go live" : "Green tick on your listings", sub: "Buyers see you are verified", done: false },
  ];
  return (
    <div>
      <Title sub={developer ? "You can add your projects now, while we check your company." : "You can start using Broker Desk now, while we check your agency."}>You’re in, {user.name.split(" ")[0]}</Title>
      <ol className="mt-[24px]">
        {steps.map((s, i) => (
          <li key={s.label} className="relative flex gap-[14px] pb-[20px] last:pb-0">
            {i < steps.length - 1 && <span aria-hidden className={`absolute top-[28px] bottom-0 left-[13px] w-[2px] ${steps[i + 1].done ? "bg-brand-600" : "bg-line"}`} />}
            <span className={`relative grid size-[28px] shrink-0 place-items-center rounded-full text-[13px] font-semibold ${s.done ? "bg-brand-600 text-white" : "bg-white text-muted ring-1 ring-[#cfdae8]"}`}>{s.done ? <Check className="size-[15px]" strokeWidth={2.6} /> : i + 1}</span>
            <span className="pt-[3px]">
              <span className="block text-[14.5px] font-semibold text-ink">
                {s.label} {s.done && <span className="sr-only">(done)</span>}
              </span>
              <span className="block text-[13.5px] leading-relaxed text-muted">{s.sub}</span>
            </span>
          </li>
        ))}
      </ol>
      <Link href={next ?? homeOf(user.role)} className={`${bigBtn} mt-[26px] grid place-items-center`}>
        {next === "/add-property" ? "List your first property" : developer ? "Open my dashboard" : "Open Broker Desk"}
      </Link>
    </div>
  );
}
