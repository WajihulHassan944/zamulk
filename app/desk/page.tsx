import type { Metadata } from "next";
import { Dashboard } from "@/components/desk/Dashboard";

export const metadata: Metadata = { title: { absolute: "Dashboard · Broker Desk" } };

export default function Page() {
  return <Dashboard />;
}
