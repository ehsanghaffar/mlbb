import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@mlbb/api-client",
    "@mlbb/db",
    "@mlbb/shared",
    "@mlbb/ui",
  ],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
