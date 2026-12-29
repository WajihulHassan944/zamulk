import type { Metadata } from "next";
import { DashCalculators } from "@/components/dash/Shared";

export const metadata: Metadata = { title: "Calculators" };

// What shows depends on who is signed in, which only the browser knows.
export const instant = false;

export default function Page() {
  return <DashCalculators />;
}
