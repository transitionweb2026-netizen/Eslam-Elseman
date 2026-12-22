import type { StaticImageData } from "next/image";
import { getDictionary, otherLocale } from "@/lib/i18n";
import { pagePath, pages as pageKeys, pageHref, anchors, type PageKey } from "@/lib/site";
import { networks, type Network } from "@/content/doctor";
import type { Locale } from "@/content/types";
import type { Picture } from "@/lib/images";
import type { ArticleItem, TopicOption, VideoItem } from "@/lib/media";
import type { CategoryOption, ServiceItem } from "@/lib/services";
import { parseVideo } from "@/lib/video";
import type { Field, Fields, FieldValues } from "./fields";
import { colorVariables } from "./colors";
import { applyTexts, interfaceTexts, type UiTexts } from "./interface-texts";
import { internalPath, isHttpUrl, localizeHref } from "./links";
import type { ContentRecord, ContentSource, MediaRow } from "./records";
import { isSectionType, sectionDefinition, type SectionType, type SectionValues, type Surface } from "./sections";
import { fallbackBlur, mediaUrl } from "./media-url";
import { sampleCredits } from "./samples";

/**
 * Turns content records (from the database, a draft preview or the bundled files)
 * into everything the website needs for one language. Pure and serializable, so
 * the result can be cached.
 */

export type NavItem = { id: string; label: string; href: string; path: string | null };
export type Fact = { id: string; text: string; period: string };
export type Credit = { key: string; alt: string; creator: string | null; license: string; source: string };
export type TestimonialItem = {
  id: string;
  kind: "written" | "video";
  quote: string;
  title: string;
  author: string;
  src: string | null;
  orientation?: "portrait" | "landscape";
  cover: Picture | null;
  service: string | null;
};
export type SpecialtyItem = { id: string; slug: string; name: string; description: string; icon: string; image: Picture; services: string[] };
export type FaqItem = { id: string; q: string; a: string; pages: string[] };

export type SiteSection<T extends SectionType = SectionType> = {
  [K in T]: { id: string; type: K; surface: Surface; data: SectionValues<K> };
}[T];

export type SitePage = {
  key: PageKey;
  label: string;
  seo: {
    title: string;
    description: string;
    ogTitle: string;
    ogDescription: string;
    ogImage: Picture | null;
    canonical: string | null;
    twitterCard: "summary" | "summary_large_image";
    noindex: boolean;
    structuredData: boolean;
  };
  sections: SiteSection[];
};

export type ArticleMeta = {
  id: string;
  slug: string;
  /** Address in the other language, when that version has text. */
  otherSlug: string;
  hasBody: boolean;
  otherHasBody: boolean;
  tags: string[];
  author: string;
  publishedOn: string | null;
  seoTitle: string;
  seoDescription: string;
  canonical: string | null;
  ogImage: Picture | null;
  noindex: boolean;
};
export type SiteArticle = ArticleItem & ArticleMeta;
export type SiteVideo = VideoItem & { featured: boolean; publishedAt: string | null; seoTitle: string; seoDescription: string };

