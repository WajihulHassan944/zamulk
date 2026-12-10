import { PageHero, Wrap } from "./kit";
import { CONTACT } from "@/lib/site";

export type LegalSection = { id: string; h: string; p: string[] };

/** Long-form legal page with a sticky contents list on large screens. */
export function LegalDoc({ title, crumb, updated, intro, sections }: { title: string; crumb: string; updated: string; intro: string; sections: LegalSection[] }) {
  return (
    <main className="pb-[60px]">
      <PageHero compact crumbs={[[crumb]]} eyebrow={`Last updated ${updated}`} title={title} sub={intro} />
      <Wrap className="mt-[34px]">
        <div className="grid grid-cols-1 gap-[30px] lg:grid-cols-[240px_minmax(0,1fr)]">
          <nav aria-label="Contents" className="hidden lg:block">
            <div className="sticky top-[110px] rounded-[16px] border border-line bg-white p-[14px]">
              <div className="px-[8px] text-[12px] font-bold tracking-[0.12em] text-muted uppercase">Contents</div>
              <ol className="mt-[8px] space-y-[2px] text-[13.5px]">
                {sections.map((s, i) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="block rounded-[8px] px-[8px] py-[6px] text-ink transition hover:bg-page hover:text-brand-600">
                      {i + 1}. {s.h}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>
          <article className="max-w-[760px] space-y-[28px]">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} className="scroll-mt-[110px]">
                <h2 className="text-[19px] font-bold text-ink">
                  {i + 1}. {s.h}
                </h2>
                {s.p.map((p) => (
                  <p key={p.slice(0, 40)} className="mt-[10px] text-[14.5px] leading-[1.75] text-[#3d4b60]">
                    {p}
                  </p>
                ))}
              </section>
            ))}
            <p className="rounded-[14px] bg-page p-[16px] text-[14px] text-[#3d4b60]">
              Questions about this document? Email <a href={`mailto:${CONTACT.email}`} className="font-semibold text-brand-600">{CONTACT.email}</a> or write to us at {CONTACT.address.join(", ")}.
            </p>
          </article>
        </div>
      </Wrap>
    </main>
  );
}
