import type { Metadata } from "next";
import { Suspense } from "react";
import { DevProjects } from "@/components/developer/DeveloperPages";

export const metadata: Metadata = { title: "Projects" };

export default function Page() {
  return (
    <Suspense>
      <DevProjects />
    </Suspense>
  );
}
