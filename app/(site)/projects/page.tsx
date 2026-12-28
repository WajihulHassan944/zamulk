import type { Metadata } from "next";
import { ProjectsPage } from "@/components/projects/ProjectsPage";

export const metadata: Metadata = {
  title: "New projects by developers",
  description: "New housing projects by city, type, price and monthly instalment. See which are approved, how much is built and when you get the keys.",
};

export default function Page() {
  return <ProjectsPage />;
}
