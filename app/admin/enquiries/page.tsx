import type { Metadata } from "next";
import { AdminEnquiries } from "@/components/admin/Modules";

export const metadata: Metadata = { title: "Enquiries" };

export default function Page() {
  return <AdminEnquiries />;
}
