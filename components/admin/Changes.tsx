"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { Pic } from "../agents/AgencyShow";
import { Card, Nothing, PageTitle, Pills, Status } from "../dash/kit";
import { PaperList } from "../ui/Papers";
import { LABELS, WHAT, changed, isPhoto, settle, useChanges, type Change, type Values } from "@/lib/changes";

const WHY = ["It does not match the papers", "The photos are not clear", "Please add the missing paper", "Phone number in the text"];
const day = (at: number) => new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

function Value({ v, field }: { v: Values[string]; field: string }) {
  const all = Array.isArray(v) ? v : v ? [v] : [];
  if (!all.length) return <span className="text-muted">Nothing yet</span>;
  if (isPhoto(field))
    return (
      <span className="flex flex-wrap gap-[7px]">
        {all.map((p, i) => (
          <span key={i} className="relative block h-[70px] w-[104px] overflow-hidden rounded-[10px] bg-page">
            <Pic src={p} alt={`${LABELS[field]} ${i + 1}`} sizes="104px" />
          </span>
        ))}
      </span>
    );
  return <span className="whitespace-pre-line">{all.join(", ")}</span>;
}

/** What approved agencies and developers want to change. Each shows the old and the new next to the papers. */
export function AdminChanges() {
  const all = useChanges();
  const [tab, setTab] = useState<Change["status"]>("Waiting");
  const list = all.filter((c) => c.status === tab);
  return (
    <>
      <PageTitle title="Changes to approve" sub="Compare each change with the papers. The site shows the old details until you approve.">
        <Pills label="Status" value={tab} options={["Waiting", "Approved", "Refused"] as const} onChange={setTab} />
      </PageTitle>
      {list.length ? (
        <div className="space-y-[16px] lg:space-y-[20px]">
          {list.map((c) => (
            <One key={c.id} c={c} />
          ))}
        </div>
      ) : (
        <Card>
          <Nothing text={tab === "Waiting" ? "Nothing is waiting. New changes appear here." : `Nothing ${tab.toLowerCase()} yet.`} />
        </Card>
      )}
    </>
  );
}

function One({ c }: { c: Change }) {
  const [refusing, setRefusing] = useState(false);
  const [why, setWhy] = useState("");
  const fields = changed(c);
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-[10px]">
        <span>
          <h2 className="text-[17px] font-semibold text-ink">{c.name}</h2>
          <span className="text-[13.5px] text-muted">
            {WHAT[c.kind]}, sent {day(c.at)}
          </span>
        </span>
        <Status>{c.status === "Refused" ? "Rejected" : c.status}</Status>
      </div>
      <ul className="mt-[14px]">
        {fields.map((k) => (
          <li key={k} className="grid gap-x-[18px] gap-y-[6px] border-t border-line py-[13px] text-[14px] text-ink sm:grid-cols-[130px_minmax(0,1fr)_18px_minmax(0,1fr)]">
            <span className="text-muted">{LABELS[k] ?? k}</span>
            <span className="min-w-0 text-ink/65">
              <Value v={c.was[k]} field={k} />
            </span>
            <ArrowRight aria-label="changes to" className="mt-[2px] size-[17px] text-muted max-sm:rotate-90" />
            <span className="min-w-0 font-medium">
              <Value v={c.next[k]} field={k} />
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-[4px] border-t border-line pt-[14px]">
        <p className="mb-[8px] text-[14px] font-medium text-ink">Their papers</p>
        <PaperList papers={c.papers} />
      </div>
      {c.status === "Waiting" &&
        (refusing ? (
          <div className="mt-[16px]">
            <p className="text-[14px] font-medium text-ink">Why not?</p>
            <div className="mt-[8px] flex flex-wrap gap-[7px]">
              {WHY.map((w) => (
                <button key={w} type="button" aria-pressed={why === w} onClick={() => setWhy(w)} className={`min-h-[36px] rounded-full border px-[14px] text-[13.5px] transition ${why === w ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-line text-ink hover:border-brand-400"}`}>
                  {w}
                </button>
              ))}
            </div>
            <input value={why} onChange={(e) => setWhy(e.target.value)} aria-label="Reason" placeholder="Or write the reason" className="mt-[10px] h-[44px] w-full rounded-[11px] border border-[#d6e0ec] px-[13px] text-[16px] text-ink outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-400/15 sm:text-[14.5px]" />
            <div className="mt-[12px] flex gap-[8px]">
              <button type="button" disabled={!why.trim()} onClick={() => settle(c.id, false, why.trim())} className="h-[42px] rounded-[11px] bg-[#b42318] px-[18px] text-[14px] font-semibold text-white disabled:opacity-50">
                Refuse and tell them
              </button>
              <button type="button" onClick={() => setRefusing(false)} className="h-[42px] px-[14px] text-[14px] text-ink hover:underline">
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-[16px] flex flex-wrap gap-[8px]">
            <button type="button" onClick={() => settle(c.id, true)} className="btn-primary flex h-[42px] items-center gap-[7px] rounded-[11px] px-[20px] text-[14px] font-semibold">
              <Check className="size-[16px]" /> Approve
            </button>
            <button type="button" onClick={() => setRefusing(true)} className="h-[42px] rounded-[11px] border border-line px-[18px] text-[14px] font-medium text-ink hover:border-brand-400">
              Refuse
            </button>
          </div>
        ))}
      {c.why && <p className="mt-[14px] text-[14px] text-ink">Reason given: {c.why}</p>}
    </Card>
  );
}
