import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  serverExternalPackages: ["youtube-transcript"],
  experimental: {
    cpus: 2,
  },
};

export default nextConfig;
