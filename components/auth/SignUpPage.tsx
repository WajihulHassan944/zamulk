"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Briefcase, Building2, Check, ChevronRight, Globe, Heart, House, ImagePlus, Search, User as Person } from "lucide-react";
import { Abroad } from "../ui/Abroad";
import { PapersPicker } from "../ui/Papers";
import { TownSelect } from "../ui/TownSelect";
import { AuthFrame, Chips, CodeStep, Labelled, PhoneField, Problem, Swap, Title, bigBtn, field, phoneOf, type PhoneValue } from "./kit";
import { ALERTS, account, homeOf, isEmail, safeNext, showPhone, useAccount, type Paper, type Role } from "@/lib/account";
import { shrink } from "@/lib/photo";
import { BUY } from "@/lib/routes";
import { areasIn } from "@/lib/search";
import { townName } from "@/lib/towns";
import { shortlist } from "@/lib/shortlist";

const TYPES = [
  { id: "member", label: "Customer", sub: "Buy, rent, or sell your own property", icon: Person },
  { id: "agent", label: "Agent or agency", sub: "List for clients and manage leads", icon: Briefcase },
  { id: "developer", label: "Developer", sub: "Sell societies and projects on instalments", icon: Building2 },
] as const;
const WANTS = ["Buy a home", "Rent a home", "Sell or rent out", "Invest"] as const;
const TEAM = ["Just me", "2 to 5", "6 to 15", "More than 15"] as const;
type Step = "type" | "details" | "code" | "about" | "done";
const ORDER: Step[] = ["type", "details", "code", "about"];
const select = "field-btn flex h-[52px] w-full items-center gap-[9px] rounded-[12px] border border-[#d6e0ec] bg-white px-[14px] text-left text-[15px] text-ink transition hover:border-brand-400";
const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

/** Create an account: who you are, your number, a code, then a few details that differ for people and agencies. */
export function SignUpPage() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const wantsAgent = params.get("type") === "agent" || !!next?.startsWith("/desk");
  const wantsDeveloper = params.get("type") === "developer" || !!next?.startsWith("/developer");
  const first: Role = wantsAgent ? "agent" : wantsDeveloper ? "developer" : "member";
  const { user, ready } = useAccount();

  const [step, setStep] = useState<Step>(first === "member" ? "type" : "details");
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
  const shown: Step = upgrading ? "about" : step;

  const go = (s: Step) => {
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
    go("about");
  };
  const okName = name.trim().length > 1;
  const okEmail = !email.trim() || isEmail(email.trim());
  const at = ORDER.indexOf(shown);

  return (
    <AuthFrame
      side={role !== "member" || upgrading ? "agent" : "member"}
      onBack={shown === "code" ? () => go("details") : shown === "details" && !upgrading ? () => go("type") : shown === "type" || upgrading ? undefined : null}
      aside={
        !user && (
          <Swap ask="Already have an account?" href={`/sign-in${next ? `?next=${encodeURIComponent(next)}` : ""}`}>
            Sign in
          </Swap>
        )
      }
    >
      {at >= 0 && !upgrading && (
        <div className="mb-[28px] flex items-center gap-[12px]">
          <div className="flex flex-1 gap-[6px]" aria-hidden>
            {ORDER.map((s, i) => (
              <span key={s} className={`h-[4px] flex-1 rounded-full transition-colors duration-300 ${i <= at ? "bg-brand-600" : "bg-line"}`} />
            ))}
          </div>
          <span className="shrink-0 text-[13px] text-muted">
            Step {at + 1} of {ORDER.length}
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
      {shown === "about" && user && (role !== "member" || upgrading ? <AboutAgency developer={role === "developer"} onDone={() => go("done")} /> : <AboutYou onDone={() => go("done")} />)}
      {shown === "done" && user && (user.role !== "member" ? <AgencySent next={next} /> : <Welcome next={next} />)}
    </AuthFrame>
  );
}

function AboutYou({ onDone }: { onDone: () => void }) {
  const [wants, setWants] = useState<string[]>([]);
  const [city, setCity] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        account.update({ wants, city: city || undefined });
        onDone();
      }}
    >
      <Title sub="So your dashboard starts with the right homes.">What are you looking for?</Title>
      <div className="mt-[20px]">
        <Chips label="What are you looking for?" options={WANTS} value={wants} onChange={(v) => setWants(toggle(wants, v))} />
      </div>
      <div className="mt-[22px] text-[13.5px] font-medium text-ink">Which city?</div>
      <TownSelect className="mt-[6px]" buttonClass={select} first="Any city" value={city} onChange={setCity} />
      <button className={`${bigBtn} mt-[24px]`}>Finish</button>
      <button type="button" onClick={onDone} className="mt-[6px] h-[44px] w-full rounded-[12px] text-[14.5px] font-medium text-ink/70 hover:text-ink">
        Skip for now
      </button>
    </form>
  );
}

