import type { Metadata } from "next";
import { SearchResults } from "@/components/search/SearchResults";

export const metadata: Metadata = {
  title: "Homes for rent in Bahria Town Phase 8",
  description: "Verified rentals, re-confirmed by agencies. Filter by freshness, rent and area on a live map.",
};

export default function RentPage() {
  return <SearchResults purpose="rent" />;
}
