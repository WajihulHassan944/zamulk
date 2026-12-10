import type { Metadata } from "next";
import { ArticleHub } from "@/components/site/ArticleHub";

export const metadata: Metadata = {
  title: "Property guides & insights",
  description: "Guides, news, market reports and videos to help you make better property decisions.",
  alternates: { canonical: "/blog" },
};

export default function Page() {
  return <ArticleHub />;
}
