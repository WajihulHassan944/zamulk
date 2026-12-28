import type { Metadata } from "next";
import { AgentsPage } from "@/components/agents/AgentsPage";

export const metadata: Metadata = {
  title: "Property agents and agencies",
  description: "Find a property agent by city, area, language and what you need. See who is verified by Zamulk and how fast they reply.",
};

export default function Page() {
  return <AgentsPage />;
}
