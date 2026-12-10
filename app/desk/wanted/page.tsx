import type { Metadata } from "next";
import { WantedMatches } from "@/components/desk/WantedMatches";

export const metadata: Metadata = { title: "Wanted matches" };

export default function Page() {
  return <WantedMatches />;
}
