import type { Metadata } from "next";
import { AdminRequests } from "@/components/admin/Modules";

export const metadata: Metadata = { title: "Requests" };

export default function Page() {
  return <AdminRequests />;
}
