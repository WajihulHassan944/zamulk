import type { Metadata } from "next";
import { DevUnits } from "@/components/developer/DeveloperPages";

export const metadata: Metadata = { title: "Units" };

export default function Page() {
  return <DevUnits />;
}
