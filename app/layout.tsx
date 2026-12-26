import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Manrope, Noto_Nastaliq_Urdu } from "next/font/google";
import "./globals.css";
import "./pages.css";
import { ScrollFlag } from "@/components/Motion";
import { BASE_OPEN_GRAPH, OG_IMAGE, SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";

// The pair from the dashboard design the client picked: Bricolage Grotesque for headings and figures, Manrope for the rest.
const heading = Bricolage_Grotesque({
  variable: "--font-heading",
  subsets: ["latin"],
  axes: ["opsz"],
});
const text = Manrope({
  variable: "--font-text",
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
  openGraph: BASE_OPEN_GRAPH,
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | ${SITE_TAGLINE}`,
    description: "Verified listings, real brokers, fast replies across Pakistan.",
    images: [OG_IMAGE.url],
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
    <html lang="en" className={`${heading.variable} ${text.variable} ${urdu.variable} antialiased`} data-scroll-behavior="smooth" suppressHydrationWarning>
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
