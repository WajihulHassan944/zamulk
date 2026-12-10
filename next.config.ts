import type { NextConfig } from "next";


/** Old zamulk.com URLs, kept alive so existing links and search rankings carry over. */
const LEGACY: [string, string][] = [
  ["/login", "/sign-in"],
  ["/registration", "/sign-in"],
  ["/dashboard", "/desk"],
  ["/properties/add", "/add-property"],
  ["/properties/add/:path*", "/add-property"],
  ["/properties", "/buy"],
  ["/properties/:path*", "/buy"],
  ["/sms-advertise", "/advertise-with-us#sms"],
  ["/blogs", "/blog"],
  ["/blogs/:path*", "/blog"],
  ["/agent/:path*", "/agents"],
  ["/auction-room", "/auctionroom"],
  ["/auction-room/:path*", "/auctionroom"],
  ["/about-agents", "/agents"],
  ["/about-properties", "/buy"],
  ["/about-projects", "/projects"],
  ["/about-auction-room", "/auctionroom"],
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
  ["/real-estate", "/glossary"],
  ["/sitemap", "/site-map"],
];

const nextConfig: NextConfig = {
  async redirects() {
    return LEGACY.map(([source, destination]) => ({ source, destination, permanent: true }));
  },
  /* config options here */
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
