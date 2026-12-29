import type { Metadata } from "next";
import { AdminReported } from "@/components/admin/Modules";

export const metadata: Metadata = { title: "Reported listings" };

export default function Page() {
  return <AdminReported />;
}
