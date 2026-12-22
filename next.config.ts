import path from "node:path";
import type { NextConfig } from "next";

/** Supabase Storage, once NEXT_PUBLIC_SUPABASE_URL is set (.env.example). */
const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL) : null;
const isLocalSupabase = supabase !== null && ["localhost", "127.0.0.1"].includes(supabase.hostname);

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
    remotePatterns: [
      // Thumbnails of published YouTube videos.
      new URL("https://i.ytimg.com/vi/**"),
      ...(supabase ? [new URL("/storage/v1/object/public/media/**", supabase)] : []),
    ],
    // Next.js refuses to load images from this computer unless it is told to.
    dangerouslyAllowLocalIP: isLocalSupabase,
    // Uploaded files never change under the same address: a replacement gets a new one.
    minimumCacheTTL: 2678400,
  },
  async headers() {
    const common = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
    ];
    const admin = [
      { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
      { key: "Referrer-Policy", value: "same-origin" },
    ];
    return [
      { source: "/:path*", headers: common },
      { source: "/admin/:path*", headers: admin },
      { source: "/api/admin/:path*", headers: admin },
    ];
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
