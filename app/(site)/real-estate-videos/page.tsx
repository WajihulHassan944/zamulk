import type { Metadata } from "next";
import { ArticleHub } from "@/components/site/ArticleHub";

export const metadata: Metadata = {
  title: "Real estate videos",
  description: "Society tours, walkthroughs and explainers from the Zamulk team.",
  alternates: { canonical: "/real-estate-videos" },
};

export default function Page() {
  return <ArticleHub kind="video" />;
}
