"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { ExternalLink, ImagePlus, X } from "lucide-react";
import { AgencyWords, Pic } from "../agents/AgencyShow";
import { Card, PageTitle } from "../dash/kit";
import { ChangeNote } from "../ui/ChangeNote";
import { InBrowser } from "../ui/InBrowser";
import { PapersPicker } from "../ui/Papers";
import { useAccount, account, type Paper } from "@/lib/account";
import { changed, lastOf, pageFirst, pageOf, propose, useChanges, waitingOf, type Values } from "@/lib/changes";
import { shrink } from "@/lib/photo";
import { LANGS, SERVICES } from "@/lib/profile";

const input = "w-full rounded-[11px] border border-[#d6e0ec] bg-white px-[13px] text-[16px] text-ink outline-none placeholder:text-muted focus:border-brand-400 focus:ring-4 focus:ring-brand-400/15 sm:text-[14.5px]";
const flip = (all: string[], one: string) => (all.includes(one) ? all.filter((x) => x !== one) : [...all, one]);
const Part = ({ label, note, children }: { label: string; note?: string; children: ReactNode }) => (
  <div>
    <div className="mb-[7px] text-[14px] font-medium text-ink">
      {label} {note && <span className="font-normal text-muted">{note}</span>}
    </div>
    {children}
  </div>
);
const Chips = ({ all, value, onChange }: { all: string[]; value: string[]; onChange: (v: string[]) => void }) => (
  <div className="flex flex-wrap gap-[7px]">
    {all.map((x) => (
      <button key={x} type="button" aria-pressed={value.includes(x)} onClick={() => onChange(flip(value, x))} className={`h-[36px] rounded-full border px-[14px] text-[13.5px] transition ${value.includes(x) ? "border-brand-600 bg-brand-50 font-medium text-brand-700" : "border-line text-ink hover:border-brand-400"}`}>
        {x}
      </button>
    ))}
  </div>
);

/** The sample agency has a page on the site; an agency that signed up here is kept by its phone number. */
export const SAMPLE_PAGE = { key: "enclave-properties", name: "Enclave Properties", cover: "/img/office-1.jpg", href: "/agents/enclave-properties" };

const SAMPLE_PAPERS: Paper[] = [{ kind: "Registration or licence", name: "Registration.pdf" }, { kind: "Proof of office address", name: "Office rent agreement.pdf" }];

/** Where an agency makes its own page. Nothing reaches the site until the Zamulk team has checked it. */
export function AgencyPage() {
  const me = useAccount().user;
  // The form starts from what was approved, which only the browser knows
  return <InBrowser>{() => <Editor key={me?.phone ?? "sample"} />}</InBrowser>;
}

