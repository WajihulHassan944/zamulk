import { notFound } from "next/navigation";
import { BadgeCheck, MessageCircle, MessagesSquare, Search, ShieldCheck, Star, Users } from "lucide-react";
import { HelpBand, PageHero, SectionHead, Steps, TrustStrip, Wrap } from "./kit";
import { CategoryRail, CategoryTiles, ProductCard, ProviderCard } from "./Market";
import { BizGrid, DirectorySearch, type Dest } from "./DirectoryParts";
import { MotionRoot } from "../Motion";
import { BIZ_META, BUSINESSES, NETWORK_CATS, PRODUCTS, PRODUCT_CATS, PROVIDERS, SERVICE_CATS, type BizKind, type Category } from "@/lib/market";

export type Section = "products" | "services" | "networks";

export const SECTION_META: Record<Section, { label: string; eyebrow: string; title: string; accent: string; sub: string; cats: Category[]; photo: string; placeholder: string; popular: string[]; noun: string }> = {
  products: {
    label: "Products",
    eyebrow: "Home & construction marketplace",
    title: "Everything for the home,",
    accent: "from trusted sellers",
    sub: "Building materials, furniture, appliances and solar from verified vendors, with Zamulk member pricing on many items.",
    cats: PRODUCT_CATS,
    photo: "/img/interior-1.jpg",
    placeholder: "Search products, e.g. solar inverter",
    popular: ["Solar", "Tiles", "Furniture", "Kitchen appliances"],
    noun: "products",
  },
  services: {
    label: "Services",
    eyebrow: "Property services",
    title: "The people behind",
    accent: "a smooth move",
    sub: "Home-finance banks, builders, insurers and maintenance crews, rated by Zamulk users.",
    cats: SERVICE_CATS,
    photo: "/img/office-2.jpg",
    placeholder: "Search services, e.g. home loan",
    popular: ["Home loan", "Contractor", "Takaful", "AC repair"],
    noun: "providers",
  },
  networks: {
    label: "Partner network",
    eyebrow: "Zamulk partner network",
    title: "Member pricing from",
    accent: "partners we trust",
    sub: "Builders, showrooms and service partners who give Zamulk users priority service and member-only offers.",
    cats: NETWORK_CATS,
    photo: "/img/office-1.jpg",
    placeholder: "Search partners, e.g. builder",
    popular: ["Builder", "Furniture", "Smart lock", "Appliances"],
    noun: "partners",
  },
};

const BIZ_PHOTO: Record<BizKind, string> = { hotels: "/img/office-1.jpg", hostels: "/img/gallery-bedroom.jpg", "marriage-halls": "/img/gallery-dining.jpg" };

const TRUST = [
  [BadgeCheck, "Verified", "Every business checked by us"],
  [Star, "4.6 average", "From Zamulk user reviews"],
  [MessageCircle, "Free to contact", "Straight to WhatsApp"],
  [ShieldCheck, "Member pricing", "On many partner offers"],
] as const;

const STEPS = [
  [Search, "Tell us what you need", "Search or pick a category. Every business is verified before it’s listed."],
  [Users, "Compare verified options", "Ratings from Zamulk users, offers and coverage, side by side."],
  [MessagesSquare, "Talk on WhatsApp", "Get quotes directly. We step in if anything goes wrong."],
] as const;

function destsFor(section: Section): Dest[] {
  const m = SECTION_META[section];
  return m.cats.map((c) => ({
    label: c.label,
    href: `/${section}/${c.slug}`,
    words: [c.blurb, ...PRODUCTS.filter((p) => p.cat === c.slug).map((p) => p.name), ...PROVIDERS.filter((p) => p.cat === c.slug).map((p) => `${p.name} ${p.tagline}`)].join(" "),
  }));
}

function counts(section: Section) {
  const out: Record<string, number> = {};
  for (const c of SECTION_META[section].cats) out[c.slug] = (section !== "services" ? PRODUCTS.filter((p) => p.cat === c.slug).length : 0) + (section !== "products" ? PROVIDERS.filter((p) => p.cat === c.slug).length : 0);
  return out;
}

