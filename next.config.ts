import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // GitHub Pages serves plain files under /<repo>: no server, so no Cache Components or image optimizer.
  output: "export",
  basePath: process.env.NEXT_PUBLIC_BASE_PATH ?? "",
  images: { unoptimized: true },
  experimental: {
    // ~12 KB of CSS goes inline in the HTML: no render-blocking stylesheet request before first paint.
    inlineCss: true,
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