function Editor() {
  const { user } = useAccount();
  const own = user?.role === "agent" && user.agency ? user : null;
  const key = own?.phone ?? SAMPLE_PAGE.key;
  const name = own?.agency?.name ?? SAMPLE_PAGE.name;
  const all = useChanges();
  const live = pageOf(all, key, own?.agency && pageFirst(own.agency));
  const waiting = waitingOf(all, "page", key);
  const last = lastOf(all, "page", key);
  const [v, setV] = useState<Values>(() => ({ ...live, ...waiting?.next }));
  const [papers, setPapers] = useState<Paper[]>(own ? (own.agency?.papers ?? []) : SAMPLE_PAPERS);
  const [note, setNote] = useState<{ text: string; bad?: boolean } | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const [into, setInto] = useState<"cover" | "gallery">("cover");
  const s = (k: string) => (typeof v[k] === "string" ? (v[k] as string) : "");
  const l = (k: string) => (Array.isArray(v[k]) ? (v[k] as string[]) : []);
  const set = (next: Values) => (setV((was) => ({ ...was, ...next })), setNote(null));
  const from = waiting?.next ?? live;
  const dirty = changed({ was: { ...live, ...from }, next: v });
  const cover = s("cover") || SAMPLE_PAGE.cover;

  const addPhotos = async (files: FileList | null) => {
    try {
      const room = into === "cover" ? 1 : 8 - l("gallery").length;
      const next = await Promise.all([...(files ?? [])].slice(0, room).map((f) => shrink(f, into === "cover" ? 1100 : 700)));
      if (next.length) set(into === "cover" ? { cover: next[0] } : { gallery: [...l("gallery"), ...next] });
    } catch {
      setNote({ text: "We can’t read that file. Please use JPG or PNG.", bad: true });
    }
  };
  const pick = (where: "cover" | "gallery") => (setInto(where), file.current?.click());
  const send = () => {
    if (own?.agency) account.update({ agency: { ...own.agency, papers } });
    const kept = propose({ kind: "page", key, name, was: live, next: { ...v, about: s("about").trim(), hours: s("hours").trim() }, papers });
    setNote(kept ? { text: "Sent. We check it against your papers and it goes live after that." } : { text: "Those photos are too large to keep in this browser. Please use fewer.", bad: true });
  };

  return (
    <>
      <PageTitle title="Agency page" sub="What buyers see when they open your agency. Change anything; our team checks it before it goes live.">
        {!own && (
          <Link href={SAMPLE_PAGE.href} target="_blank" className="flex h-[42px] items-center gap-[8px] rounded-full bg-white px-[17px] text-[14px] font-medium text-ink ring-1 ring-line hover:ring-brand-400">
            See it on Zamulk <ExternalLink className="size-[15px]" />
          </Link>
        )}
      </PageTitle>
      <ChangeNote last={last} className="mb-[16px]" />
      <div className="grid grid-cols-1 items-start gap-[16px] lg:gap-[20px] xl:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
        <Card>
          <div className="space-y-[24px]">
            <Part label="Cover photo">
              <button type="button" onClick={() => pick("cover")} className="group relative block aspect-[16/7] w-full overflow-hidden rounded-[14px] bg-page">
                <Pic src={cover} alt="" sizes="700px" />
                <span className="absolute right-[10px] bottom-[10px] flex h-[36px] items-center gap-[7px] rounded-full bg-white px-[14px] text-[13.5px] font-medium text-ink shadow-soft">
                  <ImagePlus className="size-[16px]" /> Change
                </span>
              </button>
            </Part>
            <Part label="About your agency">
              <textarea value={s("about")} onChange={(e) => set({ about: e.target.value.slice(0, 500) })} rows={4} aria-label="About your agency" placeholder="Who you help, and where" className={`${input} resize-none py-[11px] leading-relaxed`} />
              <span className="mt-[3px] block text-right text-[12px] text-muted tabular-nums">{s("about").length}/500</span>
            </Part>
            <Part label="What you do">
              <Chips all={SERVICES} value={l("services")} onChange={(services) => set({ services })} />
            </Part>
            <div className="grid gap-[16px] sm:grid-cols-[1.6fr_1fr]">
              <Part label="Open hours">
                <input value={s("hours")} onChange={(e) => set({ hours: e.target.value.slice(0, 60) })} aria-label="Open hours" placeholder="Monday to Saturday, 10 AM to 8 PM" className={`${input} h-[44px]`} />
              </Part>
              <Part label="Working since">
                <input value={s("since")} onChange={(e) => set({ since: e.target.value.replace(/\D/g, "").slice(0, 4) })} inputMode="numeric" aria-label="Working since" placeholder="2015" className={`${input} h-[44px]`} />
              </Part>
            </div>
            <Part label="Languages">
              <Chips all={LANGS} value={l("langs")} onChange={(langs) => set({ langs })} />
            </Part>
            <Part label="Office photos" note="(4 or more look best)">
              <div className="grid grid-cols-3 gap-[9px] sm:grid-cols-4">
                {l("gallery").map((p, i) => (
                  <span key={i} className="relative aspect-[4/3] overflow-hidden rounded-[11px] bg-page">
                    <Pic src={p} alt={`Office photo ${i + 1}`} sizes="160px" />
                    <button type="button" onClick={() => set({ gallery: l("gallery").filter((_, k) => k !== i) })} aria-label={`Remove photo ${i + 1}`} className="absolute top-[5px] right-[5px] grid size-[26px] place-items-center rounded-full bg-white text-ink shadow-soft">
                      <X className="size-[14px]" />
                    </button>
                  </span>
                ))}
                {l("gallery").length < 8 && (
                  <button type="button" onClick={() => pick("gallery")} className="grid aspect-[4/3] place-content-center justify-items-center gap-[3px] rounded-[11px] border border-dashed border-brand-400 bg-brand-50/50 text-[13px] font-medium text-brand-700 hover:bg-brand-50">
                    <ImagePlus className="size-[19px]" /> Add
                  </button>
                )}
              </div>
            </Part>
            <Part label="Your papers" note="(only our team sees these)">
              <PapersPicker value={papers} onChange={(p) => (setPapers(p), setNote(null))} />
            </Part>
          </div>
          <input ref={file} type="file" accept="image/*" multiple={into === "gallery"} hidden onChange={(e) => (addPhotos(e.target.files), (e.target.value = ""))} />
          <button type="button" disabled={!dirty.length} onClick={send} className="btn-primary mt-[26px] h-[46px] w-full rounded-[12px] text-[15px] font-semibold disabled:opacity-50">
            Send for approval
          </button>
          <p role="status" className={`mt-[9px] min-h-[20px] text-center text-[13.5px] ${note?.bad ? "text-[#b42318]" : "text-verified-dark"}`}>
            {note?.text}
          </p>
        </Card>
        <div className="xl:sticky xl:top-[98px]">
          <p className="mb-[8px] text-[13.5px] font-medium text-muted">How it will look</p>
          <div className="overflow-hidden rounded-[20px] bg-white ring-1 ring-line/80">
            <div className="relative aspect-[16/7] bg-page">
              <Pic src={cover} alt="" sizes="600px" />
            </div>
            <div className="p-[20px]">
              <h2 className="font-display mb-[10px] text-[24px] leading-tight font-bold text-ink">{name}</h2>
              <AgencyWords v={v} name={name} />
              {!s("about") && !l("services").length && <p className="text-[14px] text-muted">Start with a line or two about your agency.</p>}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
