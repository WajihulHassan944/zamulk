import type { Metadata } from "next";
import { AdminChanges } from "@/components/admin/Changes";

export const metadata: Metadata = { title: "Changes to approve" };

export default function Page() {
  return <AdminChanges />;
}
