import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets a phone on the same Wi-Fi use the dev server. No effect on the live site.
  allowedDevOrigins: ["192.168.*.*"],
  // Safari sometimes runs an old copy of a script after a change, which then does not match the page. The live site is not affected: its file names change with every version.
  ...(process.env.NODE_ENV === "development" && { headers: async () => [{ source: "/_next/static/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] }] }),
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
