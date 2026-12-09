import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { MotionRoot } from "@/components/Motion";
import { HeroImproved } from "@/components/improved/HeroImproved";

export const metadata: Metadata = {
  title: "Zamulk | Improved banner (preview)",
  robots: { index: false, follow: false },
};

/**
 * Sandbox for iterating on the hero banner without touching the live homepage.
 * When the client approves, copy components/improved/* back into Hero.tsx / SearchPanel.tsx.
 */
export default function ImprovedBannerPage() {
  return (
    <>
      <div className="mobile-notice min-h-dvh items-center justify-center px-8 text-center text-muted">
        Preview available on desktop only.
      </div>
      <div className="desktop-site">
        <MotionRoot />
        <Header />
        <main>
          <HeroImproved />
          <div className="mx-auto flex max-w-[1440px] items-center justify-between px-[30px] py-[28px] text-[14px] text-muted">
            <span>
              <span className="mr-2 rounded-full bg-brand-50 px-[10px] py-[3px] font-semibold text-brand-600">Preview</span>
              Improved banner sandbox: changes here don’t affect the live homepage until merged.
            </span>
            <Link href="/" className="font-semibold text-brand-600 hover:underline">
              Compare with current homepage →
            </Link>
          </div>
        </main>
      </div>
    </>
  );
}