/** The business behind the account: an agency, or a developer's company. */
function AboutAgency({ developer, onDone }: { developer?: boolean; onDone: () => void }) {
  const [f, setF] = useState({ name: "", city: "", office: "", areas: [] as string[], team: "Just me", photo: "", papers: [] as Paper[] });
  const [tried, setTried] = useState(false);
  const [photoBad, setPhotoBad] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const ok = { name: f.name.trim().length > 1, city: !!f.city, office: f.office.trim().length > 4 };
  const areas = f.city && !developer ? areasIn(f.city).map((a) => a.label as string).slice(0, 10) : [];

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!ok.name || !ok.city || !ok.office) return;
    const city = townName(f.city)!;
    const same = { name: f.name.trim(), city, office: f.office.trim(), photo: f.photo || undefined, papers: f.papers, verified: false };
    account.update(developer ? { role: "developer", city: f.city, company: same } : { role: "agent", city: f.city, agency: { ...same, areas: f.areas, team: f.team } });
    onDone();
  };
  return (
    <form noValidate onSubmit={submit}>
      <Title sub={developer ? "This is what buyers see on your projects." : "This is what buyers see on your listings."}>{developer ? "Your company" : "Your agency"}</Title>
      <div className="mt-[22px] space-y-[18px]">
        <div className="flex items-center gap-[14px]">
          <span className="relative grid size-[64px] shrink-0 place-items-center overflow-hidden rounded-[16px] bg-page text-ink/45 ring-1 ring-line">
            {f.photo ? <Image src={f.photo} alt="Your logo or photo" fill unoptimized className="object-cover" /> : <ImagePlus className="size-[22px]" strokeWidth={1.7} />}
          </span>
          <div className="min-w-0">
            <div className="text-[13.5px] font-medium text-ink">
              Logo or your photo <span className="font-normal text-muted">(optional)</span>
            </div>
            <button type="button" onClick={() => file.current?.click()} className="mt-[3px] text-[14px] font-semibold text-brand-600 hover:underline">
              {f.photo ? "Change" : "Choose a photo"}
            </button>
            {f.photo && (
              <button type="button" onClick={() => setF({ ...f, photo: "" })} className="ml-[14px] text-[14px] text-ink/70 hover:underline">
                Remove
              </button>
            )}
            {photoBad && <Problem>We can’t read that file. Please use JPG or PNG.</Problem>}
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
              setPhotoBad(false);
              try {
                const photo = await shrink(picked, 240);
                setF((now) => ({ ...now, photo }));
              } catch {
                setPhotoBad(true);
              }
            }}
          />
        </div>
        <Labelled label={developer ? "Company name" : "Agency name"} error={tried && !ok.name && `Enter your ${developer ? "company" : "agency"}’s name.`}>
          <input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="organization" aria-invalid={(tried && !ok.name) || undefined} className={field} />
        </Labelled>
        <div>
          <div className="text-[13.5px] font-medium text-ink">City</div>
          <TownSelect className="mt-[6px]" buttonClass={select} value={f.city} onChange={(city) => setF({ ...f, city, areas: [] })} />
          {tried && !ok.city && <Problem>Choose the city you work in.</Problem>}
        </div>
        <Labelled label="Office address" error={tried && !ok.office && "Enter your office address, so we can visit."}>
          <input value={f.office} onChange={(e) => setF({ ...f, office: e.target.value })} autoComplete="street-address" aria-invalid={(tried && !ok.office) || undefined} className={field} />
        </Labelled>
        {areas.length > 0 && (
          <div>
            <div className="mb-[8px] text-[13.5px] font-medium text-ink">
              Areas you cover <span className="font-normal text-muted">(optional)</span>
            </div>
            <Chips label="Areas you cover" options={areas} value={f.areas} onChange={(v) => setF({ ...f, areas: toggle(f.areas, v) })} />
          </div>
        )}
        {!developer && (
          <div>
            <div className="mb-[8px] text-[13.5px] font-medium text-ink">People in your team</div>
            <Chips label="People in your team" options={TEAM} value={[f.team]} onChange={(team) => setF({ ...f, team })} />
          </div>
        )}
        <div>
          <div className="text-[13.5px] font-medium text-ink">
            {developer ? "Company" : "Agency"} papers <span className="font-normal text-muted">(optional)</span>
          </div>
          <p className="mt-[2px] mb-[8px] text-[13px] text-muted">Our team checks you against these. Add them now and it goes faster.</p>
          <PapersPicker value={f.papers} onChange={(papers) => setF({ ...f, papers })} />
        </div>
      </div>
      <button className={`${bigBtn} mt-[24px]`}>Send for checking</button>
    </form>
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
