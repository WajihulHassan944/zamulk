import type { Metadata } from "next";
import { AdminUsers } from "@/components/admin/Modules";

export const metadata: Metadata = { title: "Users" };

export default function Page() {
  return <AdminUsers />;
}
