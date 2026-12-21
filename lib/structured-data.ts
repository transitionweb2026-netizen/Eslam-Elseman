import { clinic, doctor, social } from "@/content/doctor";
import type { Locale } from "@/content/types";
import type { Dictionary } from "@/content/dictionaries/ar";
import { brandImages, pagePath, siteUrl, type InnerPage } from "./site";

/**
 * Schema.org graphs. Only confirmed facts are emitted: contact details and
 * address are added automatically once supplied in content/doctor.ts.
 */

const physicianId = `${siteUrl}/#physician`;
const websiteId = `${siteUrl}/#website`;

function physician(locale: Locale, t: Dictionary) {
  const node: Record<string, unknown> = {
    "@type": "Physician",
    "@id": physicianId,
    name: doctor.name[locale],
    description: t.meta.description,
    url: `${siteUrl}/${locale}`,
    image: `${siteUrl}${brandImages.full.src}`,
    logo: `${siteUrl}${brandImages.full.src}`,
    medicalSpecialty: "https://schema.org/Surgical",
  };
  if (clinic.phone) node.telephone = clinic.phone;
  if (clinic.email) node.email = clinic.email;
  if (clinic.address) node.address = { "@type": "PostalAddress", streetAddress: clinic.address[locale] };
  if (clinic.mapUrl) node.hasMap = clinic.mapUrl;
  const profiles = Object.values(social).filter((url) => url !== null);
  if (profiles.length) node.sameAs = profiles;
  return node;
}

/** Home page: the website and the physician. */
export function homeGraph(locale: Locale, t: Dictionary) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: `${siteUrl}/${locale}`,
        name: doctor.name[locale],
        inLanguage: locale,
        publisher: { "@id": physicianId },
      },
      physician(locale, t),
    ],
  };
}

/** Inner pages: a WebPage with its breadcrumb; About adds the physician, Contact the FAQ. */
export function pageGraph(locale: Locale, t: Dictionary, page: InnerPage) {
  const url = `${siteUrl}/${locale}${pagePath[page]}`;
  const graph: Record<string, unknown>[] = [
    {
      "@type": page === "about" ? "AboutPage" : page === "contact" ? "ContactPage" : "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: t.pages[page].label,
      description: t.pages[page].description,
      inLanguage: locale,
      isPartOf: { "@id": websiteId },
      breadcrumb: { "@id": `${url}#breadcrumb` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t.nav.home, item: `${siteUrl}/${locale}` },
        { "@type": "ListItem", position: 2, name: t.pages[page].label, item: url },
      ],
    },
  ];

  if (page === "about") graph.push(physician(locale, t));

  if (page === "contact") {
    const faqItems = [...t.faq.items];
    if (clinic.address && clinic.hours) {
      faqItems.push({ q: t.faq.clinic.q, a: `${clinic.address[locale]} — ${clinic.hours[locale]}` });
    }
    graph.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      inLanguage: locale,
      mainEntity: faqItems.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}

/** Serialise JSON-LD safely for inline <script> output. */
export const toJsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
