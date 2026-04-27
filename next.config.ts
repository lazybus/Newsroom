import type { NextConfig } from "next";

const devHostname = process.env.NEXT_PUBLIC_DEV_HOSTNAME ?? "cory-pc";
const allowedDevHosts = ["localhost", "127.0.0.1", devHostname];

const nextConfig: NextConfig = {
  allowedDevOrigins: allowedDevHosts,
  experimental: {
    serverActions: {
      allowedOrigins: allowedDevHosts,
    },
  },
};

export default nextConfig;
