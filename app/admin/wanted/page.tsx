import type { Metadata } from "next";
import { AdminWanted } from "@/components/admin/Modules";

export const metadata: Metadata = { title: "Wanted" };

export default function Page() {
  return <AdminWanted />;
}
