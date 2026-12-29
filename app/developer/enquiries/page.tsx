import type { Metadata } from "next";
import { Suspense } from "react";
import { DevEnquiries } from "@/components/developer/DevEnquiries";

export const metadata: Metadata = { title: "Enquiries" };

export default function Page() {
  // Which enquiry is open is in the address, which only the browser knows
  return (
    <Suspense>
      <DevEnquiries />
    </Suspense>
  );
}
