import type { Metadata } from "next";
import { SettingsPage } from "@/components/account/SettingsPage";

export const metadata: Metadata = { title: "Account settings" };

// What shows depends on who is signed in, which only the browser knows.
export const instant = false;

export default function Page() {
  return <SettingsPage />;
}