export type Site = {
  origin: ContentSource["origin"];
  locale: Locale;
  /** The other language, or null while only one is switched on. */
  other: Locale | null;
  t: UiTexts;
  settings: {
    name: string;
    brandLine: string;
    seoTitle: string;
    seoDescription: string;
    ogImage: Picture | null;
    logoMark: Picture | null;
    logoSymbol: Picture | null;
    favicon: Picture | null;
    colors: Record<string, string> | null;
    defaultLocale: Locale;
    booking: { enabled: boolean; save: boolean; whatsapp: boolean };
  };
  doctor: {
    name: string;
    shortName: string;
    specialty: string;
    title: string | null;
    bioShort: string;
    bio: string;
    portrait: Picture | null;
    portraitIsStandIn: boolean;
    gallery: Picture[];
    years: number | null;
  } & Record<FactList, Fact[]>;
  clinic: {
    phones: string[];
    phone: string | null;
    whatsapp: string | null;
    email: string | null;
    address: string | null;
    hours: string | null;
    mapUrl: string | null;
    position: { latitude: number; longitude: number } | null;
  };
  social: Record<Network, string | null>;
  nav: { header: NavItem[]; footer: NavItem[]; button: NavItem | null };
  footer: {
    tagline: string;
    pagesTitle: string;
    contactTitle: string;
    wordmark: string | null;
    copyright: string;
    disclaimer: string;
    button: { label: string; href: string } | null;
    credits: { title: string; note: string; items: Credit[] } | null;
  };
  pages: Partial<Record<PageKey, SitePage>>;
  specialties: SpecialtyItem[];
  serviceCategories: CategoryOption[];
  services: ServiceItem[];
  videoTopics: TopicOption[];
  videos: SiteVideo[];
  articleTopics: TopicOption[];
  articles: SiteArticle[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
  /** Steps of the patient journey, used by the "steps" statistic. */
  journeySteps: number;
};

const factLists = ["qualifications", "education", "experience", "memberships", "hospitals", "expertise", "achievements"] as const;
export type FactList = (typeof factLists)[number];

const pad = (n: number) => String(n).padStart(2, "0");
const str = (value: unknown) => (typeof value === "string" ? value : "");
const orNull = (value: unknown) => str(value).trim() || null;
const strings = (value: unknown) => (Array.isArray(value) ? value.filter((v): v is string => typeof v === "string" && v.trim() !== "") : []);
const objects = (value: unknown) =>
  Array.isArray(value) ? value.filter((v): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v)) : [];

/** Everything needed to resolve fields in one language. */
export type ResolveContext = {
  locale: Locale;
  picture: (id: unknown) => Picture | null;
  file: (id: unknown) => string | null;
  /** Address for one language; null for an unsafe link or a page that is not published. */
  href: (value: unknown) => string | null;
};

/** `offline`: paths of the site's pages that are not published, e.g. "/about". */
export function createContext(locale: Locale, media: MediaRow[], offline: ReadonlySet<string> = new Set()): ResolveContext {
  const byId = new Map(media.map((row) => [row.id, row]));
  return {
    locale,
    href(value) {
      const path = typeof value === "string" ? internalPath(value) : null;
      return path && offline.has(path) ? null : localizeHref(value, locale);
    },
    picture(id) {
      const row = typeof id === "string" ? byId.get(id) : undefined;
      if (!row || row.kind !== "image") return null;
      const src: StaticImageData = row.bundled ?? {
        src: mediaUrl(row.storage_path),
        width: row.width ?? 1600,
        height: row.height ?? 1067,
        blurDataURL: row.blur_data_url ?? fallbackBlur,
      };
      return { src, alt: row[`alt_${locale}`], position: row.position || "50% 50%", mirror: row.mirror_rtl };
    },
    file(id) {
      const row = typeof id === "string" ? byId.get(id) : undefined;
      return row && row.kind === "video" ? mediaUrl(row.storage_path) : null;
    },
  };
}

function resolveField(name: string, field: Field, data: Record<string, unknown>, ctx: ResolveContext): unknown {
  const value = field.localized ? data[`${name}_${ctx.locale}`] : data[name];
  switch (field.kind) {
    case "text":
    case "plain":
      return str(value);
    case "lines":
    case "plain_lines":
    case "choices":
    case "refs":
      return strings(value);
    case "image":
      return ctx.picture(value);
    case "images":
      return strings(value).map(ctx.picture).filter((p) => p !== null);
    case "file":
      return ctx.file(value);
    case "link":
      return ctx.href(value);
    case "toggle":
      return typeof value === "boolean" ? value : field.initial;
    case "number":
      return typeof value === "number" ? value : null;
    case "select":
      return field.options.some((option) => option.value === value) ? value : field.options[0].value;
    case "color":
      return str(value) || field.initial;
    case "list":
      return objects(value).map((entry, i) => ({ id: str(entry.id) || `item-${i + 1}`, ...resolveFields(field.fields, entry, ctx) }));
    default:
      return orNull(value);
  }
}

