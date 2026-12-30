/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    agentFeedback: true,
  },
  poweredByHeader: false,
  // Cache Components is off on purpose: with it on, missing products answer with
  // status 200 and redirects happen in the browser. Google needs a real 404 and 308.
  images: {
    localPatterns: [{ pathname: "/images/**" }, { pathname: "/media/**" }],
    qualities: [75, 85],
  },
  async redirects() {
    return [{ source: "/find-my-fragrance", destination: "/shop", permanent: true }];
  },
  async headers() {
    return [
      {
        source: "/((?!_next/).*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      { source: "/images/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }] },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
