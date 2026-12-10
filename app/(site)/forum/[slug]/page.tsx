import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BadgeCheck, CheckCircle2, Eye, MessageCircle } from "lucide-react";
import { ReplyBox, Vote } from "@/components/site/Forum";
import { Crumbs, HelpBand, Wrap } from "@/components/site/kit";
import { MotionRoot } from "@/components/Motion";
import { THREADS, getThread } from "@/lib/content";

type P = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return THREADS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const t = getThread((await params).slug);
  if (!t) return {};
  return { title: t.title, description: t.body.slice(0, 155), alternates: { canonical: `/forum/${t.slug}` } };
}

export default function Page({ params }: P) {
  return (
    <Suspense fallback={<div className="h-[60vh] animate-pulse bg-page" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: P) {
  const t = getThread((await params).slug);
  if (!t) notFound();
  const more = THREADS.filter((x) => x.slug !== t.slug).slice(0, 4);
  return (
    <main className="pb-[30px]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "QAPage",
            mainEntity: {
              "@type": "Question",
              name: t.title,
              text: t.body,
              answerCount: t.answers.length,
              ...(t.answers[0] && { acceptedAnswer: { "@type": "Answer", text: t.answers[0].text, upvoteCount: t.answers[0].votes } }),
            },
          }).replace(/</g, "\u003c"),
        }}
      />
      <Wrap className="pt-[22px]">
        <Crumbs items={[["Forum", "/forum"], [t.cat]]} />
        <div className="mt-[18px] grid grid-cols-1 gap-[22px] lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0">
            <div className="card p-[18px] sm:p-[24px]">
              <div className="flex flex-wrap items-center gap-[8px] text-[12.5px]">
                <span className="rounded-full bg-brand-50 px-[10px] py-[3px] font-bold text-brand-700">{t.cat}</span>
                {t.solved && (
                  <span className="flex items-center gap-[4px] font-semibold text-verified-dark">
                    <CheckCircle2 className="size-[14px]" /> Answered
                  </span>
                )}
                <span className="text-muted">
                  {t.author} · {t.city} · {t.ago}
                </span>
              </div>
              <h1 className="font-display mt-[10px] text-[24px] leading-tight font-extrabold text-ink sm:text-[30px]">{t.title}</h1>
              <p className="mt-[10px] text-[15.5px] leading-relaxed text-[#2f3c50]">{t.body}</p>
              <div className="mt-[14px] flex gap-[16px] text-[13px] text-muted">
                <span className="flex items-center gap-[5px]">
                  <MessageCircle className="size-[14px]" /> {t.replies} answers
                </span>
                <span className="flex items-center gap-[5px]">
                  <Eye className="size-[14px]" /> {t.views.toLocaleString("en-PK")} views
                </span>
              </div>
            </div>

            <h2 className="mt-[24px] text-[17px] font-bold text-ink">{t.answers.length} top answers</h2>
            <div className="mt-[12px] space-y-[12px]">
              {t.answers.map((a, i) => (
                <div key={a.who} className={`card flex gap-[14px] p-[16px] ${i === 0 && t.solved ? "ring-2 ring-verified/40" : ""}`}>
                  <Vote n={a.votes} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-[8px] text-[13px]">
                      <span className="font-bold text-ink">{a.who}</span>
                      <span className="flex items-center gap-[4px] text-[12px] font-semibold text-brand-700">
                        <BadgeCheck className="size-[13px]" /> {a.role}
                      </span>
                      <span className="text-[12px] text-muted">{a.ago}</span>
                      {i === 0 && t.solved && <span className="rounded-full bg-[#e7f7ee] px-[8px] py-[2px] text-[11.5px] font-bold text-verified-dark">Best answer</span>}
                    </div>
                    <p className="mt-[6px] text-[15px] leading-relaxed text-[#2f3c50]">{a.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="card mt-[18px] p-[16px]">
              <div className="mb-[10px] text-[15px] font-bold text-ink">Your answer</div>
              <ReplyBox />
            </div>
          </div>
          <aside>
            <div className="card p-[16px] lg:sticky lg:top-[110px]">
              <div className="text-[14.5px] font-bold text-ink">More discussions</div>
              <ul className="mt-[10px] space-y-[12px]">
                {more.map((m) => (
                  <li key={m.slug}>
                    <Link href={`/forum/${m.slug}`} className="block text-[13.5px] leading-snug font-semibold text-ink hover:text-brand-600">
                      {m.title}
                    </Link>
                    <span className="text-[12px] text-muted">
                      {m.replies} answers · {m.cat}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </Wrap>
      <HelpBand />
      <MotionRoot />
    </main>
  );
}
