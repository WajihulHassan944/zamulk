import type { Metadata } from "next";
import { SettingsPage } from "@/components/account/SettingsPage";
import "../../desk/desk.css";

export const metadata: Metadata = { title: "Account settings", robots: { index: false, follow: false } };

export default function Page() {
  return <SettingsPage />;
}
