import type { Metadata } from "next";
import type { Locale } from "@/content/types";
import type { Picture } from "@/lib/images";
import type { Site, SiteArticle } from "@/lib/cms/site";
import type { ServiceItem } from "@/lib/services";
import { absoluteUrl, brandImages, pagePath, serviceHref, siteUrl, type PageKey } from "./site";
import { summarize } from "./text";

type Card = {
  site: Site;
  type: "website" | "article";
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: Picture | null;
  twitterCard: "summary" | "summary_large_image";
  canonical: string;
  /** Addresses of the language versions that exist. */
  languages: Partial<Record<Locale, string>>;
  noindex: boolean;
};

/** Complete metadata: a page's openGraph object replaces the layout's, so it is always built in full here. */
function build({ site, type, title, description, ogTitle, ogDescription, ogImage, twitterCard, canonical, languages, noindex }: Card): Metadata {
  const { locale, settings, doctor } = site;
  const share = ogImage ?? settings.ogImage;
  const image = share
    ? { url: absoluteUrl(share.src.src), width: share.src.width, height: share.src.height, alt: share.alt || ogTitle }
    : { url: brandImages.og.src, width: brandImages.og.width, height: brandImages.og.height, alt: `${doctor.name} — ${doctor.specialty}` };
  const fallback = languages[settings.defaultLocale] ?? languages[locale];
  // One of a pair of alternates only makes sense with its counterpart.
  const alternates = Object.keys(languages).length > 1 ? { ...languages, "x-default": fallback } : undefined;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical, languages: alternates },
    robots: noindex || site.origin === "draft" ? { index: false, follow: site.origin !== "draft" } : { index: true, follow: true },
    openGraph: {
      type,
      url: canonical,
      siteName: settings.name,
      title: ogTitle,
      description: ogDescription,
      locale: site.t.common.ogLocale,
      alternateLocale: Object.keys(languages).length > 1 ? [locale === "ar" ? "en_US" : "ar_EG"] : undefined,
      images: [image],
    },
    twitter: { card: twitterCard, title: ogTitle, description: ogDescription, images: [image] },
  };
}

export function pageMetadata(site: Site, page: PageKey): Metadata {
  const entry = site.pages[page];
  if (!entry) return {};
  const path = pagePath[page];
  const { seo } = entry;
  return build({
    site,
    type: "website",
    title: seo.title,
    description: seo.description,
    ogTitle: seo.ogTitle,
    ogDescription: seo.ogDescription,
    ogImage: seo.ogImage,
    twitterCard: seo.twitterCard,
    canonical: seo.canonical ?? `/${site.locale}${path}`,
    languages: { [site.locale]: `/${site.locale}${path}`, ...(site.other && { [site.other]: `/${site.other}${path}` }) },
    noindex: seo.noindex,
  });
}

export function articleMetadata(site: Site, article: SiteArticle): Metadata {
  const href = (locale: Locale, slug: string) => `/${locale}${pagePath.articles}/${encodeURIComponent(slug)}`;
  const title = article.seoTitle || `${article.title} | ${site.settings.name}`;
  // The summary has no length limit; search results show about 160 characters.
  const description = article.seoDescription || summarize(article.excerpt);
  return build({
    site,
    type: "article",
    title,
    description,
    ogTitle: article.seoTitle || article.title,
    ogDescription: description,
    ogImage: article.ogImage,
    twitterCard: "summary_large_image",
    canonical: article.canonical ?? href(site.locale, article.slug),
    languages: {
      [site.locale]: href(site.locale, article.slug),
      ...(site.other && article.otherHasBody && { [site.other]: href(site.other, article.otherSlug) }),
    },
    // Without its full text the page is only a summary: keep it out of search results.
    noindex: article.noindex || !article.hasBody,
  });
}

/** A procedure's own page: its name and summary, with the services page's indexing choice. */
export function serviceMetadata(site: Site, item: ServiceItem & { href: string }): Metadata {
  const title = `${item.name} | ${site.settings.name}`;
  return build({
    site,
    type: "website",
    title,
    description: item.summary,
    ogTitle: item.name,
    ogDescription: item.summary,
    // The charcoal frame shown for a missing photo is no share card.
    ogImage: item.image.src.src.startsWith("/brand/") ? null : item.image,
    twitterCard: "summary_large_image",
    canonical: item.href,
    languages: { [site.locale]: item.href, ...(site.other && { [site.other]: serviceHref(site.other, item.id) }) },
    noindex: site.pages.services?.seo.noindex ?? true,
  });
}

export const siteOrigin = new URL(siteUrl);
