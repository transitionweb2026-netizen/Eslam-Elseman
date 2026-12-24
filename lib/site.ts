import type { Locale } from "@/content/types";
import { resolveSiteUrl } from "./site-url";

/** Public origin of the site, used for canonical URLs, sitemap and structured data (lib/site-url.ts). */
export const siteUrl = resolveSiteUrl();

/** A path on this site as a full address; full addresses stay as they are. */
export const absoluteUrl = (path: string) => (/^https?:/.test(path) ? path : `${siteUrl}${path}`);

/** The six main pages, in navigation order. */
export const pages = ["home", "about", "services", "videos", "articles", "contact"] as const;
export type PageKey = (typeof pages)[number];
export type InnerPage = Exclude<PageKey, "home">;

/** Path of each page below the locale prefix. */
export const pagePath: Record<PageKey, string> = {
  home: "",
  about: "/about",
  services: "/services",
  videos: "/videos",
  articles: "/articles",
  contact: "/contact",
};

/**
 * Localized link to a page, optionally with query parameters and a hash,
 * e.g. pageHref("ar", "services", { query: { category: "laparoscopic" }, hash: "procedures" }).
 */
export function pageHref(
  locale: Locale,
  page: PageKey,
  options: { query?: Record<string, string>; hash?: string } = {},
) {
  const query = options.query ? `?${new URLSearchParams(options.query)}` : "";
  const hash = options.hash ? `#${options.hash}` : "";
  return `/${locale}${pagePath[page]}${query}${hash}`;
}

/** Own page of a procedure, e.g. /ar/services/thyroid. Its popup shows the same address. */
export const serviceHref = (locale: Locale, slug: string) => `/${locale}${pagePath.services}/${encodeURIComponent(slug)}`;

/** Anchors that several pages link to. */
export const anchors = {
  procedures: "procedures",
  booking: "booking",
} as const;

/** Brand artwork generated from the supplied logo (transparent PNGs in public/brand). */
export const brandImages = {
  /** Figure + ring only. */
  mark: { src: "/brand/logo-mark.png", width: 735, height: 720 },
  /** Figure + scalpel baseline. */
  symbol: { src: "/brand/logo-symbol.png", width: 900, height: 692 },
  /** Complete logo with wordmark and tagline. */
  full: { src: "/brand/logo-full.png", width: 1200, height: 1104 },
  /** Social share card (Open Graph / Twitter). */
  og: { src: "/brand/og-image.png", width: 1200, height: 630 },
} as const;
