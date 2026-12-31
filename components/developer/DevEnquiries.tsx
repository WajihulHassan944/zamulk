"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { Fold, Inbox, Private, chip, useInbox, type Row } from "../dash/Inbox";
import { Initials, Nothing } from "../dash/kit";
import { Dropdown } from "../ui/Dropdown";
import { InBrowser } from "../ui/InBrowser";
import { Tabs } from "../ui/Tabs";
import { useAccount } from "@/lib/account";
import { LEAD_STATES, SAMPLE_COMPANY, developer, leadTalk, planFor, useDeveloper, type DevLead, type LeadState } from "@/lib/developer";
import { enquiry, useMarks } from "@/lib/enquiries";
import { say, useTalks, type Thread } from "@/lib/messages";
import { pkr } from "@/lib/projects";

/** People asking about the company's projects: talk to them, send a payment plan and book a unit. */
export function DevEnquiries() {
  return <InBrowser>{() => <Talks />}</InBrowser>;
}

function Talks() {
  const inbox = useInbox();
  const { projects, units, leads } = useDeveloper();
  const { user } = useAccount();
  const marks = useMarks();
  const talks = useTalks();
  const [now] = useState(() => Date.now());
  const [state, setState] = useState<LeadState | "All">("All");
  const company = user?.company?.name ?? SAMPLE_COMPANY.name;
  const rows: (Row & { l?: DevLead })[] = [
    ...leads
      .filter((l) => state === "All" || l.state === state)
      .map((l) => ({ id: l.id, l, title: l.name, sub: projects.find((p) => p.id === l.project)?.name ?? "", seed: leadTalk(l, now), t: { id: `dev-${l.id}`, buyer: l.name, seller: company, as: "Developer" as const, about: projects.find((p) => p.id === l.project)?.name ?? "" } })),
    // Written on the website to this company
    ...(state === "All" ? Object.values(talks) : []).filter((x) => x.t.id.startsWith("ask-") && x.t.seller === company).map(({ t }) => ({ id: t.id, title: t.buyer, sub: t.about, t })),
  ];
  const lead = (r: Row) => leads.find((l) => l.id === r.id);
  return (
    <Inbox
      title="Enquiries"
      sub="People asking about your projects."
      inbox={inbox}
      now={now}
      side="seller"
      rows={rows}
      filters={<Tabs className="mb-[16px]" label="Status" value={state} onChange={setState} options={(["All", ...LEAD_STATES] as const).map((s) => ({ value: s, label: s, n: s === "All" ? leads.length : leads.filter((l) => l.state === s).length }))} />}
      head={(r) => {
        const l = lead(r);
        return (
          <>
            <div className="flex flex-wrap items-center gap-[13px]">
              <Initials name={r.title} className="size-[50px] text-[16px]" />
              <span className="min-w-0 flex-1 basis-[150px]">
                <h2 className="text-[17px] leading-snug font-semibold text-ink">{r.title}</h2>
                <span className="block text-[13.5px] text-muted">{r.sub}</span>
              </span>
              {l && <Dropdown<LeadState> label={`Status of ${l.name}`} className="w-[148px]" align="right" value={l.state} onChange={(to) => developer.setLead(l.id, to)} options={LEAD_STATES.map((s) => ({ value: s, label: s }))} />}
            </div>
            {l && <p className="mt-[13px] text-[14px] text-ink">{l.wants}</p>}
          </>
        );
      }}
      quick={() => ["Yes, it is available.", "When can you visit the site?"]}
      onSent={(r) => lead(r)?.state === "New" && developer.setLead(r.id, "Contacted")}
      more={(r) => {
        const l = lead(r);
        return (
          <>
            {l && <Plan l={l} t={r.t} units={units.filter((u) => u.project === l.project)} project={projects.find((p) => p.id === l.project)} />}
            <Private id={r.id} mark={marks[r.id] ?? {}} now={now} />
          </>
        );
      }}
      empty={state === "All" ? <Nothing text="When someone asks about your projects, you talk to them here." href="/developer/projects" cta="Your projects" /> : <Nothing text={`Nobody is marked ${state.toLowerCase()}.`} />}
    />
  );
}

