import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@mlbb/shared", "@mlbb/ui", "@mlbb/api-client"],
  images: {
    unoptimized: true,
  },
  async rewrites() {
    // Proxy /api/v1/* to the API server in development.
    // In production, the API is served from the same domain (same-origin),
    // so these rewrites are no-ops when the API is on the same origin.
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
    return [
      {
        source: "/api/v1/:path*",
        destination: `${apiBaseUrl}/api/v1/:path*`,
      },
    ];
  },
};

export default nextConfig;
