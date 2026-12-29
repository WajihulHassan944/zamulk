import type { Metadata } from "next";
import { DashAdd } from "@/components/dash/Shared";

export const metadata: Metadata = { title: "Add property" };

// What shows depends on who is signed in, which only the browser knows.
export const instant = false;

export default function Page() {
  return <DashAdd />;
}
