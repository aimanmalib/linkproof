import type { NextConfig } from "next";

// The /demo/ fixtures are static files (public/demo/<id>/index.html, written by scripts/demo-pages.mjs) served at
// /demo/<id> with no trailing slash and no redirect (D19). Their headers are part of the fixture: the noindex page also
// sends X-Robots-Tag, and no-transform keeps a CDN from rewriting the HTML the Jira app is meant to read.
const DEMO_CACHE = "public, max-age=300, no-transform";

// BUILD_STANDALONE=1 is set by the Dockerfile only; `next start` (used by e2e) wants the default output.
const nextConfig: NextConfig = {
  output: process.env.BUILD_STANDALONE === "1" ? "standalone" : undefined,
  poweredByHeader: false,
  devIndicators: false,
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/demo", destination: "/demo/index.html" },
        { source: "/demo/:id((?!assets$)[a-z-]+)", destination: "/demo/:id/index.html" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async headers() {
    return [
      { source: "/demo/:path*", headers: [{ key: "Cache-Control", value: DEMO_CACHE }] },
      { source: "/demo/noindex", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },
};

export default nextConfig;
