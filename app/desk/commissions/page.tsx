import type { Metadata } from "next";
import { Commissions } from "@/components/desk/Commissions";

export const metadata: Metadata = { title: "Commissions" };

export default function Page() {
  return <Commissions />;
}
