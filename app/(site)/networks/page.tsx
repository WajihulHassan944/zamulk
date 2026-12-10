import type { Metadata } from "next";
import { DirectoryIndex, SECTION_META } from "@/components/site/Directory";

export const metadata: Metadata = {
  title: SECTION_META.networks.label + ": " + SECTION_META.networks.eyebrow,
  description: SECTION_META.networks.sub,
  alternates: { canonical: "/networks" },
};

export default function Page() {
  return <DirectoryIndex section="networks" />;
}
