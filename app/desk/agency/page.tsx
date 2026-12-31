import type { Metadata } from "next";
import { AgencyPage } from "@/components/desk/AgencyPage";

export const metadata: Metadata = { title: "Agency page" };

export default function Page() {
  return <AgencyPage />;
}
