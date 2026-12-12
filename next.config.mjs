import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  outputFileTracingRoot: projectRoot,
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "tour-costa-rica\\.vercel\\.app" }],
        destination: "https://costaricatravelandliving.com/:path*",
        permanent: true
      },
      { source: "/", destination: "/en", permanent: true },
      { source: "/blog", destination: "/en/blog", permanent: true }
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Content-Security-Policy", value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'" }
      ] },
      ...["/admin/:path*", "/api/admin/:path*"].map(source => ({
        source, headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Cache-Control", value: "private, no-store" }
        ]
      }))
    ];
  }
};

export default nextConfig;
