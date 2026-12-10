import type { Metadata } from "next";
import { Suspense } from "react";
import { Settings } from "@/components/desk/Settings";

export const metadata: Metadata = { title: "Settings" };

/** Settings reads ?tab=, so it renders inside Suspense. */
export default function Page() {
  return (
    <Suspense fallback={<div className="skeleton h-[600px] rounded-[16px]" />}>
      <Settings />
    </Suspense>
  );
}
