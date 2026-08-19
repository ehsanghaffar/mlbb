import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@mlbb/shared", "@mlbb/ui"],
  // images: {
  //   unoptimized: true,
  // },
};

export default nextConfig;
