import type { MetadataRoute } from "next";
import { locales } from "@/content/types";
import { pagePath, pages, siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.flatMap((page) =>
    locales.map((locale) => ({
      url: `${siteUrl}/${locale}${pagePath[page]}`,
      changeFrequency: "monthly" as const,
      priority: page === "home" ? (locale === "ar" ? 1 : 0.9) : locale === "ar" ? 0.8 : 0.7,
      alternates: {
        languages: Object.fromEntries(locales.map((l) => [l, `${siteUrl}/${l}${pagePath[page]}`])),
      },
    })),
  );
}
