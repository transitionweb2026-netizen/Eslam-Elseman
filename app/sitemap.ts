import type { MetadataRoute } from "next";
import { locales, type Locale } from "@/content/types";
import { getPublishedSite } from "@/lib/cms/source";
import { pagePath, pages, serviceHref, siteUrl } from "@/lib/site";

/** Published, indexable pages, procedures and articles, each with its language versions. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const main = await getPublishedSite("ar");
  const active: Locale[] = main.other ? [...locales] : ["ar"];
  const sites = await Promise.all(active.map(getPublishedSite));
  const alternates = (paths: Partial<Record<Locale, string>>) =>
    Object.keys(paths).length > 1
      ? { alternates: { languages: Object.fromEntries(Object.entries(paths).map(([locale, path]) => [locale, `${siteUrl}${path}`])) } }
      : {};

  const pageEntries = pages.flatMap((page) =>
    active.flatMap((locale) => {
      const entry = main.pages[page];
      if (!entry || entry.seo.noindex) return [];
      const paths = Object.fromEntries(active.map((l) => [l, `/${l}${pagePath[page]}`]));
      return [
        {
          url: `${siteUrl}/${locale}${pagePath[page]}`,
          changeFrequency: "monthly" as const,
          priority: page === "home" ? (locale === "ar" ? 1 : 0.9) : locale === "ar" ? 0.8 : 0.7,
          ...alternates(paths),
        },
      ];
    }),
  );
  const serviceEntries =
    main.pages.services && !main.pages.services.seo.noindex
      ? sites.flatMap((site) =>
          site.services
            .filter((item) => item.href)
            .map((item) => ({
              url: `${siteUrl}${serviceHref(site.locale, item.id)}`,
              changeFrequency: "monthly" as const,
              priority: site.locale === "ar" ? 0.7 : 0.6,
              ...alternates(Object.fromEntries(active.map((locale) => [locale, serviceHref(locale, item.id)]))),
            })),
        )
      : [];
  const articleEntries = main.pages.articles
    ? sites.flatMap((site) =>
        site.articles
          .filter((article) => article.hasBody && !article.noindex)
          .map((article) => {
            const path = (locale: Locale, slug: string) => `/${locale}${pagePath.articles}/${encodeURIComponent(slug)}`;
            return {
              url: `${siteUrl}${path(site.locale, article.slug)}`,
              ...(article.publishedOn && { lastModified: article.publishedOn }),
              changeFrequency: "yearly" as const,
              priority: 0.6,
              ...alternates({
                [site.locale]: path(site.locale, article.slug),
                ...(site.other && article.otherHasBody && { [site.other]: path(site.other, article.otherSlug) }),
              }),
            };
          }),
      )
    : [];
  return [...pageEntries, ...serviceEntries, ...articleEntries];
}
