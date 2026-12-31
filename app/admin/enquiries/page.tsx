import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminEnquiries } from "@/components/admin/Enquiries";

export const metadata: Metadata = { title: "Enquiries" };

/** What is open is in the address (?open), so it renders inside Suspense. */
export default function Page() {
  return (
    <Suspense fallback={<div className="skeleton h-[600px] rounded-[16px]" />}>
      <AdminEnquiries />
    </Suspense>
  );
}
