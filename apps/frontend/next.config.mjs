/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // shared-types ships as TS source — let Next transpile it.
  transpilePackages: ["@portfolio/shared-types"],
  images: {
    // R2/CDN hostnames added in Phase 2 when media rendering lands.
    remotePatterns: [],
  },
};

export default nextConfig;
