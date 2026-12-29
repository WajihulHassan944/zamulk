import type { Metadata } from "next";
import { DevOverview } from "@/components/developer/DeveloperPages";

export const metadata: Metadata = { title: "Overview" };

export default function Page() {
  return <DevOverview />;
}
