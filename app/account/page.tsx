import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountPage } from "@/components/account/AccountPage";
import "../desk/desk.css";

export const metadata: Metadata = { title: "My account", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f4f7fb]" />}>
      <AccountPage />
    </Suspense>
  );
}
