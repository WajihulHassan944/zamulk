import type { Metadata } from "next";
import { LegalDoc } from "@/components/site/LegalDoc";

export const metadata: Metadata = {
  title: "Terms & conditions",
  description: "The terms that apply when you use Zamulk, list a property or use Broker Desk.",
  alternates: { canonical: "/terms-conditions" },
};

export default function Page() {
  return (
    <LegalDoc
      title="Terms & conditions"
      crumb="Terms & conditions"
      updated="10 December 2026"
      intro="These terms apply when you use Zamulk’s website, apps and services. By using Zamulk you agree to them, so please read them carefully."
      sections={[
        { id: "service", h: "Our service", p: ["Zamulk is a property portal that connects buyers, tenants, owners, agents, developers and service providers. We are not a party to any property transaction made through the site unless we say so in writing."] },
        { id: "accounts", h: "Your account", p: ["You must give accurate information and keep your login secure. You are responsible for activity on your account. We may suspend accounts that break these terms."] },
        { id: "listings", h: "Listing a property", p: ["You may only list properties you own or are authorised to market. Listings must be accurate, current and lawful, with genuine photos and prices.", "Listings must be re-confirmed regularly. Listings that are not re-confirmed may be hidden. We may edit or remove listings that are misleading, duplicated or reported by users."] },
        { id: "conduct", h: "Acceptable use", p: ["Don’t post false information, scrape the site, send spam, impersonate others, or use Zamulk for anything unlawful."] },
        { id: "payments", h: "Paid services", p: ["Broker Desk plans, featured listings, advertising and Vision360 services are billed as shown at purchase. Subscriptions renew until cancelled. Fees already paid are non-refundable except where the law requires."] },
        { id: "content", h: "Content and intellectual property", p: ["You keep ownership of content you upload and give us a licence to display and promote it on Zamulk. The Zamulk name, logo and site design belong to Zamulk."] },
        { id: "verify", h: "Do your own checks", p: ["Verification badges reduce risk but don’t replace your own due diligence. Always verify documents with the relevant society or authority before paying any money."] },
        { id: "liability", h: "Liability", p: ["Zamulk is provided as is. To the extent the law allows, we are not liable for losses arising from transactions between users or from content posted by others."] },
        { id: "law", h: "Governing law", p: ["These terms are governed by the laws of Pakistan. Courts in Rawalpindi/Islamabad have jurisdiction over disputes."] },
      ]}
    />
  );
}
