import type { Metadata } from "next";
import { DashCalculators } from "@/components/dash/Shared";

export const metadata: Metadata = { title: "Calculators" };

export default function Page() {
  return <DashCalculators />;
}
