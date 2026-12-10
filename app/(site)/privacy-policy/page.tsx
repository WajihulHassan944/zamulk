import type { Metadata } from "next";
import { LegalDoc } from "@/components/site/LegalDoc";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How Zamulk collects, uses and protects your personal information.",
  alternates: { canonical: "/privacy-policy" },
};

export default function Page() {
  return (
    <LegalDoc
      title="Privacy policy"
      crumb="Privacy policy"
      updated="10 December 2026"
      intro="Your trust matters more to us than anything we sell. This policy explains what we collect, why, and the choices you have."
      sections={[
        { id: "collect", h: "Information we collect", p: ["Information you give us: your name, phone number, email, and details of properties you list, save or enquire about.", "Information collected automatically: device and browser type, pages viewed, approximate location from your IP address, and cookies that keep you signed in and remember your preferences."] },
        { id: "use", h: "How we use it", p: ["To run Zamulk: show listings, connect you with agents and owners, send the alerts you ask for and keep your account secure.", "To improve the service: understand which features help people, fix problems and prevent fraud and fake listings."] },
        { id: "share", h: "When we share information", p: ["When you contact an agent, owner or service provider, we share the details you choose to send them.", "With service providers who host, analyse or deliver messages for us under strict contracts, and with authorities when the law requires it. We never sell your personal information."] },
        { id: "messages", h: "WhatsApp, SMS and email", p: ["We only send marketing messages if you opt in. Every message tells you how to stop them, and you can change your preferences at any time in your account."] },
        { id: "keep", h: "How long we keep data", p: ["We keep account data while your account is active and for a limited period afterwards for legal and security reasons. Enquiry records are kept so agents and buyers can refer back to them."] },
        { id: "rights", h: "Your choices and rights", p: ["You can view, correct or delete your account information, download your data, and withdraw consent for marketing. Email us and we’ll respond within 30 days."] },
        { id: "security", h: "Security", p: ["We use encryption in transit, access controls and regular reviews to protect your information. No system is perfectly secure, so please keep your login details private."] },
        { id: "changes", h: "Changes to this policy", p: ["If we make significant changes we’ll tell you on the site or by message before they take effect."] },
      ]}
    />
  );
}
