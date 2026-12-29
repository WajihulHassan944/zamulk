import type { Metadata } from "next";
import { AdminDevelopers } from "@/components/admin/Modules";

export const metadata: Metadata = { title: "Developers" };

export default function Page() {
  return <AdminDevelopers />;
}
