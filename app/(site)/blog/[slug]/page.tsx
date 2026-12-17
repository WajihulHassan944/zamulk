import type { Metadata } from "next";
import Image from "next/image";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Calculator, Clock3, Play, Search } from "lucide-react";
import { ArticleCard } from "@/components/site/ArticleHub";
import { Crumbs, HelpBand, SectionHead, Wrap } from "@/components/site/kit";
import { WhatsAppIcon, FacebookIcon, LinkedInIcon } from "@/components/icons";
import { MotionRoot } from "@/components/Motion";
import { ARTICLES, KIND_META, getArticle, articlePath } from "@/lib/content";
import { SITE_NAME, SITE_URL } from "@/lib/site";

type P = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: articlePath(a).slice(6) }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const a = getArticle((await params).slug);
  if (!a) return {};
  return {
    title: a.title,
    description: a.excerpt,
    alternates: { canonical: articlePath(a) },
    openGraph: { type: "article", title: a.title, description: a.excerpt, siteName: SITE_NAME, locale: "en_PK", url: articlePath(a), images: [{ url: a.img, width: 1200, height: 750, alt: a.title }] },
  };
}

export default function Page({ params }: P) {
  return (
    <Suspense fallback={<div className="h-[70vh] animate-pulse bg-page" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: P) {
  const { slug } = await params;
  const a = getArticle(slug);
  // bare slugs from the redesign forward to the original /blog/{slug}-{id}
  if (a && articlePath(a) !== `/blog/${slug}`) permanentRedirect(articlePath(a));
  if (!a) notFound();
  const meta = KIND_META[a.kind];
  const url = `${SITE_URL}/blog/${a.slug}`;
  const related = ARTICLES.filter((x) => x.slug !== a.slug && (x.kind === a.kind || x.tags.some((t) => a.tags.includes(t)))).slice(0, 3);
  const share = [
    [WhatsAppIcon, "WhatsApp", `https://wa.me/?text=${encodeURIComponent(`${a.title} ${url}`)}`, "hover:bg-[#25d366]"],
    [FacebookIcon, "Facebook", `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, "hover:bg-[#1877f2]"],
    [LinkedInIcon, "LinkedIn", `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, "hover:bg-[#0a66c2]"],
  ] as const;
  const anchor = (h: string) => h.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const toc = a.body.filter((b) => b.h).map((b) => b.h!);
  // a call to action that fits the story: owners → assessment, everyone else → search
  const cta = a.tags.some((t) => /sell|owner|landlord|rent/i.test(t))
    ? { I: Calculator, t: "What is your property worth?", d: "Get a free, market-based price assessment in under a minute.", href: "/property-assessment", b: "Free assessment" }
    : { I: Search, t: "Looking for a property?", d: "Every listing on Zamulk is verified and re-confirmed by the agent.", href: "/properties/buy", b: "Search verified listings" };
  const mid = Math.min(2, a.body.length - 1);

  return (
    <main className="pb-[30px]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": a.kind === "news" ? "NewsArticle" : "Article",
            headline: a.title,
            description: a.excerpt,
            image: `${SITE_URL}${a.img}`,
            datePublished: new Date(a.date).toISOString().slice(0, 10),
            author: { "@type": "Organization", name: a.author },
            publisher: { "@type": "Organization", name: SITE_NAME, logo: { "@type": "ImageObject", url: `${SITE_URL}/brand/zamulk-logo.png` } },
          }).replace(/</g, "\\u003c"),
        }}
      />
      <article>
        <div className="bg-[linear-gradient(180deg,#eaf3fe_0%,#ffffff_100%)] pb-[6px]">
        <Wrap narrow className="pt-[22px]">
          <div className="lg:mx-auto lg:max-w-[750px]">
          <Crumbs items={[["Insights", "/blog"], [meta.label, meta.path], [a.title.length > 40 ? a.title.slice(0, 40) + "…" : a.title]]} />
          <div className="hero-rise mt-[18px] w-fit rounded-full bg-brand-50 px-[11px] py-[4px] text-[12px] font-bold text-brand-700">{meta.label}</div>
          <h1 className="font-display mt-[10px] max-w-[860px] text-[28px] leading-[1.12] font-extrabold text-ink sm:text-[34px] xl:text-[40px]">
            <span className="mask-line">
              <span>{a.title}</span>
            </span>
          </h1>
          <p className="hero-rise mt-[10px] max-w-[760px] text-[15.5px] leading-relaxed text-[#3d4b60]" style={{ animationDelay: "0.15s" }}>
            {a.excerpt}
          </p>
          <div className="hero-rise mt-[16px] flex flex-wrap items-center gap-x-[14px] gap-y-[8px] text-[13px] text-muted" style={{ animationDelay: "0.25s" }}>
            <span className="grid size-[34px] place-items-center rounded-full bg-white ring-1 ring-line">
              <Image src="/brand/zamulk-logo.png" alt="" width={22} height={22} className="size-[22px] object-contain" />
            </span>
            <span className="font-semibold text-ink">{a.author}</span>
            <span className="size-[3px] rounded-full bg-muted/60" />
            <span>{a.date}</span>
            <span className="size-[3px] rounded-full bg-muted/60" />
            <span className="flex items-center gap-[4px]">
              {a.kind === "video" ? <Play className="size-[13px]" /> : <Clock3 className="size-[13px]" />} {a.read}
            </span>
          </div>
          </div>
        </Wrap>
        </div>
        <Wrap narrow className="mt-[22px]">
          <div className="hero-rise relative aspect-[16/9] overflow-hidden rounded-[22px]" style={{ animationDelay: "0.3s" }}>
            <Image src={a.img} alt={a.title} fill priority sizes="(min-width:1100px) 1036px, 100vw" className="object-cover" />
            {a.kind === "video" && (
              <div className="absolute inset-0 grid place-items-center bg-[rgb(6_20_45/0.35)]">
                <span className="grid size-[84px] place-items-center rounded-full bg-white/92 text-brand-600 shadow-[0_14px_40px_-10px_rgb(0_0_0/0.6)]">
                  <Play className="ml-[5px] size-[34px]" fill="currentColor" />
                </span>
                <span className="absolute bottom-[14px] left-[14px] rounded-full bg-black/60 px-[10px] py-[4px] text-[12px] font-semibold text-white">{a.read}</span>
              </div>
            )}
          </div>
        </Wrap>
        <Wrap className="mt-[30px]">
          <div className="grid grid-cols-1 gap-[30px] lg:grid-cols-[200px_minmax(0,720px)_200px] lg:justify-center">
            <nav aria-label="On this page" className="hidden lg:sticky lg:top-[110px] lg:block lg:self-start">
              {toc.length > 0 && (
                <>
                  <div className="text-[12px] font-bold tracking-[0.12em] text-muted uppercase">On this page</div>
                  <ol className="mt-[10px] space-y-[2px] border-l border-line">
                    {toc.map((h) => (
                      <li key={h}>
                        <a href={`#${anchor(h)}`} className="-ml-px block border-l-2 border-transparent py-[5px] pl-[12px] text-[13px] leading-snug text-muted transition hover:border-brand-500 hover:text-ink">
                          {h}
                        </a>
                      </li>
                    ))}
                  </ol>
                </>
              )}
            </nav>
            <div className="min-w-0">
              {a.body.map((b, i) => (
                <div key={i}>
                  <section id={b.h ? anchor(b.h) : undefined} className={`scroll-mt-[120px] ${i ? "mt-[22px]" : ""}`}>
                    {b.h && <h2 className="font-display text-[21px] font-extrabold text-ink">{b.h}</h2>}
                    <p className={`${b.h ? "mt-[8px]" : ""} text-[16px] leading-[1.8] text-[#2f3c50] ${i === 0 && !b.h ? "text-[17px]" : ""}`}>{b.p}</p>
                  </section>
                  {i === mid && (
                    <Link href={cta.href} className="group my-[26px] flex flex-col gap-[14px] rounded-[18px] bg-[linear-gradient(110deg,#eaf3fe,#f5f9ff)] p-[18px] ring-1 ring-brand-100 sm:flex-row sm:items-center">
                      <span className="grid size-[46px] shrink-0 place-items-center rounded-full bg-white text-brand-600 shadow-sm">
                        <cta.I className="size-[21px]" strokeWidth={1.8} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] font-bold text-ink">{cta.t}</span>
                        <span className="block text-[13.5px] text-muted">{cta.d}</span>
                      </span>
                      <span className="flex h-[40px] shrink-0 items-center gap-[6px] rounded-full bg-brand-600 px-[16px] text-[13.5px] font-semibold text-white transition group-hover:bg-brand-700">
                        {cta.b} <ArrowRight className="size-[15px]" />
                      </span>
                    </Link>
                  )}
                </div>
              ))}
              <div className="mt-[26px] flex flex-wrap gap-[8px]">
                {a.tags.map((t) => (
                  <span key={t} className="rounded-full bg-white px-[11px] py-[5px] text-[12.5px] font-semibold text-ink ring-1 ring-line">
                    #{t}
                  </span>
                ))}
              </div>
              <div className="mt-[22px] flex items-center gap-[14px] rounded-[18px] bg-white p-[16px] ring-1 ring-line">
                <span className="grid size-[52px] shrink-0 place-items-center rounded-full bg-brand-50">
                  <Image src="/brand/zamulk-logo.png" alt="" width={32} height={32} className="size-[32px] object-contain" />
                </span>
                <span>
                  <span className="block text-[12px] text-muted">Written by</span>
                  <span className="block text-[15px] font-bold text-ink">{a.author}</span>
                  <span className="block text-[13px] text-muted">The research team behind Zamulk’s market reports, guides and price data.</span>
                </span>
              </div>
            </div>
            <aside className="lg:sticky lg:top-[110px] lg:self-start">
              <div className="text-[12px] font-bold tracking-[0.12em] text-muted uppercase">Share</div>
              <div className="mt-[10px] flex gap-[8px] lg:flex-col">
                {share.map(([I, l, href, tone]) => (
                  <a key={l} href={href} target="_blank" rel="noreferrer" className={`flex h-[40px] items-center gap-[8px] rounded-[11px] border border-line bg-white px-[12px] text-[13px] font-semibold text-ink transition hover:border-transparent hover:text-white ${tone}`}>
                    <I className="size-[16px]" /> <span className="hidden sm:inline">{l}</span>
                  </a>
                ))}
              </div>
            </aside>
          </div>
        </Wrap>
      </article>

      {related.length > 0 && (
        <Wrap className="mt-[56px]">
          <SectionHead title="Keep reading" />
          <div className="mt-[16px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-3">
            {related.map((r, i) => (
              <ArticleCard key={r.slug} a={r} i={i} />
            ))}
          </div>
        </Wrap>
      )}
      <HelpBand />
      <MotionRoot />
    </main>
  );
}
