import type { Metadata } from "next";
import { AdminFigures } from "@/components/admin/Modules";

export const metadata: Metadata = { title: "Figures" };

export default function Page() {
  return <AdminFigures />;
}
