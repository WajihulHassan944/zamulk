"use client";

import Link from "next/link";
import { CheckCircle2, ChevronUp, Eye, MessageCircle, PenSquare, Search, Send } from "lucide-react";
import { useState } from "react";
import { FORUM_CATS, THREADS } from "@/lib/content";

export function ForumBoard() {
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [asking, setAsking] = useState(false);
  const [posted, setPosted] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const shown = THREADS.filter((t) => (cat === "All" || t.cat === cat) && (!q || (t.title + t.body).toLowerCase().includes(q.toLowerCase())));

  return (
    <div className="grid grid-cols-1 gap-[18px] lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0">
        <div className="flex flex-col gap-[10px] sm:flex-row">
          <label className="auth-input flex h-[48px] flex-1 items-center gap-[10px] px-[14px]">
            <Search className="size-[17px] text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search discussions" className="min-w-0 flex-1 bg-transparent text-[14.5px] outline-none" />
          </label>
          <button onClick={() => setAsking((a) => !a)} className="btn-primary flex h-[48px] items-center justify-center gap-[8px] rounded-[12px] px-[18px] text-[14.5px] font-semibold">
            <PenSquare className="size-[16px]" /> Ask a question
          </button>
        </div>

        <div className={`collapse-row ${asking ? "is-open" : ""}`}>
          <div className="min-h-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!draft.trim()) return;
                setPosted(draft.trim());
                setDraft("");
                setAsking(false);
              }}
              className="card mt-[12px] p-[16px]"
            >
              <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={3} placeholder="What would you like to ask? Be specific: city, society, budget…" className="auth-input block h-auto w-full resize-none px-[14px] py-[12px]" />
              <div className="mt-[10px] flex flex-wrap items-center justify-between gap-[10px]">
                <span className="text-[12.5px] text-muted">Verified agents and lawyers usually answer within a few hours.</span>
                <button className="btn-primary flex h-[40px] items-center gap-[6px] rounded-[10px] px-[14px] text-[13.5px] font-semibold">
                  <Send className="size-[14px]" /> Post
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="swipe-row mt-[14px] flex gap-[8px] overflow-x-auto">
          {["All", ...FORUM_CATS].map((c) => (
            <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c} className={`h-[36px] shrink-0 rounded-full border px-[14px] text-[13px] font-semibold transition ${cat === c ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-white text-ink hover:border-brand-300"}`}>
              {c}
            </button>
          ))}
        </div>

        <div className="mt-[14px] divide-y divide-line overflow-hidden rounded-[18px] border border-line bg-white">
          {posted && (
            <div className="pop-in bg-[#f2fbf6] px-[16px] py-[14px]">
              <div className="flex items-center gap-[8px] text-[12.5px] font-semibold text-verified-dark">
                <CheckCircle2 className="size-[15px]" /> Posted just now · waiting for answers
              </div>
              <div className="mt-[4px] text-[15px] font-bold text-ink">{posted}</div>
            </div>
          )}
          {shown.map((t) => (
            <Link key={t.slug} href={`/forum/${t.slug}`} className="group grid grid-cols-[minmax(0,1fr)_auto] gap-[12px] px-[16px] py-[14px] transition hover:bg-[#f8fbff]">
              <span className="min-w-0">
                <span className="flex flex-wrap items-center gap-[8px] text-[12px]">
                  <span className="rounded-full bg-brand-50 px-[9px] py-[2px] font-bold text-brand-700">{t.cat}</span>
                  {t.solved && (
                    <span className="flex items-center gap-[4px] font-semibold text-verified-dark">
                      <CheckCircle2 className="size-[13px]" /> Answered
                    </span>
                  )}
                  <span className="text-muted">
                    {t.author} · {t.city} · {t.ago}
                  </span>
                </span>
                <span className="mt-[5px] block text-[15.5px] leading-snug font-bold text-ink group-hover:text-brand-700">{t.title}</span>
              </span>
              <span className="flex flex-col items-end justify-center gap-[4px] text-[12.5px] text-muted tabular-nums">
                <span className="flex items-center gap-[5px] font-semibold text-ink">
                  <MessageCircle className="size-[14px] text-brand-600" /> {t.replies}
                </span>
                <span className="flex items-center gap-[5px]">
                  <Eye className="size-[14px]" /> {t.views.toLocaleString("en-PK")}
                </span>
              </span>
            </Link>
          ))}
          {shown.length === 0 && !posted && <p className="px-[16px] py-[28px] text-center text-[14px] text-muted">No discussions yet. Be the first to ask.</p>}
        </div>
      </div>

      <aside className="space-y-[14px]">
        <div className="card p-[16px]">
          <div className="text-[14.5px] font-bold text-ink">Community guidelines</div>
          <ul className="mt-[8px] space-y-[6px] text-[13px] text-[#3d4b60]">
            <li>Be kind and specific.</li>
            <li>No phone numbers or ads in posts.</li>
            <li>Agents: share advice, not listings.</li>
            <li>Legal answers are guidance, not legal advice.</li>
          </ul>
        </div>
        <div className="card p-[16px]">
          <div className="text-[14.5px] font-bold text-ink">Top contributors</div>
          <ul className="mt-[10px] space-y-[10px] text-[13.5px]">
            {[
              ["Ali Raza", "Verified agent", 312],
              ["Adv. Farah Siddiqui", "Property lawyer", 241],
              ["Zamulk Research", "Market data", 198],
              ["Sara Khan", "Verified agent", 176],
            ].map(([n, r, pts]) => (
              <li key={n as string} className="flex items-center gap-[10px]">
                <span className="grid size-[32px] place-items-center rounded-full bg-brand-50 text-[12px] font-bold text-brand-700">
                  {(n as string)
                    .split(" ")
                    .map((w) => w[0])
                    .slice(0, 2)
                    .join("")}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-ink">{n as string}</span>
                  <span className="block text-[12px] text-muted">{r as string}</span>
                </span>
                <span className="text-[12px] font-bold text-brand-700">{pts as number}</span>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}

export function Vote({ n }: { n: number }) {
  const [on, setOn] = useState(false);
  return (
    <button onClick={() => setOn(!on)} aria-pressed={on} aria-label="Helpful" className={`flex h-[52px] w-[44px] shrink-0 flex-col items-center justify-center rounded-[12px] border text-[13px] font-bold tabular-nums transition ${on ? "border-brand-600 bg-brand-50 text-brand-700" : "border-line bg-white text-ink hover:border-brand-300"}`}>
      <ChevronUp className="size-[17px]" />
      {n + (on ? 1 : 0)}
    </button>
  );
}

export function ReplyBox() {
  const [v, setV] = useState("");
  const [done, setDone] = useState(false);
  if (done)
    return (
      <div className="pop-in flex items-center gap-[8px] rounded-[14px] bg-[#f2fbf6] p-[14px] text-[14px] font-semibold text-verified-dark">
        <CheckCircle2 className="size-[17px]" /> Thanks! Your answer is live.
      </div>
    );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (v.trim()) setDone(true);
      }}
    >
      <textarea value={v} onChange={(e) => setV(e.target.value)} rows={4} placeholder="Share what you know…" className="auth-input block h-auto w-full resize-none px-[14px] py-[12px]" />
      <button className="btn-primary mt-[10px] flex h-[44px] items-center gap-[8px] rounded-[11px] px-[18px] text-[14px] font-semibold">
        <Send className="size-[15px]" /> Post answer
      </button>
    </form>
  );
}
