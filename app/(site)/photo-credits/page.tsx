import type { Metadata } from "next";
import Image from "next/image";
import { PageHead, Wrap } from "@/components/site/kit";
import { LICENCE_URL, PHOTOS, photoSrc, type PhotoId } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Photo credits",
  description: "Who took the photos of Pakistani cities and societies on Zamulk, and the licence each one is shared under.",
  alternates: { canonical: "/photo-credits" },
};

export default function Page() {
  return (
    <main className="pb-[56px]">
      <PageHead crumbs={[["Photo credits"]]} title="Photo credits" sub="Thank you to the photographers who share their pictures of Pakistan. We resized and cropped them to fit our pages." />
      <Wrap className="mt-[22px]">
        <ul className="grid gap-x-[36px] sm:grid-cols-2 lg:grid-cols-3">
          {(Object.keys(PHOTOS) as PhotoId[]).map((id) => {
            const p = PHOTOS[id];
            const terms = LICENCE_URL[p.licence];
            return (
              <li key={id} className="flex items-center gap-[14px] border-b border-line py-[12px]">
                <span className="relative h-[54px] w-[78px] shrink-0 overflow-hidden rounded-[8px] bg-page">
                  <Image src={photoSrc(id)} alt="" fill sizes="78px" className="object-cover" />
                </span>
                <span className="min-w-0 text-[13px] text-muted">
                  <a href={p.page} target="_blank" rel="noreferrer" className="block truncate text-[14px] font-medium text-ink hover:text-brand-600">
                    {p.shows}
                  </a>
                  <span className="block truncate">
                    {p.by},{" "}
                    {terms ? (
                      <a href={terms} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline">
                        {p.licence}
                      </a>
                    ) : (
                      p.licence.toLowerCase()
                    )}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      </Wrap>
    </main>
  );
}
