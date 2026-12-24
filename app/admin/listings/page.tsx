import type { Metadata } from "next";
import { AdminListings } from "@/components/admin/AdminPages";

export const metadata: Metadata = { title: "Listings" };

export default function Page() {
  return <AdminListings />;
}
