"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Phone, Send, ShieldAlert } from "lucide-react";
import { SafeNote } from "./SafeNote";
import { whenSaid } from "@/lib/enquiries";
import { report, say, talkOf, useTalks, worry, type Message, type Side, type Thread } from "@/lib/messages";

const WARN = {
  money: "Never pay a token or advance before you have seen the original papers.",
  leaving: "Once you leave Zamulk messages, we have no record to help you with.",
};

/** One conversation: the messages, a few ready lines, and a box to write in. */
export function Chat({ t, seed, side, now, quick = [], tools, onSent, tall }: { t: Thread; seed?: Message[]; side: Side; now: number; /** lines to start from */ quick?: string[]; tools?: ReactNode; onSent?: (text: string) => void; tall?: boolean }) {
  const talks = useTalks();
  const all = talkOf(talks, t.id, seed);
  const [text, setText] = useState("");
  const list = useRef<HTMLOListElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const other = side === "buyer" ? t.seller : side === "seller" ? t.buyer : "both of them";
  const warn = worry(text);
  useEffect(() => {
    const el = list.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [all.length]);
  const send = () => {
    const said = text.trim();
    if (!said) return;
    say(t, side, said);
    setText("");
    onSent?.(said);
  };
  return (
    <div>
      {side !== "zamulk" && <SafeNote />}
      <ol ref={list} aria-live="polite" aria-label="Messages" tabIndex={0} className={`mt-[14px] space-y-[12px] overflow-y-auto overscroll-contain outline-none ${tall ? "max-h-[min(460px,52vh)]" : "max-h-[300px]"}`}>
        {!all.length && <li className="py-[18px] text-center text-[14px] text-muted">Say hello to {other}, or tap a question below.</li>}
        {all.map((m, n) => {
          const mine = m.from === side;
          if (m.via === "call")
            return (
              <li key={n} className="flex items-center justify-center gap-[7px] text-[12.5px] text-muted">
                <Phone className="size-[13px]" /> {m.text}, {whenSaid(m.at, now)}
              </li>
            );
          const who = m.from === "zamulk" ? "Zamulk team" : side === "zamulk" ? (m.from === "buyer" ? t.buyer : t.seller) : "";
          // The admin sees the buyer on the left and the seller on the right
          const right = side === "zamulk" ? m.from !== "buyer" : mine;
          const risk = !mine && worry(m.text);
          return (
            <li key={n} className={`flex flex-col ${right ? "items-end" : "items-start"}`}>
              {who && <span className="mb-[3px] text-[12px] font-medium text-ink/70">{who}</span>}
              <span className={`max-w-[86%] rounded-[16px] px-[14px] py-[9px] text-[14px] leading-snug break-words whitespace-pre-line ${m.from === "zamulk" ? "bg-[#eef7f1] text-ink" : right ? "rounded-br-[5px] bg-brand-600 text-white" : "rounded-bl-[5px] bg-page text-ink"}`}>{m.text}</span>
              {risk && (
                <span className="mt-[5px] flex max-w-[86%] items-start gap-[6px] text-[12.5px] leading-snug text-[#8a5300]">
                  <ShieldAlert className="mt-[1px] size-[14px] shrink-0" /> {WARN[risk]}
                </span>
              )}
              <span className="mt-[4px] text-[12px] text-muted">
                {whenSaid(m.at, now)}
                {m.via && `, on ${m.via}`}
              </span>
            </li>
          );
        })}
      </ol>
      {(quick.length > 0 || tools) && (
        <div className="mt-[14px] flex flex-wrap gap-[7px]">
          {quick.map((q) => (
            <button key={q} type="button" onClick={() => (setText(q), box.current?.focus())} className="min-h-[34px] rounded-full border border-line px-[13px] py-[5px] text-left text-[13px] text-ink transition hover:border-brand-400 hover:text-brand-700">
              {q.trim()}
            </button>
          ))}
          {tools}
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="mt-[10px] flex items-end gap-[8px]"
      >
        <textarea
          ref={box}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
            e.preventDefault();
            send();
          }}
          rows={1}
          aria-label={`Message to ${other}`}
          placeholder={side === "zamulk" ? "Write as the Zamulk team" : `Message ${other}`}
          className="field-sizing-content max-h-[120px] min-h-[46px] w-full resize-none rounded-[13px] border border-[#d9e1ec] bg-white px-[14px] py-[11px] text-[16px] leading-[1.45] text-ink outline-none placeholder:text-muted focus:border-brand-400 focus:ring-4 focus:ring-brand-400/15 sm:text-[14.5px]"
        />
        <button aria-label="Send" disabled={!text.trim()} className="btn-primary flex h-[46px] shrink-0 items-center gap-[7px] rounded-[13px] px-[16px] text-[14px] font-semibold disabled:opacity-50">
          <Send className="size-[16px]" /> <span className="max-sm:sr-only">Send</span>
        </button>
      </form>
      {warn && side !== "zamulk" && (
        <p role="status" className="mt-[8px] flex items-start gap-[6px] text-[13px] leading-snug text-[#8a5300]">
          <ShieldAlert className="mt-[2px] size-[14px] shrink-0" /> {WARN[warn]}
        </p>
      )}
      {side !== "zamulk" && all.length > 0 && !talks[t.id]?.reported && (
        <button type="button" onClick={() => report(t)} className="mt-[10px] text-[12.5px] text-muted hover:text-ink hover:underline">
          Something feels wrong? Report this conversation
        </button>
      )}
    </div>
  );
}
