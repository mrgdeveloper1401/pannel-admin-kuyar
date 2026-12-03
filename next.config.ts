import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  output: "standalone",
  typescript: {
    ignoreBuildErrors: true,
  },

  allowedDevOrigins: ['10.125.189.253']
};

export default nextConfig;
