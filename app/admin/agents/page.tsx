import type { Metadata } from "next";
import { AdminAgents } from "@/components/admin/AdminPages";

export const metadata: Metadata = { title: "Agents" };

export default function Page() {
  return <AdminAgents />;
}
