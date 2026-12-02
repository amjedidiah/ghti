import type { NextConfig } from "next";

import { PHOTO_HOST, PHOTO_PATH } from "./lib/photo-links";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Served as they are: Vercel's image optimisation answered 402 Payment
    // Required on Hobby (2 Dec 2026), and photos are already sized (public/team/
    // holds 256px WebP). Turning it back on would be a paid feature.
    unoptimized: true,
    // Team photos may also link to CRM's website (lib/photo-links.ts), never uploads.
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
