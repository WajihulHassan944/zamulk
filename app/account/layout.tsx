import type { Metadata } from "next";
import { PersonalShell } from "@/components/account/PersonalShell";
import { LeadGate } from "@/components/LeadGate";
import "../desk/desk.css";

export const metadata: Metadata = { title: { default: "My account", template: "%s · Zamulk" }, robots: { index: false, follow: false } };

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PersonalShell>{children}</PersonalShell>
      <LeadGate />
    </>
  );
}
