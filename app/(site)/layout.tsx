import { Header } from "@/components/Header";
import { Footer } from "@/components/BottomSections";
import { LeadGate } from "@/components/LeadGate";
import { ListingDock } from "@/components/ListingDock";

/** Public website chrome. The Broker Desk app (/desk) has its own shell. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      {children}
      <Footer />
      <ListingDock />
      <LeadGate />
    </>
  );
}
