import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock3, Play } from "lucide-react";
import { HelpBand, PageHero, Wrap } from "./kit";
import { MotionRoot } from "../Motion";
import { delay } from "../motion-utils";
import { ARTICLES, KIND_META, type Article, type ArticleKind } from "@/lib/content";

/** One hub for guides, news, reports and videos; each kind keeps the original zamulk.com URL. */
export function ArticleHub({ kind }: { kind?: ArticleKind }) {
  const meta = kind ? KIND_META[kind] : { title: "Insights & guides", sub: "Guides, news, market reports and videos to help you make better property decisions.", label: "All" };
  const items = ARTICLES.filter((a) => !kind || a.kind === kind);
  const [lead, ...rest] = items;
  const tabs: [string, string][] = [["All", "/blog"], ...(Object.entries(KIND_META) as [ArticleKind, (typeof KIND_META)[ArticleKind]][]).map(([, m]) => [m.label, m.path] as [string, string])];

  return (
    <main className="pb-[30px]">
      <PageHero compact crumbs={kind ? [["Insights", "/blog"], [meta.label]] : [["Insights"]]} eyebrow="Zamulk insights" title={meta.title} sub={meta.sub} />
      <div className="sticky top-[62px] z-30 border-b border-line bg-white/92 backdrop-blur lg:top-[76px] xl:top-[88px]">
        <Wrap className="swipe-row flex gap-[8px] overflow-x-auto py-[10px]">
          {tabs.map(([l, h]) => {
            const on = kind ? KIND_META[kind].label === l : l === "All";
            return (
              <Link key={l} href={h} aria-current={on ? "page" : undefined} className={`flex h-[36px] shrink-0 items-center rounded-full border px-[15px] text-[13.5px] font-semibold transition ${on ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-white text-ink hover:border-brand-300"}`}>
                {l}
              </Link>
            );
          })}
        </Wrap>
      </div>

      {lead && (
        <Wrap className="mt-[28px]">
          <Link href={`/blog/${lead.slug}`} className="card hover-lift group grid grid-cols-1 overflow-hidden md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]" data-reveal>
            <span className="relative block aspect-[16/10] overflow-hidden md:aspect-auto md:min-h-[320px]">
              <Image src={lead.img} alt={lead.title} fill priority sizes="(min-width:768px) 55vw, 100vw" className="object-cover transition duration-700 group-hover:scale-[1.04]" />
              {lead.kind === "video" && <PlayBadge big />}
            </span>
            <span className="flex flex-col justify-center p-[20px] sm:p-[28px]">
              <KindPill a={lead} />
              <span className="font-display mt-[10px] text-[22px] leading-tight font-extrabold text-ink group-hover:text-brand-700 lg:text-[28px]">{lead.title}</span>
              <span className="mt-[8px] text-[14.5px] leading-relaxed text-muted">{lead.excerpt}</span>
              <Meta a={lead} />
              <span className="mt-[16px] flex items-center gap-[6px] text-[14px] font-semibold text-brand-600">
                {lead.kind === "video" ? "Watch now" : "Read more"} <ArrowRight className="size-[15px] transition group-hover:translate-x-[3px]" />
              </span>
            </span>
          </Link>
        </Wrap>
      )}

      <Wrap className="mt-[18px]">
        <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-3">
          {rest.map((a, i) => (
            <ArticleCard key={a.slug} a={a} i={i} />
          ))}
        </div>
      </Wrap>
      <HelpBand title="Want market updates on WhatsApp?" sub="A short weekly note on prices, launches and policy changes. No spam, unsubscribe anytime." />
      <MotionRoot />
    </main>
  );
}

export function ArticleCard({ a, i = 0 }: { a: Article; i?: number }) {
  return (
    <Link href={`/blog/${a.slug}`} className="card hover-lift group flex flex-col overflow-hidden" data-reveal style={delay(i * 60)}>
      <span className="relative block aspect-[16/10] overflow-hidden">
        <Image src={a.img} alt={a.title} fill sizes="(min-width:1280px) 420px, (min-width:640px) 45vw, 92vw" className="object-cover transition duration-700 group-hover:scale-[1.04]" />
        {a.kind === "video" && <PlayBadge />}
      </span>
      <span className="flex flex-1 flex-col p-[16px]">
        <KindPill a={a} />
        <span className="mt-[8px] text-[16.5px] leading-snug font-bold text-ink group-hover:text-brand-700">{a.title}</span>
        <span className="mt-[4px] line-clamp-2 text-[13.5px] text-muted">{a.excerpt}</span>
        <span className="mt-auto">
          <Meta a={a} />
        </span>
      </span>
    </Link>
  );
}

function KindPill({ a }: { a: Article }) {
  return <span className="w-fit rounded-full bg-brand-50 px-[10px] py-[3px] text-[11.5px] font-bold text-brand-700">{KIND_META[a.kind].label}</span>;
}

function Meta({ a }: { a: Article }) {
  return (
    <span className="mt-[12px] flex items-center gap-[10px] text-[12.5px] text-muted">
      <span>{a.date}</span>
      <span className="size-[3px] rounded-full bg-muted/60" />
      <span className="flex items-center gap-[4px]">
        {a.kind === "video" ? <Play className="size-[12px]" /> : <Clock3 className="size-[12px]" />} {a.read}
      </span>
    </span>
  );
}

function PlayBadge({ big }: { big?: boolean }) {
  return (
    <span className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle,rgb(6_20_45/0.25),transparent_70%)]">
      <span className={`grid place-items-center rounded-full bg-white/92 text-brand-600 shadow-[0_10px_30px_-8px_rgb(0_0_0/0.5)] backdrop-blur transition group-hover:scale-110 ${big ? "size-[72px]" : "size-[52px]"}`}>
        <Play className={big ? "ml-[4px] size-[28px]" : "ml-[3px] size-[20px]"} fill="currentColor" />
      </span>
    </span>
  );
}
