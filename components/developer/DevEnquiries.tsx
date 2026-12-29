"use client";

import Image from "next/image";
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Back, Figures, Find, Note, Remind, TwoPane, chip, soft, useInbox } from "../dash/Inbox";
import { Card, Initials, Nothing, PageTitle, Status } from "../dash/kit";
import { Dropdown } from "../ui/Dropdown";
import { Tabs } from "../ui/Tabs";
import { LEAD_STATES, developer, planFor, useDeveloper, type DevLead, type LeadState } from "@/lib/developer";
import { enquiry, isoDay, useMarks, whenSaid, type Mark } from "@/lib/enquiries";
import { pkr } from "@/lib/projects";

/** People asking about the company's projects, with the plan to send them and the units still free. */
export function DevEnquiries() {
  const { box, open, go, back } = useInbox();
  const { projects, units, leads } = useDeveloper();
  const marks = useMarks();
  const [now] = useState(() => Date.now());
  const [text, setText] = useState("");
  const [state, setState] = useState<LeadState | "All">("All");
  const [only, setOnly] = useState("");
  const nameOf = (l: DevLead) => projects.find((p) => p.id === l.project)?.name ?? "";
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const count = (s: LeadState) => leads.filter((l) => l.state === s).length;
  const list = leads.filter((l) => (state === "All" || l.state === state) && (!only || l.project === only) && words.every((w) => `${l.name} ${l.wants} ${nameOf(l)}`.toLowerCase().includes(w)));
  const l = leads.find((x) => x.id === open) ?? list[0];
  const today = isoDay(new Date(now));
  return (
    <div ref={box} className="@container/page">
      <div className={open ? "@max-[859px]/page:hidden" : ""}>
        <PageTitle title="Enquiries" sub="People asking about your projects." />
      </div>
      <Figures hide={!!open} items={[[count("New"), "to answer"], [count("Visiting"), "coming to visit"], [count("Booked"), "booked a unit"], [leads.filter((x) => (marks[x.id]?.follow ?? "9") <= today).length, "to follow up today"]]} />
      <TwoPane
        open={!!open}
        list={
          <Card>
            <div className="grid grid-cols-[minmax(0,1fr)_150px] gap-[8px]">
              <Find value={text} onChange={setText} hint="Name or unit" />
              <Dropdown label="Project" value={only} onChange={setOnly} align="right" options={[{ value: "", label: "All projects" }, ...projects.map((p) => ({ value: p.id, label: p.name }))]} />
            </div>
            <Tabs className="mt-[12px] [&_button]:h-[34px] [&_button]:px-[12px] [&_button]:text-[13px]" label="Status" value={state} onChange={setState} options={(["All", ...LEAD_STATES] as const).map((s) => ({ value: s, label: s, n: s === "All" ? leads.length : count(s) }))} />
            {list.length ? (
              <ul className="mt-[12px] space-y-[4px]">
                {list.map((x) => (
                  <li key={x.id} className={`relative -mx-[8px] flex gap-[12px] rounded-[14px] p-[10px] transition hover:bg-page ${x.id === l?.id ? "@min-[860px]/page:bg-brand-50" : ""}`}>
                    <Initials name={x.name} className="size-[42px] text-[14px]" />
                    <button type="button" onClick={() => go({ open: x.id })} aria-current={x.id === l?.id || undefined} className="min-w-0 flex-1 text-left after:absolute after:inset-0 after:rounded-[14px]">
                      <span className="flex items-baseline justify-between gap-[8px]">
                        <span className="truncate text-[14.5px] font-semibold text-ink">{x.name}</span>
                        <span className="shrink-0 text-[12.5px] text-muted">{x.ago}</span>
                      </span>
                      <span className="block truncate text-[13px] text-muted">{x.wants}</span>
                      <span className="mt-[6px] flex items-center gap-[8px]">
                        <Status>{x.state}</Status>
                        <span className="truncate text-[12.5px] text-muted">{nameOf(x)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <Nothing text="Nobody like that." />
            )}
          </Card>
        }
      >
        {l && <Opened key={l.id} l={l} mark={marks[l.id] ?? {}} now={now} back={back} units={units.filter((u) => u.project === l.project)} project={projects.find((p) => p.id === l.project)} />}
      </TwoPane>
    </div>
  );
}

type Data = ReturnType<typeof useDeveloper>;
function Opened({ l, mark, now, back, units, project }: { l: DevLead; mark: Mark; now: number; back: () => void; units: Data["units"]; project?: Data["projects"][number] }) {
  const first = l.name.split(" ")[0];
  const kinds = project?.plans ?? [];
  // Start on the kind they named: "2 bed", "5 Marla"
  const said = l.wants.toLowerCase().match(/\d+(?= (bed|marla|kanal))/)?.[0];
  const [kind, setKind] = useState(() => (kinds.find((k) => said && k.unit.startsWith(said)) ?? kinds[0])?.unit ?? "");
  const [unit, setUnit] = useState("");
  const [copied, setCopied] = useState(false);
  const price = kinds.find((k) => k.unit === kind)?.price ?? 0;
  const plan = project && planFor(project, price);
  const free = units.filter((u) => u.type === kind && u.state === "Available");
  const picked = free.find((u) => u.id === unit);
  const theirs = units.filter((u) => u.buyer === l.name);
  const move = (to: LeadState) => (developer.setLead(l.id, to), enquiry.change(l.id, {}, `Marked as ${to.toLowerCase()}`));
  const copy = async () => {
    if (!project || !plan) return;
    await navigator.clipboard.writeText(`${project.name}, ${kind}: ${pkr(price)}. ${pkr(plan.down)} on booking, then ${pkr(plan.monthly)} a month for ${plan.months} months. Keys: ${project.keys}.`).catch(() => {});
    setCopied(true);
    enquiry.change(l.id, {}, `Copied the ${kind} plan`);
    setTimeout(() => setCopied(false), 2200);
  };
  return (
    <>
      <Back onClick={back} />
      <div className="space-y-[16px] lg:space-y-[20px]">
        <Card>
          <div className="flex flex-wrap items-center gap-[14px]">
            <Initials name={l.name} className="size-[54px] text-[17px]" />
            <span className="min-w-0 flex-1 basis-[160px]">
              <h2 className="text-[19px] leading-snug font-semibold text-ink">{l.name}</h2>
              <span className="block text-[13.5px] text-muted">
                {l.from}, {l.ago.toLowerCase()}
              </span>
            </span>
            <Dropdown<LeadState> label={`Status of ${l.name}`} className="w-[148px]" align="right" value={l.state} onChange={move} options={LEAD_STATES.map((s) => ({ value: s, label: s }))} />
          </div>
          <p className="mt-[16px] rounded-[14px] bg-page px-[16px] py-[13px] text-[15px] text-ink">{l.wants}</p>
        </Card>
        <div className="grid grid-cols-1 items-start gap-[16px] lg:gap-[20px] @min-[660px]/detail:grid-cols-[1.35fr_1fr]">
          <div className="min-w-0 space-y-[16px] lg:space-y-[20px]">
            {project && plan && (
              <Card title="Payment plan">
                <div className="flex items-center gap-[12px]">
                  <span className="relative h-[56px] w-[76px] shrink-0 overflow-hidden rounded-[10px] bg-page">
                    <Image src={project.img} alt="" fill sizes="76px" unoptimized={project.img.startsWith("data:")} className="object-cover" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[14.5px] font-semibold text-ink">{project.name}</span>
                    <span className="block truncate text-[13px] text-muted">Keys: {project.keys}</span>
                  </span>
                </div>
                <Tabs className="mt-[14px]" label="Kind of unit" value={kind} onChange={(k) => (setKind(k), setUnit(""))} options={kinds.map((k) => ({ value: k.unit, label: k.unit }))} />
                <dl className="mt-[16px] grid gap-[8px] @min-[420px]/detail:grid-cols-3 @min-[420px]/detail:gap-[12px] border-t border-line pt-[14px]">
                  {[["Price", pkr(price)], ["On booking", pkr(plan.down)], [`Then ${plan.months} months`, pkr(plan.monthly)]].map(([k, v]) => (
                    <div key={k} className="flex items-baseline justify-between gap-[12px] @min-[420px]/detail:block">
                      <dt className="text-[13px] text-muted">{k}</dt>
                      <dd className="mt-[2px] text-[14.5px] font-semibold text-ink">{v}</dd>
                    </div>
                  ))}
                </dl>
                <button type="button" onClick={copy} className={`${soft} mt-[16px] w-full`}>
                  {copied ? <Check className="size-[16px] text-verified" /> : <Copy className="size-[15px]" />} {copied ? "Copied, paste it in WhatsApp" : `Copy this plan for ${first}`}
                </button>
              </Card>
            )}
            <Card title="Book a unit" note={`${free.length} free`}>
              {theirs.length > 0 && (
                <p className="mb-[12px] text-[14px] text-ink">
                  {first} has {theirs.map((u) => u.no).join(", ")}.
                </p>
              )}
              {free.length ? (
                <>
                  <div role="group" aria-label="Free units" className="flex flex-wrap gap-[7px]">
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
                <p className="text-[14px] text-muted">No {kind} is free right now.</p>
              )}
            </Card>
          </div>
          <div className="min-w-0 space-y-[16px] lg:space-y-[20px]">
            <Remind id={l.id} mark={mark} now={now} />
            <Note id={l.id} mark={mark} />
            <Card title="History">
              <ol className="space-y-[12px]">
                {(mark.log ?? []).map((x) => (
                  <li key={x.at + x.text} className="text-[14px] leading-snug text-ink">
                    {x.text}
                    <span className="block text-[12.5px] text-muted">{whenSaid(x.at, now)}</span>
                  </li>
                ))}
                <li className="text-[14px] leading-snug text-ink">
                  {l.name} asked{l.from === "Call" ? " by phone" : l.from === "WhatsApp" ? " on WhatsApp" : " on the website"}
                  <span className="block text-[12.5px] text-muted">{l.ago}</span>
                </li>
              </ol>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
