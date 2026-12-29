import type { Metadata } from "next";
import { AdminAuctions } from "@/components/admin/Modules";

export const metadata: Metadata = { title: "Auctions" };

export default function Page() {
  return <AdminAuctions />;
}
