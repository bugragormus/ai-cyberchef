import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keeps the app ready for Docker / Google Cloud Run while staying clean on Vercel & Cloudflare
  output: process.env.BUILD_STANDALONE === "true" ? "standalone" : undefined,
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
