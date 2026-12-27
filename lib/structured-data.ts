import type { Site, SiteArticle } from "@/lib/cms/site";
import type { ServiceItem } from "@/lib/services";
import { absoluteUrl, brandImages, pagePath, siteUrl, type InnerPage, type PageKey } from "./site";
import { summarize } from "./text";

/**
 * Schema.org graphs. Only confirmed facts are emitted: contact details, address and
 * profiles appear once they are filled in the settings. Never ratings or reviews.
 */

const physicianId = `${siteUrl}/#physician`;
const websiteId = `${siteUrl}/#website`;

function physician(site: Site) {
  const { clinic, doctor, locale, settings } = site;
  const logo = absoluteUrl(settings.logoSymbol?.src.src ?? brandImages.full.src);
  const node: Record<string, unknown> = {
    "@type": "Physician",
    "@id": physicianId,
    name: doctor.name,
    description: doctor.bioShort || settings.seoDescription,
    url: `${siteUrl}/${locale}`,
    image: doctor.portrait && !doctor.portraitIsStandIn ? absoluteUrl(doctor.portrait.src.src) : logo,
    logo,
    medicalSpecialty: "https://schema.org/Surgical",
  };
  if (clinic.phone) node.telephone = clinic.phone;
  if (clinic.email) node.email = clinic.email;
  if (clinic.address) node.address = { "@type": "PostalAddress", streetAddress: clinic.address };
  if (clinic.mapUrl) node.hasMap = clinic.mapUrl;
  if (clinic.position) node.geo = { "@type": "GeoCoordinates", ...clinic.position };
  const profiles = Object.values(site.social).filter((url) => url !== null);
  if (profiles.length) node.sameAs = profiles;
  return node;
}

/** Home page: the website and the physician. */
function homeGraph(site: Site) {
  return [
    {
      "@type": "WebSite",
      "@id": websiteId,
      url: `${siteUrl}/${site.locale}`,
      name: site.settings.name,
      inLanguage: site.locale,
      publisher: { "@id": physicianId },
    },
    physician(site),
  ];
}

const crumbs = (id: string, items: { name: string; item: string }[]) => ({
  "@type": "BreadcrumbList",
  "@id": id,
  itemListElement: items.map((entry, i) => ({ "@type": "ListItem", position: i + 1, ...entry })),
});

/** Inner pages: a WebPage with its breadcrumb; the physician on About, plus FAQs and videos where shown. */
function innerGraph(site: Site, page: InnerPage) {
  const { locale, t } = site;
  const { label = "", seo } = site.pages[page] ?? {};
  const url = `${siteUrl}/${locale}${pagePath[page]}`;
  const graph: Record<string, unknown>[] = [
    {
      "@type": page === "about" ? "AboutPage" : page === "contact" ? "ContactPage" : "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: label,
      description: seo?.description,
      inLanguage: locale,
      isPartOf: { "@id": websiteId },
      breadcrumb: { "@id": `${url}#breadcrumb` },
    },
    crumbs(`${url}#breadcrumb`, [
      { name: t.common.breadcrumbHome, item: `${siteUrl}/${locale}` },
      { name: label, item: url },
    ]),
  ];
  if (page === "about") graph.push(physician(site));
  return graph;
}

/** The questions of a page's FAQ section. */
function faqGraph(site: Site, page: PageKey) {
  const section = site.pages[page]?.sections.find((entry) => entry.type === "faq");
  if (!section) return [];
  const items = site.faqs.filter((item) => item.pages.includes(page)).map(({ q, a }) => ({ q, a }));
  const { address, hours } = site.clinic;
  if (section.data.show_clinic && section.data.clinic_question && address && hours) {
    items.push({ q: section.data.clinic_question, a: `${address} — ${hours}` });
  }
  if (items.length === 0) return [];
  return [
    {
      "@type": "FAQPage",
      "@id": `${siteUrl}/${site.locale}${pagePath[page]}#faq`,
      inLanguage: site.locale,
      mainEntity: items.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
    },
  ];
}

/** Real, playable videos only: a cover without a video is not described as one. */
function videoGraph(site: Site, page: PageKey) {
  if (page !== "videos") return [];
  return site.videos
    .filter((video) => video.source && video.source.kind !== "link" && video.publishedAt)
    .map((video) => ({
      "@type": "VideoObject",
      "@id": `${siteUrl}/${site.locale}${pagePath.videos}#${video.slug}`,
      name: video.seoTitle || video.title,
      description: video.seoDescription || video.description,
      thumbnailUrl: absoluteUrl(video.cover.src.src),
      uploadDate: video.publishedAt,
      inLanguage: site.locale,
      ...(video.source?.kind === "youtube" ? { embedUrl: `https://www.youtube.com/embed/${video.source.id}` } : { contentUrl: video.source?.url }),
    }));
}

/** Structured data of a page, or null when it is switched off for that page. */
export function pageGraph(site: Site, page: PageKey) {
  if (!site.pages[page]?.seo.structuredData) return null;
  return {
    "@context": "https://schema.org",
    "@graph": [...(page === "home" ? homeGraph(site) : innerGraph(site, page)), ...faqGraph(site, page), ...videoGraph(site, page)],
  };
}

export function articleGraph(site: Site, article: SiteArticle) {
  const { locale, t } = site;
  const list = `${siteUrl}/${locale}${pagePath.articles}`;
  const url = `${list}/${encodeURIComponent(article.slug)}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        url,
        headline: article.title,
        description: article.seoDescription || summarize(article.excerpt, 300),
        image: absoluteUrl(article.cover.src.src),
        inLanguage: locale,
        ...(article.publishedOn && { datePublished: article.publishedOn }),
        ...(article.author && { author: { "@type": "Person", name: article.author } }),
        publisher: { "@id": physicianId },
        isPartOf: { "@id": websiteId },
      },
      physician(site),
      crumbs(`${url}#breadcrumb`, [
        { name: t.common.breadcrumbHome, item: `${siteUrl}/${locale}` },
        { name: site.pages.articles?.label ?? "", item: list },
        { name: article.title, item: url },
      ]),
    ],
  };
}

/** A procedure's own page: the procedure, its page and the breadcrumb. Only fields the content provides. */
export function serviceGraph(site: Site, item: ServiceItem & { href: string }) {
  const { locale, t } = site;
  const list = `${siteUrl}/${locale}${pagePath.services}`;
  const url = `${siteUrl}${item.href}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: item.name,
        description: item.summary,
        inLanguage: locale,
        isPartOf: { "@id": websiteId },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        mainEntity: { "@id": `${url}#procedure` },
      },
      {
        "@type": "MedicalProcedure",
        "@id": `${url}#procedure`,
        name: item.name,
        description: item.summary,
        url,
        ...(!item.image.src.src.startsWith("/brand/") && { image: absoluteUrl(item.image.src.src) }),
        inLanguage: locale,
      },
      crumbs(`${url}#breadcrumb`, [
        { name: t.common.breadcrumbHome, item: `${siteUrl}/${locale}` },
        { name: site.pages.services?.label ?? "", item: list },
        { name: item.name, item: url },
      ]),
    ],
  };
}

/** Serialise JSON-LD safely for inline <script> output. */
export const toJsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
