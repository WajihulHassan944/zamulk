import type { Metadata } from "next";
import { SignInPage } from "@/components/auth/SignInPage";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in or create your Zamulk account with a WhatsApp or SMS code.",
  robots: { index: false },
};

export default function Page() {
  return <SignInPage />;
}
