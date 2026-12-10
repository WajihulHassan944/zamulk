import type { Metadata, Viewport } from "next";
import { Noto_Nastaliq_Urdu, Source_Sans_3 } from "next/font/google";
import "./globals.css";
import "./pages.css";
import { ScrollFlag } from "@/components/Motion";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";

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
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | Verified property for sale & rent in Pakistan`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "property in Pakistan",
    "houses for sale",
    "homes for rent",
    "plots for sale",
    "Bahria Town",
    "DHA",
    "verified listings",
    "real estate agents Pakistan",
    "overseas Pakistanis property inspection",
    "new housing projects",
  ],
  category: "real estate",
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_PK",
    title: `${SITE_NAME} | ${SITE_TAGLINE}`,
    description: "Verified listings, real brokers, fast replies. Buy, rent, explore new projects or book an inspection from abroad.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | ${SITE_TAGLINE}`,
    description: "Verified listings, real brokers, fast replies across Pakistan.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  appleWebApp: { title: SITE_NAME, capable: true, statusBarStyle: "default" },
  formatDetection: { telephone: false },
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
