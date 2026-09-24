import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@mlbb/shared", "@mlbb/ui", "@mlbb/api-client"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