function Results({ section, cat }: { section: Section; cat?: string }) {
  const products = section !== "services" ? PRODUCTS.filter((p) => !cat || p.cat === cat) : [];
  const providers = section !== "products" ? PROVIDERS.filter((p) => !cat || p.cat === cat) : [];
  return (
    <>
      {providers.length > 0 && (
        <div className="mt-[16px] grid grid-cols-1 gap-[12px] md:grid-cols-2">
          {providers.map((p, i) => (
            <ProviderCard key={p.id} p={p} i={i} />
          ))}
        </div>
      )}
      {products.length > 0 && (
        <div className="mt-[16px] grid grid-cols-1 gap-[14px] sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((p, i) => (
            <ProductCard key={p.id} p={p} i={i} />
          ))}
        </div>
      )}
      {!providers.length && !products.length && <p className="card mt-[16px] p-[20px] text-[14px] text-muted">New partners are being verified for this category. Message us and we’ll recommend one directly.</p>}
    </>
  );
}

export function DirectoryIndex({ section }: { section: Section }) {
  const m = SECTION_META[section];
  return (
    <main className="pb-[30px]">
      <PageHero compact photo={m.photo} crumbs={[["Business directory", "/business-directory"], [m.label]]} eyebrow={m.eyebrow} title={m.title} accent={m.accent} sub={m.sub}>
        <DirectorySearch dests={destsFor(section)} placeholder={m.placeholder} popular={m.popular} />
      </PageHero>
      <Wrap className="relative z-10 mt-[22px]">
        <TrustStrip items={TRUST} />
      </Wrap>
      <Wrap className="mt-[40px]">
        <SectionHead title="Browse by category" />
        <div className="mt-[14px]">
          <CategoryTiles cats={m.cats} base={`/${section}`} counts={counts(section)} noun={m.noun} />
        </div>
      </Wrap>
      <Wrap className="mt-[40px]">
        <SectionHead title={section === "products" ? "Popular right now" : "Highly rated by Zamulk users"} />
        <Results section={section} />
      </Wrap>
      <Wrap className="mt-[40px]">
        <SectionHead title="How it works" />
        <div className="mt-[14px]">
          <Steps steps={STEPS} />
        </div>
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
  const n = counts(section)[c.slug] ?? 0;
  return (
    <main className="pb-[30px]">
      <PageHero compact photo={m.photo} crumbs={[[m.label, `/${section}`], [c.label]]} eyebrow={n ? `${n} verified ${m.noun}` : m.label} title={c.label} sub={c.blurb}>
        <DirectorySearch dests={destsFor(section)} placeholder={m.placeholder} popular={m.popular} />
      </PageHero>
      <div className="sticky top-[62px] z-30 border-b border-line bg-white/92 backdrop-blur lg:top-[76px] xl:top-[88px]">
        <Wrap className="py-[10px]">
          <CategoryRail cats={m.cats} base={`/${section}`} active={c.slug} />
        </Wrap>
      </div>
      <Wrap className="mt-[10px]">
        <Results section={section} cat={c.slug} />
      </Wrap>
      <Wrap className="mt-[40px]">
        <SectionHead title="How it works" />
        <div className="mt-[14px]">
          <Steps steps={STEPS} />
        </div>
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
      <PageHero compact photo={BIZ_PHOTO[kind]} crumbs={[["Business directory", "/business-directory"], [m.title]]} eyebrow="Business directory" title={m.title} sub={m.sub} />
      <Wrap className="relative z-10 mt-[22px]">
        <TrustStrip items={TRUST} />
      </Wrap>
      <Wrap className="mt-[32px]">
        <BizGrid items={items} />
      </Wrap>
      <HelpBand title={`Own a ${m.one.toLowerCase()}?`} sub="List it on Zamulk for free and get bookings on WhatsApp." />
      <MotionRoot />
    </main>
  );
}
