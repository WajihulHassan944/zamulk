import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Zamulk | Find a home that's actually available",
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
    <html lang="en" className={`${inter.variable} ${jakarta.variable} antialiased`} suppressHydrationWarning>
      <head>
        {/* Enables scroll-reveal styles only when JS runs; falls back to fully visible content if motion never boots */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('js');setTimeout(function(){if(!document.documentElement.hasAttribute('data-motion'))document.documentElement.classList.remove('js')},6000)",
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