export function resolveFields<F extends Fields>(fields: F, data: Record<string, unknown>, ctx: ResolveContext): FieldValues<F> {
  return Object.fromEntries(Object.entries(fields).map(([name, field]) => [name, resolveField(name, field, data, ctx)])) as FieldValues<F>;
}

/** Shown when an image was deleted or never chosen: a plain charcoal frame. */
const missingPicture: Picture = {
  src: {
    src: "/brand/placeholder.png",
    width: 1200,
    height: 900,
    blurDataURL: fallbackBlur,
  },
  alt: "",
  position: "50% 50%",
  mirror: false,
};

export function resolveSite(source: ContentSource, locale: Locale): Site {
  const byType = new Map<string, ContentRecord[]>();
  for (const record of [...source.records].sort((a, b) => a.sort_order - b.sort_order)) {
    byType.set(record.entity_type, [...(byType.get(record.entity_type) ?? []), record]);
  }
  const all = (type: ContentRecord["entity_type"]) => byType.get(type) ?? [];
  // Links to a page that is not published disappear instead of leading to "not found".
  const live = new Set(all("page").map((record) => str(record.data.key)));
  const offline = new Set(pageKeys.filter((key) => key !== "home" && !live.has(key)).map((key) => pagePath[key]));
  const ctx = createContext(locale, source.media, offline);
  const own = (data: Record<string, unknown>, key: string) => str(data[`${key}_${locale}`]);
  const picture = (id: unknown) => ctx.picture(id) ?? missingPicture;
  const one = (type: ContentRecord["entity_type"]) => all(type)[0]?.data ?? {};

  const settings = one("settings");
  const doctor = one("doctor");
  const footer = one("footer");
  const t = applyTexts(interfaceTexts(getDictionary(locale)), (one("texts")[`texts_${locale}`] ?? {}) as Record<string, unknown>);

  // ---------- Specialties and services ----------
  const specialtyRecords = all("specialty");
  const specialtyById = new Map(specialtyRecords.map((r) => [r.entity_id, r.data]));
  const services: ServiceItem[] = all("service")
    // A procedure whose specialty is switched off is hidden with it.
    .filter((r) => !r.data.specialty_id || specialtyById.has(str(r.data.specialty_id)))
    .map(({ entity_id, data: s }, i) => {
      const specialty = specialtyById.get(str(s.specialty_id));
      const slug = str(s.slug);
      return {
        recordId: entity_id,
        id: slug,
        number: pad(i + 1),
        category: specialty ? str(specialty.slug) : "",
        categoryLabel: specialty ? own(specialty, "name") : "",
        name: own(s, "name"),
        summary: own(s, "summary"),
        confirmed: s.is_confirmed === true,
        image: picture(s.image_id),
        overview: own(s, "overview"),
        steps: strings(s[`steps_${locale}`]),
        facts: (["anaesthesia", "duration", "stay", "recovery"] as const)
          .map((key) => ({ label: t.popup.factLabels[key], value: own(s, key) }))
          .filter((fact) => fact.value),
        benefits: strings(s[`benefits_${locale}`]),
        faq: objects(s.faqs)
          .map((entry) => ({ q: own(entry, "question"), a: own(entry, "answer") }))
          .filter((entry) => entry.q),
        gallery: strings(s.gallery).map(ctx.picture).filter((p) => p !== null),
        bookLabel: own(s, "cta_label") || t.popup.book,
        bookHref: ctx.href(s.cta_href) ?? pageHref(locale, "contact", { query: { service: slug }, hash: anchors.booking }),
      };
    });
  const serviceIds = new Map(all("service").map((r) => [r.entity_id, str(r.data.slug)]));
  const serviceBySlug = new Map(services.map((s) => [s.id, s]));
  const related = (id: unknown) => {
    const service = serviceBySlug.get(serviceIds.get(str(id)) ?? "");
    return service && live.has("services")
      ? { name: service.name, href: pageHref(locale, "services", { query: { procedure: service.id }, hash: anchors.procedures }) }
      : null;
  };
  const specialties: SpecialtyItem[] = specialtyRecords.map(({ entity_id, data }) => ({
    id: entity_id,
    slug: str(data.slug),
    name: own(data, "name"),
    description: own(data, "description"),
    icon: str(data.icon),
    image: picture(data.image_id),
    services: services.filter((s) => s.category === data.slug).map((s) => s.name),
  }));

  // ---------- Videos ----------
  const topicMap = (type: "video_category" | "article_category") =>
    new Map(all(type).map((r) => [r.entity_id, { id: str(r.data.slug), label: own(r.data, "name") }]));
  const topicOptions = (topics: ReturnType<typeof topicMap>, entries: { topic: string }[]): TopicOption[] =>
    [...topics.values()]
      .map((topic) => ({ ...topic, count: entries.filter((entry) => entry.topic === topic.id).length }))
      .filter((topic) => topic.count > 0);
  const orientation = (value: unknown): "portrait" | "landscape" | undefined =>
    value === "portrait" || value === "landscape" ? value : undefined;
  const videoTopicById = topicMap("video_category");
  const videoList = all("video").map(({ entity_id, data: v, published_at }) => {
    const type = str(v.source_type);
    const src = type === "upload" ? ctx.file(v.file_id) : type === "none" ? null : orNull(v.source_url);
    const topic = videoTopicById.get(str(v.category_id));
    return {
      id: entity_id,
      slug: str(v.slug),
      topic: topic?.id ?? "",
      topicLabel: topic?.label ?? "",
      title: own(v, "title"),
      description: own(v, "description"),
      cover: picture(v.cover_id),
      source: parseVideo(src, orientation(v.orientation) ?? (type === "shorts" ? "portrait" : undefined)),
      duration: orNull(v.duration),
      related: related(v.service_id),
      featured: v.is_featured === true,
      publishedAt: published_at ?? null,
      seoTitle: own(v, "seo_title"),
      seoDescription: own(v, "seo_description"),
    };
  });
  // Videos that can be played come first, each group in its own order.
  const videos: SiteVideo[] = [...videoList.filter((v) => v.source), ...videoList.filter((v) => !v.source)].map((v, i) => ({ ...v, number: pad(i + 1) }));

  // ---------- Articles ----------
  const articleTopicById = topicMap("article_category");
  const formatDate = new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-GB", { dateStyle: "long", timeZone: "UTC" });
  const other = otherLocale(locale);
  const articleList = all("article").map(({ entity_id, data: a }) => {
    const topic = articleTopicById.get(str(a.category_id));
    const published = orNull(a.published_on);
    const hasBody = a[`has_body_${locale}`] === true;
    const slug = str(a[`slug_${locale}`]);
    return {
      id: entity_id,
      slug,
      otherSlug: str(a[`slug_${other}`]),
      hasBody,
      otherHasBody: a[`has_body_${other}`] === true,
      topic: topic?.id ?? "",
      topicLabel: topic?.label ?? "",
      title: own(a, "title"),
      excerpt: own(a, "excerpt"),
      points: strings(a[`points_${locale}`]),
      image: picture(a.thumbnail_id ?? a.image_id),
      cover: picture(a.image_id ?? a.thumbnail_id),
      date: published ? formatDate.format(new Date(`${published}T00:00:00Z`)) : null,
      publishedOn: published,
      minutes: typeof a.reading_minutes === "number" ? a.reading_minutes : null,
      url: hasBody && live.has("articles") ? pageHref(locale, "articles") + `/${encodeURIComponent(slug)}` : null,
      published: hasBody,
      related: related(a.service_id),
      featured: a.is_featured === true,
      tags: strings(a[`tags_${locale}`]),
      author: own(a, "author"),
      seoTitle: own(a, "seo_title"),
      seoDescription: own(a, "seo_description"),
      canonical: isHttpUrl(own(a, "canonical")) ? own(a, "canonical") : null,
      ogImage: ctx.picture(a.og_image_id) ?? ctx.picture(a.image_id),
      noindex: a.noindex === true,
    };
  });
  // Full articles first, the most recent on top; then the ones still being written.
  const articles: SiteArticle[] = [
    ...articleList.filter((a) => a.published).sort((a, b) => (b.publishedOn ?? "").localeCompare(a.publishedOn ?? "")),
    ...articleList.filter((a) => !a.published),
  ].map((a, i) => ({ ...a, number: pad(i + 1) }));

  // ---------- Testimonials: only approved ones ever reach this point; checked again here ----------
  const testimonials: TestimonialItem[] = all("testimonial")
    .filter(({ data }) => data.approval_status === "approved" && orNull(data.approved_on) && data.is_demo !== true)
    .map(({ entity_id, data }) => ({
      id: entity_id,
      kind: data.kind === "video" ? ("video" as const) : ("written" as const),
      quote: own(data, "quote"),
      title: own(data, "title"),
      author: own(data, "author"),
      src: ctx.file(data.file_id) ?? orNull(data.source_url),
      orientation: orientation(data.orientation),
      cover: ctx.picture(data.cover_id),
      service: related(data.service_id)?.name ?? null,
    }))
    .filter((item) => (item.kind === "written" ? item.quote : item.src && item.title));

  // ---------- Pages ----------
  const pages: Site["pages"] = {};
  for (const { data } of all("page")) {
    const key = data.key as PageKey;
    if (!pageKeys.includes(key)) continue;
    const label = own(data, "label");
    const name = own(settings, "site_name");
    const title = own(data, "seo_title") || (key === "home" ? own(settings, "seo_title") || name : `${label} | ${name}`);
    const description = own(data, "seo_description") || own(settings, "seo_description");
    pages[key] = {
      key,
      label,
      seo: {
        title,
        description,
        ogTitle: own(data, "og_title") || title,
        ogDescription: own(data, "og_description") || description,
        ogImage: ctx.picture(data.og_image_id),
        canonical: isHttpUrl(own(data, "canonical")) ? own(data, "canonical") : null,
        twitterCard: data.twitter_card === "summary" ? "summary" : "summary_large_image",
        noindex: data.noindex === true,
        structuredData: data.structured_data !== false,
      },
      sections: objects(data.sections).flatMap((section) => {
        const type = str(section.type);
        if (!isSectionType(type)) return [];
        const definition = sectionDefinition(type);
        const surface = section.surface as Surface;
        return [
          {
            id: str(section.id),
            type,
            surface: definition.surfaces.includes(surface) ? surface : definition.surfaces[0],
            data: resolveFields(definition.fields, (section.data ?? {}) as Record<string, unknown>, ctx),
          } as SiteSection,
        ];
      }),
    };
  }
  const journey = Object.values(pages)
    .flatMap((page) => page.sections)
    .find((section): section is SiteSection<"journey"> => section.type === "journey");

  // ---------- Navigation: links to pages that are not published disappear ----------
  const englishOn = settings.english_enabled !== false;
  const known = new Set<string>(pageKeys.map((key) => pagePath[key] || "/"));
  const navItem = ({ entity_id, data }: ContentRecord): NavItem[] => {
    const href = localizeHref(data.href, locale);
    const label = own(data, "label");
    if (!href || !label) return [];
    const path = internalPath(str(data.href));
    if (path && known.has(path) && !pageKeys.some((key) => (pagePath[key] || "/") === path && pages[key])) return [];
    return [{ id: entity_id, label, href, path }];
  };
  const navAt = (location: string) => all("navigation").filter((r) => r.data.location === location).flatMap(navItem);

  const showsSamples = Object.values(pages).some((page) =>
    page.sections.some((section) => section.type === "testimonials" && section.data.show_samples),
  );
  const phones = strings(settings.phones);
  const http = (value: unknown) => (isHttpUrl(str(value)) ? str(value) : null);
  const facts = (value: unknown): Fact[] =>
    objects(value)
      .map((entry, i) => ({ id: str(entry.id) || `item-${i + 1}`, text: own(entry, "text"), period: str(entry.period) }))
      .filter((fact) => fact.text);
  const footerHref = ctx.href(footer.button_href);
  const latitude = settings.latitude;
  const longitude = settings.longitude;

  return {
    origin: source.origin,
    locale,
    other: englishOn ? other : null,
    t,
    settings: {
      name: own(settings, "site_name"),
      brandLine: own(settings, "brand_line"),
      seoTitle: own(settings, "seo_title"),
      seoDescription: own(settings, "seo_description"),
      ogImage: ctx.picture(settings.og_image_id),
      logoMark: ctx.picture(settings.logo_mark_id),
      logoSymbol: ctx.picture(settings.logo_symbol_id),
      favicon: ctx.picture(settings.favicon_id),
      colors: colorVariables(str(settings.color_primary), str(settings.color_secondary)),
      defaultLocale: settings.default_locale === "en" && englishOn ? "en" : "ar",
      booking: {
        enabled: settings.booking_enabled !== false,
        // Without a database there is nowhere to save a request.
        save: source.origin !== "bundled" && settings.booking_save !== false,
        whatsapp: settings.booking_whatsapp !== false,
      },
    },
    doctor: {
      name: own(doctor, "name"),
      shortName: own(doctor, "short_name"),
      specialty: own(doctor, "specialty"),
      title: orNull(own(doctor, "title")),
      bioShort: own(doctor, "bio_short"),
      bio: own(doctor, "bio_full"),
      portrait: ctx.picture(doctor.portrait_id),
      portraitIsStandIn: doctor.portrait_is_standin !== false,
      gallery: strings(doctor.gallery).map(ctx.picture).filter((p) => p !== null),
      years: typeof doctor.years_of_experience === "number" ? doctor.years_of_experience : null,
      ...(Object.fromEntries(factLists.map((key) => [key, facts(doctor[key])])) as Record<FactList, Fact[]>),
    },
    clinic: {
      phones,
      phone: phones[0] ?? null,
      whatsapp: orNull(settings.whatsapp),
      email: orNull(settings.email),
      address: orNull(own(settings, "address")),
      hours: orNull(own(settings, "hours")),
      mapUrl: http(settings.map_url),
      position: typeof latitude === "number" && typeof longitude === "number" ? { latitude, longitude } : null,
    },
    social: Object.fromEntries(networks.map((name) => [name, http(settings[`${name}_url`])])) as Site["social"],
    nav: { header: navAt("header"), footer: navAt("footer"), button: navAt("button")[0] ?? null },
    footer: {
      tagline: own(footer, "tagline"),
      pagesTitle: own(footer, "pages_title"),
      contactTitle: own(footer, "contact_title"),
      wordmark: footer.show_wordmark !== false ? orNull(own(footer, "wordmark")) : null,
      copyright: own(footer, "copyright"),
      disclaimer: own(footer, "disclaimer"),
      button: footer.show_button !== false && footerHref && own(footer, "button_label") ? { label: own(footer, "button_label"), href: footerHref } : null,
      credits:
        footer.show_credits !== false
          ? { title: own(footer, "credits_title"), note: own(footer, "credits_note"), items: credits(source.media, locale, showsSamples ? sampleCredits(locale) : []) }
          : null,
    },
    pages,
    specialties,
    serviceCategories: specialties.map((s) => ({ id: s.slug, label: s.name, count: s.services.length })),
    services,
    videoTopics: topicOptions(videoTopicById, videos),
    videos,
    articleTopics: topicOptions(articleTopicById, articles),
    articles,
    testimonials,
    faqs: all("faq")
      .map(({ entity_id, data }) => ({ id: entity_id, q: own(data, "question"), a: own(data, "answer"), pages: strings(data.pages) }))
      .filter((item) => item.q),
    journeySteps: journey?.data.steps.length ?? 0,
  };
}

/** Photo credits for the footer: one line per original photo, even when it is used several times. */
function credits(media: MediaRow[], locale: Locale, extra: Credit[]): Credit[] {
  const listed = new Set<string>();
  const rows = media.map((row) => ({
    key: row.id,
    alt: row[`alt_${locale}`],
    creator: row.credit_creator,
    license: row.credit_license ?? "",
    source: row.credit_source ?? "",
  }));
  return [...rows, ...extra].filter(({ source }) => {
    if (!isHttpUrl(source) || listed.has(source)) return false;
    listed.add(source);
    return true;
  });
}
