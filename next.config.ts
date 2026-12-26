import type { NextConfig } from "next";

const apiOrigin =
  process.env.API_PROXY_URL?.replace(/\/$/, "") || "http://127.0.0.1:8080";

const nextConfig: NextConfig = {
  reactCompiler: true,
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${apiOrigin}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
