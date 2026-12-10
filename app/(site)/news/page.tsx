import type { Metadata } from "next";
import { ArticleHub } from "@/components/site/ArticleHub";

export const metadata: Metadata = {
  title: "Property news",
  description: "Policy, infrastructure and market moves that change what your property is worth.",
  alternates: { canonical: "/news" },
};

export default function Page() {
  return <ArticleHub kind="news" />;
}
