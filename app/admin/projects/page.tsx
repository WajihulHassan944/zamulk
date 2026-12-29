import type { Metadata } from "next";
import { AdminProjects } from "@/components/admin/Modules";

export const metadata: Metadata = { title: "Projects" };

export default function Page() {
  return <AdminProjects />;
}
