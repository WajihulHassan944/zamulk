"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Check, FileText, Upload } from "lucide-react";
import { PhotoViewer } from "./Photos";
import { PAPERS, type Paper } from "@/lib/account";
import { shrink } from "@/lib/photo";

/** The papers an agency or company is checked against. A photo keeps a small copy; a PDF keeps its name. */
export function PapersPicker({ value, onChange, kinds = PAPERS }: { value: Paper[]; onChange: (p: Paper[]) => void; /** which papers to ask for */ kinds?: readonly string[] }) {
  const file = useRef<HTMLInputElement>(null);
  const [kind, setKind] = useState<string>(kinds[0]);
  const [bad, setBad] = useState(false);
  const add = async (f?: File) => {
    if (!f) return;
    setBad(false);
    const pdf = f.type === "application/pdf";
    const img = pdf ? undefined : await shrink(f, 700).catch(() => "");
    if (img === "") return setBad(true);
    onChange([...value.filter((p) => p.kind !== kind), { kind, name: f.name.slice(0, 60), img }]);
  };
  return (
    <div>
      <ul className="divide-y divide-line rounded-[12px] border border-[#d6e0ec]">
        {kinds.map((k) => {
          const got = value.find((p) => p.kind === k);
          return (
            <li key={k} className="flex items-center gap-[11px] px-[13px] py-[10px]">
              <span className={`grid size-[34px] shrink-0 place-items-center rounded-[10px] ${got ? "bg-[#e7f7ee] text-verified-dark" : "bg-page text-ink/60"}`}>{got ? <Check className="size-[17px]" strokeWidth={2.4} /> : <FileText className="size-[17px]" strokeWidth={1.8} />}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] text-ink">{k}</span>
                {got && <span className="block truncate text-[12.5px] text-muted">{got.name}</span>}
              </span>
              <button type="button" onClick={() => (setKind(k), file.current?.click())} aria-label={`${got ? "Change" : "Add"} ${k}`} className="flex shrink-0 items-center gap-[6px] text-[13.5px] font-semibold text-brand-600 hover:underline">
                {!got && <Upload className="size-[14px]" />} {got ? "Change" : "Add"}
              </button>
            </li>
          );
        })}
      </ul>
      <input ref={file} type="file" accept="image/*,application/pdf" hidden onChange={(e) => (add(e.target.files?.[0]), (e.target.value = ""))} />
      {bad && <p role="alert" className="mt-[6px] text-[13px] text-[#b42318]">We can’t read that file. Please use a photo or a PDF.</p>}
    </div>
  );
}

/** The papers someone sent, for the team to look at. A photo opens large. */
export function PaperList({ papers = [] }: { papers?: Paper[] }) {
  const [open, setOpen] = useState<Paper | null>(null);
  if (!papers.length) return <p className="text-[14px] text-muted">No papers sent yet.</p>;
  return (
    <>
      <ul className="grid gap-[8px] sm:grid-cols-2">
        {papers.map((p) => {
          const inside = (
            <>
              <span className="relative grid size-[44px] shrink-0 place-items-center overflow-hidden rounded-[9px] bg-page text-ink/60">{p.img ? <Image src={p.img} alt="" fill sizes="44px" unoptimized className="object-cover" /> : <FileText className="size-[19px]" strokeWidth={1.8} />}</span>
              <span className="min-w-0 text-left">
                <span className="block text-[14px] text-ink">{p.kind}</span>
                <span className="block truncate text-[12.5px] text-muted">{p.name}</span>
              </span>
            </>
          );
          const box = "flex w-full items-center gap-[11px] rounded-[12px] border border-line p-[9px]";
          return <li key={p.kind}>{p.img ? <button type="button" onClick={() => setOpen(p)} className={`${box} transition hover:border-brand-400`}>{inside}</button> : <span className={box}>{inside}</span>}</li>;
        })}
      </ul>
      {open?.img && <PhotoViewer photos={[open.img]} title={open.kind} onClose={() => setOpen(null)} />}
    </>
  );
}
