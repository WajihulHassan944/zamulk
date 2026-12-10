import type { Metadata } from "next";
import { OverseasPage } from "@/components/overseas/OverseasPage";

export const metadata: Metadata = {
  title: "Property inspections for overseas Pakistanis",
  description: "Dated photo inspections, rent collection, tenant vetting and maintenance for your property in Pakistan, managed from abroad.",
};

export default function Page() {
  return <OverseasPage />;
}
