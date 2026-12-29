import type { Metadata } from "next";
import { AdminVisits } from "@/components/admin/Modules";

export const metadata: Metadata = { title: "Visits" };

export default function Page() {
  return <AdminVisits />;
}
