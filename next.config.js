/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // ASBL CDN — used for brand assets (logo, hero imagery) where we
    // reference remote URLs instead of bundling.
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.asbl.in' }],
  },
};

module.exports = nextConfig;
