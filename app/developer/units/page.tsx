import type { Metadata } from "next";
import { Suspense } from "react";
import { DevUnits } from "@/components/developer/DeveloperPages";

export const metadata: Metadata = { title: "Units" };

/** "Add units" is opened by the address (?new=1), so it renders inside Suspense. */
export default function Page() {
  return (
    <Suspense fallback={<div className="skeleton h-[600px] rounded-[16px]" />}>
      <DevUnits />
    </Suspense>
  );
}