type Data = ReturnType<typeof useDeveloper>;
function Plan({ l, t, units, project }: { l: DevLead; t: Thread; units: Data["units"]; project?: Data["projects"][number] }) {
  const first = l.name.split(" ")[0];
  const kinds = project?.plans ?? [];
  // Start on the kind they named: "2 bed", "5 Marla"
  const said = l.wants.toLowerCase().match(/\d+(?= (bed|marla|kanal))/)?.[0];
  const [kind, setKind] = useState(() => (kinds.find((k) => said && k.unit.startsWith(said)) ?? kinds[0])?.unit ?? "");
  const [unit, setUnit] = useState("");
  const [sent, setSent] = useState("");
  const price = kinds.find((k) => k.unit === kind)?.price ?? 0;
  if (!project || !price) return null;
  const plan = planFor(project, price);
  const free = units.filter((u) => u.type === kind && u.state === "Available");
  const picked = free.find((u) => u.id === unit);
  const theirs = units.filter((u) => u.buyer === l.name);
  return (
    <Fold title="Payment plan and units" note={theirs.length ? `${first} has ${theirs.map((u) => u.no).join(", ")}` : `${free.length} free`}>
      <Tabs label="Kind of unit" value={kind} onChange={(k) => (setKind(k), setUnit(""))} options={kinds.map((k) => ({ value: k.unit, label: k.unit }))} />
      <dl className="mt-[16px] grid gap-[8px] @min-[420px]/detail:grid-cols-3 @min-[420px]/detail:gap-[12px]">
        {[["Price", pkr(price)], ["On booking", pkr(plan.down)], [`Then ${plan.months} months`, pkr(plan.monthly)]].map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-[12px] @min-[420px]/detail:block">
            <dt className="text-[13px] text-muted">{k}</dt>
            <dd className="mt-[2px] text-[14.5px] font-semibold text-ink">{v}</dd>
          </div>
        ))}
      </dl>
      <button
        type="button"
        disabled={sent === kind}
        onClick={() => {
          say(t, "seller", `${project.name}, ${kind}: ${pkr(price)}. ${pkr(plan.down)} on booking, then ${pkr(plan.monthly)} a month for ${plan.months} months. Keys: ${project.keys}.`);
          setSent(kind);
        }}
        className="mt-[16px] flex h-[42px] w-full items-center justify-center gap-[8px] rounded-[11px] border border-line text-[14px] font-medium text-ink transition hover:border-brand-400 disabled:text-verified-dark"
      >
        <Send className="size-[15px]" /> {sent === kind ? `Sent to ${first}` : `Send this plan to ${first}`}
      </button>
      <p className="mt-[18px] text-[14px] font-medium text-ink">Book a unit</p>
      {free.length ? (
        <>
          <div role="group" aria-label="Free units" className="mt-[9px] flex flex-wrap gap-[7px]">
            {free.map((u) => (
              <button key={u.id} type="button" aria-pressed={u.id === unit} onClick={() => setUnit(u.id)} className={u.id === unit ? `${chip} !border-brand-600 bg-brand-50 font-medium !text-brand-700` : chip}>
                {u.no}
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={!picked}
            onClick={() => {
              if (!picked) return;
              developer.setUnit(picked.id, "Booked", l.name);
              developer.setLead(l.id, "Booked");
              enquiry.change(l.id, {}, `${picked.no} booked`);
              setUnit("");
            }}
            className="btn-primary mt-[14px] h-[42px] w-full rounded-[11px] text-[14px] font-semibold disabled:opacity-50"
          >
            {picked ? `Book ${picked.no} for ${first}` : "Choose a unit"}
          </button>
        </>
      ) : (
        <p className="mt-[6px] text-[14px] text-muted">No {kind} is free right now.</p>
      )}
    </Fold>
  );
}
