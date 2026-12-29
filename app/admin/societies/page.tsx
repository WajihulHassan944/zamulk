import type { Metadata } from "next";
import { AdminSocieties } from "@/components/admin/Modules";

export const metadata: Metadata = { title: "Societies" };

export default function Page() {
  return <AdminSocieties />;
}
