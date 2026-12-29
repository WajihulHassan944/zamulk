import type { Metadata } from "next";
import { DashAuction } from "@/components/dash/Shared";

export const metadata: Metadata = { title: "Auction room" };

export default function Page() {
  return <DashAuction />;
}
