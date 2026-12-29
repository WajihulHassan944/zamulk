import type { Metadata } from "next";
import { AdminBlog } from "@/components/admin/Modules";

export const metadata: Metadata = { title: "Blog and news" };

export default function Page() {
  return <AdminBlog />;
}
