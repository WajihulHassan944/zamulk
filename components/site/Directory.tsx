import { notFound } from "next/navigation";
import { HelpBand, PageHero, SectionHead, Wrap } from "./kit";
import { BusinessCard, CategoryRail, CategoryTiles, ProductCard, ProviderCard } from "./Market";
import { MotionRoot } from "../Motion";
import { BIZ_META, BUSINESSES, NETWORK_CATS, PRODUCTS, PRODUCT_CATS, PROVIDERS, SERVICE_CATS, type BizKind } from "@/lib/market";

export type Section = "products" | "services" | "networks";

export const SECTION_META: Record<Section, { label: string; eyebrow: string; title: string; accent: string; sub: string; cats: typeof PRODUCT_CATS }> = {
  products: { label: "Products", eyebrow: "Home & construction marketplace", title: "Everything for the home,", accent: "from trusted sellers.", sub: "Building materials, furniture, appliances and solar from verified vendors, with Zamulk member pricing on many items.", cats: PRODUCT_CATS },
  services: { label: "Services", eyebrow: "Property services", title: "The people behind", accent: "a smooth move.", sub: "Home-finance banks, builders, insurers and maintenance crews, rated by Zamulk users.", cats: SERVICE_CATS },
  networks: { label: "Partner network", eyebrow: "Zamulk partner network", title: "Member pricing from", accent: "partners we trust.", sub: "Builders, showrooms and service partners who give Zamulk users priority service and member-only offers.", cats: NETWORK_CATS },
};

function Results({ section, cat }: { section: Section; cat?: string }) {
  const products = section !== "services" ? PRODUCTS.filter((p) => !cat || p.cat === cat) : [];
  const providers = section !== "products" ? PROVIDERS.filter((p) => !cat || p.cat === cat) : [];
  return (
    <>
      {providers.length > 0 && (
        <div className="mt-[18px] grid grid-cols-1 gap-[12px] md:grid-cols-2">
          {providers.map((p, i) => (
            <ProviderCard key={p.id} p={p} i={i} />
          ))}
        </div>
      )}
      {products.length > 0 && (
        <div className="mt-[18px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((p, i) => (
            <ProductCard key={p.id} p={p} i={i} />
          ))}
        </div>
      )}
      {!providers.length && !products.length && <p className="card mt-[18px] p-[20px] text-[14px] text-muted">New partners are being verified for this category. Message us and we’ll recommend one directly.</p>}
    </>
  );
}

export function DirectoryIndex({ section }: { section: Section }) {
  const m = SECTION_META[section];
  return (
    <main className="pb-[30px]">
      <PageHero compact crumbs={[[m.label]]} eyebrow={m.eyebrow} title={m.title} accent={m.accent} sub={m.sub} />
      <Wrap className="mt-[30px]">
        <CategoryTiles cats={m.cats} base={`/${section}`} />
      </Wrap>
      <Wrap className="mt-[44px]">
        <SectionHead eyebrow="Top rated" title={section === "products" ? "Popular right now" : "Highly rated by Zamulk users"} />
        <Results section={section} />
      </Wrap>
      <HelpBand title="Want to list your business?" sub="Join the Zamulk network and reach buyers, renters and owners when they need you most." />
      <MotionRoot />
    </main>
  );
}

export async function DirectoryCategory({ section, params }: { section: Section; params: Promise<{ category: string }> }) {
  const { category } = await params;
  const m = SECTION_META[section];
  const c = m.cats.find((x) => x.slug === category);
  if (!c) notFound();
  return (
    <main className="pb-[30px]">
      <PageHero compact crumbs={[[m.label, `/${section}`], [c.label]]} eyebrow={m.label} title={c.label} sub={c.blurb} />
      <Wrap className="mt-[26px]">
        <CategoryRail cats={m.cats} base={`/${section}`} active={c.slug} />
        <Results section={section} cat={c.slug} />
      </Wrap>
      <HelpBand />
      <MotionRoot />
    </main>
  );
}

export function BizList({ kind }: { kind: BizKind }) {
  const m = BIZ_META[kind];
  const items = BUSINESSES.filter((b) => b.kind === kind);
  return (
    <main className="pb-[30px]">
      <PageHero compact crumbs={[["Business directory", "/business-directory"], [m.title]]} eyebrow="Business directory" title={m.title} sub={m.sub} />
      <Wrap className="mt-[30px]">
        <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-3">
          {items.map((b, i) => (
            <BusinessCard key={b.id} b={b} i={i} />
          ))}
        </div>
      </Wrap>
      <HelpBand title={`Own a ${m.one.toLowerCase()}?`} sub="List it on Zamulk for free and get bookings on WhatsApp." />
      <MotionRoot />
    </main>
  );
}
