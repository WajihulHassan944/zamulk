import { Header } from "@/components/Header";
import { Footer } from "@/components/BottomSections";

/** Public website chrome. The Broker Desk app (/desk) has its own shell. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      {children}
      <Footer />
    </>
  );
}
