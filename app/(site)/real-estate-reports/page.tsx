import type { Metadata } from "next";
import { ArticleHub } from "@/components/site/ArticleHub";

export const metadata: Metadata = {
  title: "Real estate market reports",
  description: "Quarterly numbers on prices, rents and demand across Pakistan’s main cities.",
  alternates: { canonical: "/real-estate-reports" },
};

export default function Page() {
  return <ArticleHub kind="report" />;
}
