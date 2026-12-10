import type { Metadata } from "next";
import { ProjectsPage } from "@/components/projects/ProjectsPage";

export const metadata: Metadata = {
  title: "New projects by developers",
  description: "Approved new developments with verified NOCs, live construction progress and transparent payment plans.",
};

export default function Page() {
  return <ProjectsPage />;
}
