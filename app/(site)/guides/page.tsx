import type { Metadata } from "next";
import { ArticleHub } from "@/components/site/ArticleHub";

export const metadata: Metadata = {
  title: "Property guides",
  description: "Practical, plain-language advice for buying, selling, renting and building property in Pakistan.",
  alternates: { canonical: "/guides" },
};

export default function Page() {
  return <ArticleHub kind="blog" />;
}
