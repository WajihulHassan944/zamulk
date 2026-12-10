import type { Metadata } from "next";
import { DirectoryIndex, SECTION_META } from "@/components/site/Directory";

export const metadata: Metadata = {
  title: SECTION_META.services.label + ": " + SECTION_META.services.eyebrow,
  description: SECTION_META.services.sub,
  alternates: { canonical: "/services" },
};

export default function Page() {
  return <DirectoryIndex section="services" />;
}
