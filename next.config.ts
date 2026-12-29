import type { NextConfig } from "next";


/** Old zamulk.com URLs, kept alive so existing links and search rankings carry over. */
const LEGACY: [string, string][] = [
  ["/login", "/sign-in"],
  ["/registration", "/sign-up"],
  ["/dashboard", "/desk"],
  ["/properties/add", "/add-property"],
  ["/properties/add/:path*", "/add-property"],
  ["/properties", "/properties/buy"],
  ["/sms-advertise", "/advertise-with-us#sms"],
  ["/blogs", "/blog"],
  ["/blogs/:path*", "/blog"],
  ["/agent/:path*", "/agents"],
  ["/agents/bahria-associates", "/agents/al-hafiz-properties"],
  ["/auction-room/:path+", "/auction-room"],
  ["/about-agents", "/agents"],
  ["/about-properties", "/properties/buy"],
  ["/about-projects", "/projects"],
  ["/about-auction-room", "/auction-room"],
  ["/about-software", "/broker-desk"],
  ["/about-search-on-map", "/search-on-maps"],
  ["/draw-on-maps", "/search-on-maps"],
  ["/show-on-maps", "/search-on-maps"],
  ["/societies-on-maps", "/societies"],
  ["/about-communication", "/communication"],
  ["/live-chat", "/communication#live-chat"],
  ["/chat-room", "/communication#chat-room"],
  ["/audio-call", "/communication#audio-call"],
  ["/video-call", "/communication#video-call"],
  ["/video-room", "/communication#video-room"],
  ["/business-directory", "/services"],
  ["/real-estate", "/glossary"],
  ["/sitemap", "/site-map"],
];

/**
 * The original zamulk.com URLs are canonical (/properties/buy, /auction-room, /society/{city}/{slug},
 * /property/{slug}-{id}, /blog/{slug}-{id}). The short paths used during the redesign forward to them.
 */
const SHORT: [string, string][] = [
  ["/buy", "/properties/buy"],
  ["/rent", "/properties/rent"],
  ["/auctionroom", "/auction-room"],
];

const nextConfig: NextConfig = {
  async redirects() {
    return [...LEGACY, ...SHORT].map(([source, destination]) => ({ source, destination, permanent: true }));
  },
  // 90 keeps the thin lines of the homepage sketch sharp
  images: { qualities: [75, 90] },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
