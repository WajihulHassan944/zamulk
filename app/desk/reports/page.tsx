import type { Metadata } from "next";
import { Reports } from "@/components/desk/Reports";

export const metadata: Metadata = { title: "Reports" };

export default function Page() {
  return <Reports />;
}
