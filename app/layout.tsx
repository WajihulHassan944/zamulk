import type { Metadata, Viewport } from "next";
import { Noto_Nastaliq_Urdu, Source_Sans_3 } from "next/font/google";
import "./globals.css";
import "./pages.css";
import { ScrollFlag } from "@/components/Motion";

// The approved design is set in Source Sans 3 throughout (headings 700–800, UI 400–600).
const sourceSans = Source_Sans_3({
  variable: "--font-source",
  subsets: ["latin"],
});

// Urdu tagline in the "Under one roof" section.
const urdu = Noto_Nastaliq_Urdu({
  variable: "--font-urdu",
  subsets: ["arabic"],
  weight: ["500"],
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: "Zamulk | Find a home that's actually available",
    template: "%s | Zamulk",
  },
  description:
    "Fresh, verified property listings across Pakistan. Real brokers, fast responses. Buy, rent, post wanted requests, explore new projects and book overseas property inspections.",
  icons: { icon: "/brand/zamulk-logo.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1875e5",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sourceSans.variable} ${urdu.variable} antialiased`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* Enables scroll-reveal styles only when JS runs; falls back to fully visible content if motion never boots */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('js');setTimeout(function(){if(!document.documentElement.hasAttribute('data-motion'))document.documentElement.classList.remove('js')},6000)",
          }}
        />
      </head>
      <body>
        <ScrollFlag />
        {children}
      </body>
    </html>
  );
}
