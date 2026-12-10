import type { Metadata } from "next";
import { DirectoryIndex, SECTION_META } from "@/components/site/Directory";

export const metadata: Metadata = {
  title: SECTION_META.products.label + ": " + SECTION_META.products.eyebrow,
  description: SECTION_META.products.sub,
  alternates: { canonical: "/products" },
};

export default function Page() {
  return <DirectoryIndex section="products" />;
}
