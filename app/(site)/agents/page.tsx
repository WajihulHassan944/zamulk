import type { Metadata } from "next";
import { AgentsPage } from "@/components/agents/AgentsPage";

export const metadata: Metadata = {
  title: "Verified agents and agencies",
  description: "Find verified property agents who actually reply. Match with a broker by need, area and budget in seconds.",
};

export default function Page() {
  return <AgentsPage />;
}
