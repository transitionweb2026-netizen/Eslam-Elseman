import type { Metadata } from "next";
import { doctor } from "@/content/doctor";
import { locales, type Locale } from "@/content/types";
import { getDictionary, otherLocale } from "./i18n";
import { brandImages, pagePath, type PageKey } from "./site";

/**
 * Per-page metadata: title, description, canonical and hreflang alternates,
 * and complete Open Graph / Twitter cards (a page's openGraph object replaces
 * the layout's, so it is always built in full here).
 */
export function pageMetadata(locale: Locale, page: PageKey): Metadata {
  const t = getDictionary(locale);
  const path = pagePath[page];
  const url = `/${locale}${path}`;

  const title = page === "home" ? t.meta.title : `${t.pages[page].label} | ${doctor.name[locale]}`;
  const description = page === "home" ? t.meta.description : t.pages[page].description;

  const { src, width, height } = brandImages.og;
  const image = { url: src, width, height, alt: `${doctor.name[locale]} — ${doctor.specialty[locale]}` };

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: url,
      languages: {
        ...Object.fromEntries(locales.map((l) => [l, `/${l}${path}`])),
        "x-default": `/ar${path}`,
      },
    },
    openGraph: {
      type: "website",
      url,
      siteName: doctor.name[locale],
      title,
      description,
      locale: t.meta.ogLocale,
      alternateLocale: [getDictionary(otherLocale(locale)).meta.ogLocale],
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
