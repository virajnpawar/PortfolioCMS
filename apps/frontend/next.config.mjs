/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // shared-types ships as TS source — let Next transpile it.
  transpilePackages: ["@portfolio/shared-types"],
  // isomorphic-dompurify bundles jsdom, which reads asset files (e.g.
  // default-stylesheet.css) relative to its install location at runtime. Keep it
  // external so it's required from node_modules instead of bundled into .next.
  serverExternalPackages: ["isomorphic-dompurify"],
  images: {
    // R2/CDN hostnames added in Phase 2 when media rendering lands.
    remotePatterns: [],
  },
  webpack: (config) => {
    // shared-types source uses `.js` ESM specifiers (NodeNext convention). When a
    // runtime value (not just a type) is imported from it, webpack must resolve
    // those against the `.ts` sources — map the extensions so it can.
    config.resolve.extensionAlias = {
      ".js": [".ts", ".tsx", ".js"],
      ".mjs": [".mts", ".mjs"],
    };
    return config;
  },
};

export default nextConfig;
