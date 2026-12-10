import type { Metadata } from "next";
import { AddPropertyPage } from "@/components/add/AddPropertyPage";

export const metadata: Metadata = {
  title: "List your property",
  description: "List your house, flat or plot on Zamulk for free. Verified listings get 3× more enquiries.",
};

export default function Page() {
  return <AddPropertyPage />;
}
