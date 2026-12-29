import type { Metadata } from "next";
import { DeveloperShell } from "@/components/developer/DeveloperShell";
import "../desk/desk.css";

export const metadata: Metadata = {
  title: { default: "Developer", template: "%s · Developer" },
  robots: { index: false, follow: false },
};

export default function DeveloperLayout({ children }: { children: React.ReactNode }) {
  return <DeveloperShell>{children}</DeveloperShell>;
}
