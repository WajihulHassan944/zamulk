"use client";

import { useRef, useState } from "react";
import { Check, CloudUpload, Images, X } from "lucide-react";

/** Developers and agencies: send photos + a floor plan for our 3D team, or upload a finished model. */
export function ModelUpload() {
  const [tab, setTab] = useState<"photos" | "model">("photos");
  const [files, setFiles] = useState<File[]>([]);
  const [done, setDone] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const size = (b: number) => (b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.round(b / 1e3)} KB`);

  return (
    <div>
      <div className="mt-[14px] grid grid-cols-2 rounded-full bg-page p-[3px] text-[12.5px] font-semibold">
        {(
          [
            ["photos", "From photos"],
            ["model", "Upload 3D model"],
          ] as const
        ).map(([k, l]) => (
          <button key={k} onClick={() => (setTab(k), setFiles([]), setDone(false))} aria-pressed={tab === k} className={`h-[30px] rounded-full transition ${tab === k ? "bg-white text-ink shadow-[0_1px_3px_rgb(15_42_82/0.15)]" : "text-muted"}`}>
            {l}
          </button>
        ))}
      </div>
      {done ? (
        <div className="pop-in mt-[12px] flex gap-[8px] rounded-[12px] bg-[#e7f7ee] px-[12px] py-[10px] text-[13px] text-verified-dark">
          <Check className="mt-[1px] size-[15px] shrink-0" />
          <span>
            {tab === "photos" ? `Received ${files.length} files. Our 3D team builds the walkthrough within 48 hours and adds it to your project page.` : "Model received. It goes live on your project page after a quick quality check."}
          </span>
        </div>
      ) : (
        <>
          <p className="mt-[10px] text-[12.5px] leading-relaxed text-muted">
            {tab === "photos" ? "Send room photos and the floor plan (JPG, PNG or PDF). We model it for you, no 3D skills needed." : "Already have a model? Upload a .glb, .gltf, .obj or .usdz file and we’ll publish it."}
          </p>
          <button onClick={() => input.current?.click()} className="mt-[10px] flex h-[78px] w-full flex-col items-center justify-center gap-[4px] rounded-[12px] border-2 border-dashed border-brand-200 bg-brand-50/40 text-[13px] font-semibold text-brand-700 transition hover:border-brand-400">
            {tab === "photos" ? <Images className="size-[18px]" /> : <CloudUpload className="size-[18px]" />}
            {files.length ? `${files.length} file${files.length > 1 ? "s" : ""} chosen` : "Choose files"}
          </button>
          <input ref={input} type="file" multiple={tab === "photos"} accept={tab === "photos" ? "image/*,.pdf" : ".glb,.gltf,.obj,.usdz"} className="hidden" onChange={(e) => setFiles([...(e.target.files ?? [])])} />
          {files.length > 0 && (
            <ul className="mt-[8px] max-h-[86px] space-y-[3px] overflow-y-auto text-[12px] text-muted">
              {files.map((f, i) => (
                <li key={`${f.name}-${i}`} className="flex items-center gap-[6px]">
                  <span className="min-w-0 flex-1 truncate">{f.name}</span>
                  <span>{size(f.size)}</span>
                  <button onClick={() => setFiles(files.filter((_, j) => j !== i))} aria-label={`Remove ${f.name}`} className="text-muted hover:text-ink">
                    <X className="size-[12px]" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <button disabled={!files.length} onClick={() => setDone(true)} className="btn-primary mt-[10px] h-[40px] w-full rounded-[11px] text-[13.5px] font-semibold disabled:opacity-50">
            {tab === "photos" ? "Send to our 3D team" : "Publish model"}
          </button>
        </>
      )}
    </div>
  );
}
