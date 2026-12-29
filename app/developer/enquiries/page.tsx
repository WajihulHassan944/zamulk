import type { Metadata } from "next";
import { DevEnquiries } from "@/components/developer/DeveloperPages";

export const metadata: Metadata = { title: "Enquiries" };

export default function Page() {
  return <DevEnquiries />;
}
