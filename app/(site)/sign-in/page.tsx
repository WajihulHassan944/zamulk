import type { Metadata } from "next";
import { Suspense } from "react";
import { SignInPage } from "@/components/auth/SignInPage";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in or create your Zamulk account with your mobile number.",
  robots: { index: false },
};

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-[70vh]" />}>
      <SignInPage />
    </Suspense>
  );
}
