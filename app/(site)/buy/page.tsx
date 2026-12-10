import type { Metadata } from "next";
import { SearchResults } from "@/components/search/SearchResults";

export const metadata: Metadata = {
  title: "Homes for sale in Bahria Town Phase 8",
  description: "Verified homes for sale, re-confirmed by agencies. Filter by freshness, budget and area on a live map.",
};

export default function BuyPage() {
  return <SearchResults purpose="buy" />;
}
