import type { Metadata } from "next";
import { DashAdd } from "@/components/dash/Shared";

export const metadata: Metadata = { title: "Add property" };

export default function Page() {
  return <DashAdd />;
}
