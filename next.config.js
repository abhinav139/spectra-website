/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // ASBL CDN — used for brand assets (logo, hero imagery) where we
    // reference remote URLs instead of bundling.
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.asbl.in' }],
  },
  experimental: {
    // The chat API route reads the KB markdown with fs at runtime. Force Vercel
    // to bundle those files into the function (they aren't traced automatically).
    outputFileTracingIncludes: {
      '/api/chat': ['./kb/v4/**/*'],
    },
  },
};

module.exports = nextConfig;
