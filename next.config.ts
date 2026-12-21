import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  experimental: {
    // Branded 404 for unknown URLs: the root layout lives under app/[lang].
    globalNotFound: true,
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 90],
    // Thumbnails of published YouTube videos (content/media.ts, content/testimonials.ts).
    remotePatterns: [new URL("https://i.ytimg.com/vi/**")],
  },
  async redirects() {
    // Arabic is the default language of the site.
    return [{ source: "/", destination: "/ar", permanent: false }];
  },
  turbopack: {
    // Pin the workspace root to this project: a parent folder contains an
    // unrelated package-lock.json that Next.js would otherwise pick as root.
    root: path.resolve(__dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
