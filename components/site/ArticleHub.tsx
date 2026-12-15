import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BarChart3, Clock3, Flame, Home, Play, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { HelpBand, PageHero, SectionHead, Wrap } from "./kit";
import { MotionRoot } from "../Motion";
import { delay } from "../motion-utils";
import { ARTICLES, KIND_META, type Article, type ArticleKind, articlePath } from "@/lib/content";

const PULSE = [
  [Wallet, "Price per Marla, Islamabad", "PKR 14.2 Lac", "+9% a year", true],
  [Home, "10 Marla rent, Lahore", "PKR 95k / mo", "+12% a year", true],
  [Clock3, "Days on market, Rawalpindi", "41 days", "6 days faster", true],
  [TrendingDown, "Plots, Karachi outskirts", "PKR 6.8 Lac", "−3% a quarter", false],
] as const;

/** Splits "Property guides" into title "Property" + blue accent "guides". */
function splitTitle(t: string) {
  const w = t.split(" ");
  return w.length > 1 ? { title: w.slice(0, -1).join(" "), accent: w[w.length - 1] } : { title: t, accent: undefined };
}

/** One hub for guides, news, reports and videos; each kind keeps the original zamulk.com URL. */
export function ArticleHub({ kind }: { kind?: ArticleKind }) {
  const meta = kind ? KIND_META[kind] : { title: "Insights & guides", sub: "Guides, news, market reports and videos to help you make better property decisions.", label: "All" };
  const items = ARTICLES.filter((a) => !kind || a.kind === kind);
  const [lead, ...rest] = items;
  const kinds = Object.entries(KIND_META) as [ArticleKind, (typeof KIND_META)[ArticleKind]][];
  const tabs: [string, string, number][] = [["All", "/blog", ARTICLES.length], ...kinds.map(([k, m]) => [m.label, m.path, ARTICLES.filter((a) => a.kind === k).length] as [string, string, number])];
  const topics = [...new Set(ARTICLES.flatMap((a) => a.tags))].slice(0, 6);
  const side = kind ? [] : rest.slice(0, 4);
  const head = splitTitle(meta.title);

  return (
    <main className="pb-[30px]">
      <PageHero compact crumbs={kind ? [["Insights", "/blog"], [meta.label]] : [["Insights"]]} eyebrow={kind ? "Zamulk insights" : "Updated weekly"} title={head.title} accent={head.accent} sub={meta.sub}>
        {!kind && (
          <div className="flex flex-wrap items-center gap-[8px]">
            <span className="flex items-center gap-[6px] text-[12.5px] font-semibold text-muted">
              <Flame className="size-[14px] text-[#f97316]" /> Trending
            </span>
            {topics.map((t) => (
              <span key={t} className="rounded-full border border-brand-200 bg-white/80 px-[11px] py-[4px] text-[12.5px] font-semibold text-ink backdrop-blur">
                {t}
              </span>
            ))}
          </div>
        )}
      </PageHero>

      <div className="sticky top-[62px] z-30 border-b border-line bg-white/92 backdrop-blur lg:top-[76px] xl:top-[88px]">
        <Wrap className="swipe-row flex gap-[8px] overflow-x-auto py-[10px]">
          {tabs.map(([l, h, n]) => {
            const on = kind ? KIND_META[kind].label === l : l === "All";
            return (
              <Link key={l} href={h} aria-current={on ? "page" : undefined} className={`flex h-[36px] shrink-0 items-center gap-[7px] rounded-full border px-[15px] text-[13.5px] font-semibold transition ${on ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-white text-ink hover:border-brand-300"}`}>
                {l}
                <span className={`rounded-full px-[6px] text-[11.5px] ${on ? "bg-white/20" : "bg-page text-muted"}`}>{n}</span>
              </Link>
            );
          })}
        </Wrap>
      </div>

      {lead && (
        <Wrap className="mt-[26px]">
          <div className={`grid grid-cols-1 gap-[16px] ${side.length ? "lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]" : ""}`}>
            <Link href={articlePath(lead)} className="group relative block min-h-[340px] overflow-hidden rounded-[20px] shadow-[0_18px_40px_-24px_rgb(15_27_45/0.5)] lg:min-h-[420px]" data-reveal>
              <Image src={lead.img} alt={lead.title} fill priority sizes="(min-width:1024px) 60vw, 100vw" className="object-cover transition duration-700 group-hover:scale-[1.04]" />
              <span className="absolute inset-0 bg-[linear-gradient(180deg,rgb(8_26_58/0)_30%,rgb(8_26_58/0.88)_100%)]" />
              {lead.kind === "video" && <PlayBadge big />}
              <span className="absolute inset-x-0 bottom-0 p-[20px] text-white sm:p-[28px]">
                <span className="block w-fit rounded-full bg-white/18 px-[10px] py-[3px] text-[11.5px] font-bold backdrop-blur">{KIND_META[lead.kind].label} · Top story</span>
                <span className="font-display mt-[10px] block max-w-[620px] text-[22px] leading-tight font-extrabold lg:text-[28px]">{lead.title}</span>
                <span className="mt-[6px] block max-w-[560px] text-[14px] leading-relaxed text-white/80">{lead.excerpt}</span>
                <span className="mt-[12px] flex items-center gap-[10px] text-[12.5px] text-white/75">
                  <span>{lead.date}</span>
                  <span className="size-[3px] rounded-full bg-white/60" />
                  <span>{lead.read}</span>
                  <span className="ml-auto flex items-center gap-[6px] text-[13.5px] font-semibold text-white">
                    {lead.kind === "video" ? "Watch" : "Read"} <ArrowRight className="size-[15px] transition group-hover:translate-x-[3px]" />
                  </span>
                </span>
              </span>
            </Link>

            {side.length > 0 && (
              <div className="card flex flex-col p-[16px] sm:p-[18px]" data-reveal style={delay(80)}>
                <div className="flex items-center justify-between">
                  <span className="font-display flex items-center gap-[10px] text-[17px] font-extrabold text-ink">
                    <span className="h-[3px] w-[18px] rounded-full bg-brand-500" /> Latest
                  </span>
                  <span className="text-[12px] text-muted">{ARTICLES.length} stories</span>
                </div>
                <ol className="mt-[6px] flex flex-1 flex-col">
                  {side.map((a, i) => (
                    <li key={a.slug} className="flex-1 border-t border-line first:border-t-0">
                      <Link href={articlePath(a)} className="group flex h-full items-center gap-[12px] py-[11px]">
                        <span className="relative size-[74px] shrink-0 overflow-hidden rounded-[12px]">
                          <Image src={a.img} alt="" fill sizes="74px" className="object-cover transition duration-500 group-hover:scale-105" />
                          {a.kind === "video" && (
                            <span className="absolute inset-0 grid place-items-center bg-black/25">
                              <Play className="size-[16px] text-white" fill="currentColor" />
                            </span>
                          )}
                        </span>
                        <span className="min-w-0">
                          <span className="text-[11.5px] font-bold text-brand-700">
                            0{i + 1} · {KIND_META[a.kind].label}
                          </span>
                          <span className="mt-[2px] line-clamp-2 block text-[14px] leading-snug font-semibold text-ink group-hover:text-brand-700">{a.title}</span>
                          <span className="mt-[2px] block text-[12px] text-muted">
                            {a.date} · {a.read}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </Wrap>
      )}

      {kind ? (
        <Wrap className="mt-[18px]">
          <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-3">
            {rest.map((a, i) => (
              <ArticleCard key={a.slug} a={a} i={i} />
            ))}
          </div>
        </Wrap>
      ) : (
        <>
          <Wrap className="mt-[40px]">
            <SectionHead
              title="Market pulse"
              action={
                <Link href="/real-estate-reports" className="flex items-center gap-[6px] text-[14px] font-semibold text-brand-600 hover:underline">
                  All reports <ArrowRight className="size-[15px]" />
                </Link>
              }
            />
            <div className="mt-[14px] grid grid-cols-1 gap-[12px] sm:grid-cols-2 xl:grid-cols-4">
              {PULSE.map(([I, l, v, ch, up], i) => (
                <div key={l} className="card flex items-center gap-[12px] p-[16px]" data-reveal style={delay(i * 50)}>
                  <span className="grid size-[44px] shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600">
                    <I className="size-[20px]" strokeWidth={1.8} />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[12.5px] text-muted">{l}</span>
                    <span className="font-display block text-[19px] font-extrabold text-ink tabular-nums">{v}</span>
                    <span className={`flex items-center gap-[4px] text-[12px] font-semibold ${up ? "text-verified" : "text-[#d4542d]"}`}>
                      {up ? <TrendingUp className="size-[13px]" /> : <TrendingDown className="size-[13px]" />} {ch}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </Wrap>

          {kinds.map(([k, m]) => {
            // guides and news already fill the top story and "Latest"; give reports and videos their own rows
            const shownAbove = new Set([lead?.slug, ...side.map((x) => x.slug)]);
            const list = ARTICLES.filter((a) => a.kind === k && !shownAbove.has(a.slug)).slice(0, 3);
            if (!list.length) return null;
            return (
              <Wrap key={k} className="mt-[40px]">
                <SectionHead
                  title={m.title}
                  action={
                    <Link href={m.path} className="flex items-center gap-[6px] text-[14px] font-semibold text-brand-600 hover:underline">
                      See all <ArrowRight className="size-[15px]" />
                    </Link>
                  }
                />
                {k === "report" ? (
                  <div className="mt-[14px] grid grid-cols-1 gap-[14px] lg:grid-cols-2">
                    {list.map((a, i) => (
                      <ReportCard key={a.slug} a={a} i={i} />
                    ))}
                  </div>
                ) : (
                  <div className="mt-[14px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-3">
                    {list.map((a, i) => (
                      <ArticleCard key={a.slug} a={a} i={i} />
                    ))}
                  </div>
                )}
              </Wrap>
            );
          })}
        </>
      )}
      <HelpBand title="Want market updates on WhatsApp?" sub="A short weekly note on prices, launches and policy changes. No spam, unsubscribe anytime." />
      <MotionRoot />
    </main>
  );
}

export function ArticleCard({ a, i = 0 }: { a: Article; i?: number }) {
  return (
    <Link href={articlePath(a)} className="card hover-lift group flex flex-col overflow-hidden" data-reveal style={delay(i * 60)}>
      <span className="relative block aspect-[16/10] overflow-hidden">
        <Image src={a.img} alt={a.title} fill sizes="(min-width:1280px) 420px, (min-width:640px) 45vw, 92vw" className="object-cover transition duration-700 group-hover:scale-[1.04]" />
        {a.kind === "video" && <PlayBadge />}
        {a.kind === "video" && <span className="absolute right-[10px] bottom-[10px] rounded-[6px] bg-black/65 px-[7px] py-[2px] text-[11.5px] font-semibold text-white">{a.read}</span>}
      </span>
      <span className="flex flex-1 flex-col p-[16px]">
        <KindPill a={a} />
        <span className="mt-[8px] text-[15.5px] leading-snug font-bold text-ink group-hover:text-brand-700">{a.title}</span>
        <span className="mt-[4px] line-clamp-2 text-[13.5px] text-muted">{a.excerpt}</span>
        <span className="mt-auto">
          <Meta a={a} />
        </span>
      </span>
    </Link>
  );
}

function ReportCard({ a, i }: { a: Article; i: number }) {
  return (
    <Link href={articlePath(a)} className="card hover-lift group grid grid-cols-[120px_minmax(0,1fr)] overflow-hidden sm:grid-cols-[200px_minmax(0,1fr)]" data-reveal style={delay(i * 60)}>
      <span className="relative block min-h-[150px] overflow-hidden">
        <Image src={a.img} alt="" fill sizes="200px" className="object-cover transition duration-700 group-hover:scale-[1.05]" />
      </span>
      <span className="flex flex-col p-[16px]">
        <span className="flex w-fit items-center gap-[6px] rounded-full bg-brand-50 px-[10px] py-[3px] text-[11.5px] font-bold text-brand-700">
          <BarChart3 className="size-[12px]" /> Report
        </span>
        <span className="mt-[8px] text-[15.5px] leading-snug font-bold text-ink group-hover:text-brand-700">{a.title}</span>
        <span className="mt-[4px] line-clamp-2 text-[13.5px] text-muted">{a.excerpt}</span>
        <span className="mt-auto flex items-center gap-[6px] pt-[10px] text-[13px] font-semibold text-brand-600">
          Read the report <ArrowRight className="size-[14px] transition group-hover:translate-x-[3px]" />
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
