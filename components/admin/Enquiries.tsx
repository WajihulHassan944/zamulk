"use client";

import Link from "next/link";
import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { mark, useMarks } from "./data";
import { Inbox, Private, soft, useInbox, type Row } from "../dash/Inbox";
import { Nothing, SampleNote, Status } from "../dash/kit";
import { InBrowser } from "../ui/InBrowser";
import { Tabs } from "../ui/Tabs";
import { EXAMPLES } from "@/lib/account";
import { LEADS, leadTalk } from "@/lib/desk";
import { SAMPLE_COMPANY, leadTalk as devTalk, useDeveloper } from "@/lib/developer";
import { PEOPLE, personTalk, useMarks as useNotes } from "@/lib/enquiries";
import { useTalks, worry, type Message, type Thread } from "@/lib/messages";

const SHOW = ["All", "To look at", "Agents", "Developers", "Owners", "Not answered", "Sorted"] as const;
type Show = (typeof SHOW)[number];
const IS: Record<Show, string> = { All: "", "To look at": "", Agents: "Agency", Developers: "Developer", Owners: "Owner", "Not answered": "", Sorted: "" };
/** An example of what the team steps in for. */
const FLAGGED: { t: Thread; hours: number; said: [Message["from"], string][] } = {
  t: { id: "flag-sample-check", buyer: "Rabia Anwar", seller: "A private seller", as: "Owner", about: "5 Marla plot, Citi Housing Faisalabad", img: "/img/px/plot-3.webp" },
  hours: 3,
  said: [["buyer", "Is the plot still available? I would like to see the papers."], ["seller", "Yes, but many people want it. Send a token of 50,000 on Easypaisa today and I will hold it for you."], ["buyer", "Can I see the papers first?"]],
};

/** Every conversation on the site: buyers with agents, developers and owners. The team can read them and step in. */
export function AdminEnquiries() {
  return <InBrowser>{() => <Talks />}</InBrowser>;
}

function Talks() {
  const inbox = useInbox();
  const talks = useTalks();
  const marks = useMarks();
  const notes = useNotes();
  const { leads, projects } = useDeveloper();
  const [now] = useState(() => Date.now());
  const [show, setShow] = useState<Show>("All");

  const made: Row[] = [
    { id: FLAGGED.t.id, title: "", sub: "", t: FLAGGED.t, seed: FLAGGED.said.map(([from, text], i) => ({ from, text, at: now - FLAGGED.hours * 3.6e6 + i * 6 * 60_000 })) },
    ...LEADS.map((l): Row => ({ id: `lead-${l.id}`, title: "", sub: "", seed: leadTalk(l, now), t: { id: `lead-${l.id}`, buyer: l.name, seller: "Enclave Properties", as: "Agency", about: l.need } })),
    ...leads.map((l): Row => ({ id: `dev-${l.id}`, title: "", sub: "", seed: devTalk(l, now), t: { id: `dev-${l.id}`, buyer: l.name, seller: SAMPLE_COMPANY.name, as: "Developer", about: projects.find((p) => p.id === l.project)?.name ?? l.wants } })),
    ...PEOPLE.map((p): Row => ({ id: `person-${p.id}`, title: "", sub: "", seed: personTalk(p, now), t: { id: `person-${p.id}`, buyer: p.name, seller: "The owner", as: "Owner", about: EXAMPLES[p.home].title, img: EXAMPLES[p.home].img } })),
  ];
  const known = new Set(made.map((r) => r.id));
  const all = [...Object.values(talks).filter((x) => !known.has(x.t.id)).map((x): Row => ({ id: x.t.id, title: "", sub: "", t: x.t })), ...made].map((r) => {
    const said = [...(r.seed ?? []), ...(talks[r.id]?.msgs ?? [])];
    const why = talks[r.id]?.reported ? "Reported by one of them" : said.some((m) => m.from !== "zamulk" && worry(m.text) === "money") ? "Someone asked for money" : "";
    const sorted = marks[`enquiry:${r.id}`] === "Done";
    return { ...r, title: r.t.buyer, sub: `To ${r.t.seller.replace(/^(The|A) /, (x) => x.toLowerCase())}. ${r.t.about}`, why: sorted ? "" : why, open: !said.some((m) => m.from === "seller"), sorted, closed: sorted ? "Sorted by the team" : undefined };
  });
  const fits = (r: (typeof all)[number], s: Show) => (s === "All" ? true : s === "To look at" ? !!r.why : s === "Not answered" ? r.open && !r.sorted : s === "Sorted" ? r.sorted : r.t.as === IS[s]);
  const rows = all.filter((r) => fits(r, show));
  const of = (r: Row) => all.find((x) => x.id === r.id)!;
  return (
    <>
      <Inbox
        title="Enquiries"
        sub="Every conversation between buyers and agents, developers or owners. Read it, and reply if someone needs help."
        inbox={inbox}
        now={now}
        side="zamulk"
        rows={rows}
        filters={<Tabs className="mb-[16px]" label="Show" value={show} onChange={setShow} options={SHOW.map((s) => ({ value: s, label: s, n: all.filter((r) => fits(r, s)).length }))} />}
        head={(r) => {
          const x = of(r);
          return (
            <>
              <div className="flex flex-wrap items-start justify-between gap-[12px]">
                <div className="min-w-0">
                  <h2 className="text-[17px] leading-snug font-semibold text-ink">{r.t.about}</h2>
                  {r.t.href && (
                    <Link href={r.t.href} target="_blank" className="mt-[2px] inline-flex items-center gap-[5px] text-[13.5px] font-medium text-brand-600 hover:underline">
                      See it on Zamulk <ExternalLink className="size-[13px]" />
                    </Link>
                  )}
                </div>
                <button type="button" onClick={() => mark(`enquiry:${r.id}`, x.sorted ? "New" : "Done")} className={soft}>
                  {x.sorted ? "Open again" : "Mark as sorted"}
                </button>
              </div>
              <dl className="mt-[12px] grid gap-[10px] text-[14px] sm:grid-cols-2">
                <div>
                  <dt className="text-[13px] text-muted">Asking</dt>
                  <dd className="text-ink">{r.t.buyer}</dd>
                </div>
                <div>
                  <dt className="text-[13px] text-muted">{r.t.as === "Zamulk" ? "Answered by" : r.t.as}</dt>
                  <dd className="text-ink">{r.t.seller}</dd>
                </div>
              </dl>
              {x.why && <p className="mt-[12px] rounded-[12px] bg-[#fdf0ef] px-[14px] py-[10px] text-[13.5px] text-[#8f1f16]">{x.why}. Read it, then warn or block the person if needed.</p>}
              {!x.why && x.open && !x.sorted && (
                <p className="mt-[12px] flex items-center gap-[9px] text-[13.5px] text-ink">
                  <Status>Waiting</Status> The {r.t.as.toLowerCase()} has not answered yet.
                </p>
              )}
            </>
          );
        }}
        quick={(r) => (of(r).why ? ["Please do not send any money before our team has seen the papers.", "We are checking this seller. Please wait for us."] : [`${r.t.seller.split(" ")[0]}, please answer this buyer today.`, "Zamulk here. Can we help with anything?"])}
        more={(r) => <Private id={`admin-${r.id}`} mark={notes[`admin-${r.id}`] ?? {}} now={now} />}
        empty={<Nothing text={show === "To look at" ? "Nothing to look at. Reported conversations appear here." : "Nothing here right now."} />}
      />
      <SampleNote />
    </>
  );
}
