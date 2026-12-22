import type { Locale } from "@/content/types";

/**
 * Links are stored without a language: "/contact#booking", "#faq",
 * "https://…", "mailto:…", "tel:…". Anything else (javascript:, data:, …) is refused.
 */
export function isSafeHref(href: string): boolean {
  if (/[\u0000-\u0020\\]/.test(href)) return false;
  if (href.startsWith("//")) return false;
  if (/^[/#]/.test(href)) return true;
  if (/^(mailto|tel):[^/]/i.test(href)) return true;
  try {
    const url = new URL(href);
    return (url.protocol === "https:" || url.protocol === "http:") && url.hostname.includes(".");
  } catch {
    return false;
  }
}

/** Address for one language, or null when there is no usable link. */
export function localizeHref(href: unknown, locale: Locale): string | null {
  if (typeof href !== "string" || !href || !isSafeHref(href)) return null;
  if (!href.startsWith("/")) return href;
  // Already carries a language, e.g. a link that must always open the Arabic page.
  if (/^\/(ar|en)(?=[/?#]|$)/.test(href)) return href;
  return href === "/" ? `/${locale}` : `/${locale}${href.startsWith("/?") || href.startsWith("/#") ? href.slice(1) : href}`;
}

/** "/contact#booking" -> "/contact"; null for anything that is not an internal page. */
export function internalPath(href: string): string | null {
  if (!href.startsWith("/") || href.startsWith("//")) return null;
  const path = href.replace(/[?#].*$/, "").replace(/\/$/, "");
  return path || "/";
}

export const isHttpUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
};
