import type { NextConfig } from "next";

import { PHOTO_HOST, PHOTO_PATH } from "./lib/photo-links";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Team photos are links to CRM's website (lib/photo-links.ts), never uploads.
    remotePatterns: [
      {
        protocol: "https",
        hostname: PHOTO_HOST,
        port: "",
        pathname: `${PHOTO_PATH}**`,
        search: "",
      },
    ],
  },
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
