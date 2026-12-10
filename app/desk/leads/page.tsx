import type { Metadata } from "next";
import { Suspense } from "react";
import { Leads } from "@/components/desk/Leads";

export const metadata: Metadata = { title: "Leads" };

/** Leads reads the URL (?open, ?new), so it renders inside Suspense. */
export default function Page() {
  return (
    <Suspense fallback={<div className="skeleton h-[600px] rounded-[16px]" />}>
      <Leads />
    </Suspense>
  );
}
