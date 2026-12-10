import type { Metadata } from "next";
import { BrokerDeskPage } from "@/components/broker/BrokerDeskPage";

export const metadata: Metadata = {
  title: "Broker Desk for agencies",
  description: "Property register, leads, deals and commissions, listings and team, built for Pakistani agencies. Start a 14-day free trial.",
};

export default function Page() {
  return <BrokerDeskPage />;
}
