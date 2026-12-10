import type { Metadata } from "next";
import { DeskShell } from "@/components/desk/DeskShell";
import "./desk.css";

export const metadata: Metadata = {
  title: { default: "Broker Desk", template: "%s · Broker Desk" },
  robots: { index: false, follow: false },
};

/** The Broker Desk CRM: its own app shell, no public website header or footer. */
export default function DeskLayout({ children }: { children: React.ReactNode }) {
  return <DeskShell>{children}</DeskShell>;
}
