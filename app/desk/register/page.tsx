import type { Metadata } from "next";
import { Suspense } from "react";
import { Register } from "@/components/desk/Register";

export const metadata: Metadata = { title: "Property register" };

/** Register reads the URL (?open, ?stale, ?new), so it renders inside Suspense. */
export default function Page() {
  return (
    <Suspense fallback={<div className="skeleton h-[600px] rounded-[16px]" />}>
      <Register />
    </Suspense>
  );
}
