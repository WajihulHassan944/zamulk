import type { Metadata } from "next";
import { DevPlans } from "@/components/developer/DeveloperPages";

export const metadata: Metadata = { title: "Payment plans" };

export default function Page() {
  return <DevPlans />;
}
