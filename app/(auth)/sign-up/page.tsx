import type { Metadata } from "next";
import { Suspense } from "react";
import { SignUpPage } from "@/components/auth/SignUpPage";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Join Zamulk free to save homes, list property or run your agency.",
  robots: { index: false },
};

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-[70vh]" />}>
      <SignUpPage />
    </Suspense>
  );
}
