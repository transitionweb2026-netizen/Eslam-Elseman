import { createHash } from "node:crypto";
import type { StaticImageData } from "next/image";
import { careStages, careStagesDemo } from "@/content/care-pathway";
import { ar } from "@/content/dictionaries/ar";
import { en } from "@/content/dictionaries/en";
import { clinic, doctor, social } from "@/content/doctor";
import { images, type ImageKey, type SiteImage } from "@/content/images";
import { articles, mediaTopics, videos } from "@/content/media";
import { featuredServiceIds, serviceCategories, services } from "@/content/services";
import { showSamples } from "@/content/testimonials";
import type { Localized } from "@/content/types";
import { pagePath, pages, type PageKey } from "@/lib/site";
import { tables, type ContentType } from "./entities";
import type { ContentRecord, ContentSource, MediaRow } from "./records";
import type { SectionType, Surface } from "./sections";
import { arabicSlug } from "./slug";

/**
 * The website's original content (content/*.ts and the dictionaries) as database rows.
 *
 * Used in two places, so both always agree:
 *   - scripts/cms-seed.mjs imports the rows into Supabase, once per item;
 *   - without a database, lib/cms/source.ts renders the site from the same rows.
 *
 * Ids are derived from the legacy keys, so running the import again finds the same rows.
 */

const NAMESPACE = "6f0c5c1e-6a5b-4d0f-9a56-0d6a3f1b7e21";

/** UUID v5 of a stable key, e.g. "service:thyroid". */
export function seedId(key: string): string {
  const bytes = createHash("sha1").update(Buffer.from(NAMESPACE.replaceAll("-", ""), "hex")).update(key).digest().subarray(0, 16);
  bytes[6] = (bytes[6] & 0x0f) | 0x50;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytes.toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export type SeedRow = { id: string; seed_key: string } & Record<string, unknown>;
export type SeedMedia = SeedRow & Omit<MediaRow, "bundled"> & { file: StaticImageData; category: string; title: string };
export type Seed = { media: SeedMedia[]; rows: Record<ContentType | "section", SeedRow[]> };

const mediaId = (key: ImageKey) => seedId(`media:${key}`);

/** { title: {ar, en} } -> { title_ar, title_en } */
function pair(values: Record<string, Localized<unknown> | null>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(values)) {
    out[`${key}_ar`] = value?.ar ?? "";
    out[`${key}_en`] = value?.en ?? "";
  }
  return out;
}

/** The same path of both dictionaries as one bilingual value. */
const both = <T>(read: (d: typeof ar) => T): Localized<T> => ({ ar: read(ar), en: read(en) });
const same = (value: string): Localized => ({ ar: value, en: value });
const items = <T>(entries: T[], map: (entry: T, i: number) => Record<string, unknown>) =>
  entries.map((entry, i) => ({ id: `item-${i + 1}`, ...map(entry, i) }));
/** Bilingual list items from two parallel dictionary lists. */
const listOf = (read: (d: typeof ar) => { title: string; text: string }[]) =>
  items(read(ar), (_, i) => pair({ title: both((d) => read(d)[i].title), text: both((d) => read(d)[i].text) }));

function mediaCategory(key: ImageKey): string {
  if (key.startsWith("svc-")) return "service";
  if (key.startsWith("area-") || key.startsWith("card-")) return "specialty";
  if (key.startsWith("article-")) return "article";
  if (key.startsWith("video-") || key.startsWith("story-")) return "cover";
  if (key.startsWith("hero-") || key === "home-hero") return "hero";
  return key === "doctor-placeholder" ? "doctor" : "general";
}

function seedMedia(): SeedMedia[] {
  return (Object.keys(images) as ImageKey[]).map((key) => {
    const image: SiteImage = images[key];
    const id = mediaId(key);
    const category = mediaCategory(key);
    return {
      id,
      seed_key: `media:${key}`,
      kind: "image",
      category,
      storage_path: `${category === "cover" ? "covers" : "images"}/${id}/${key}.jpg`,
      file_name: `${key}.jpg`,
      title: key,
      mime_type: "image/jpeg",
      width: image.src.width,
      height: image.src.height,
      blur_data_url: image.src.blurDataURL ?? null,
      alt_ar: image.alt.ar,
      alt_en: image.alt.en,
      position: image.position ?? "50% 50%",
      mirror_rtl: image.mirror ?? false,
      is_demo: image.demo,
      credit_creator: image.credit?.creator ?? null,
      credit_license: image.credit?.license ?? null,
      credit_source: image.credit?.source ?? null,
      file: image.src,
    };
  });
}

type SectionSeed = { type: SectionType; surface?: Surface; is_demo?: boolean; data: Record<string, unknown> };

const BOOK = "/contact#booking";
const PROCEDURES = "/services#procedures";

const cta = (surface?: Surface): SectionSeed => ({
  type: "cta",
  surface,
  data: {
    image: mediaId("cta-band"),
    ...pair({
      eyebrow: same(""),
      title: both((d) => d.cta.title),
      text: both((d) => d.cta.text),
      primary_label: both((d) => d.cta.primary),
      secondary_label: both((d) => d.cta.secondary),
    }),
    primary_href: BOOK,
    secondary_href: PROCEDURES,
  },
});

const testimonials = (variant: "home" | "about" | "services" | "videos", surface: Surface): SectionSeed => ({
  type: "testimonials",
  surface,
  data: {
    layout: { home: "mixed", about: "written", services: "video", videos: "video" }[variant],
    show_samples: showSamples,
    ...pair({
      eyebrow: both((d) => (variant === "home" ? d.testimonials.eyebrow : d.testimonials[variant].eyebrow)),
      title: both((d) => (variant === "home" ? d.testimonials.title : d.testimonials[variant].title)),
      intro: both((d) => d.testimonials.intro),
    }),
  },
});

const pageHero = (page: Exclude<PageKey, "home">, photo: ImageKey): SectionSeed => ({
  type: "page_hero",
  data: {
    image: mediaId(photo),
    show_dock: true,
    ...pair({ heading: both((d) => d.pages[page].heading), lead: both((d) => d.pages[page].lead) }),
  },
});

const aboutIntro = (variant: "summary" | "profile"): SectionSeed => ({
  type: "about_intro",
  data: {
    variant,
    link_href: "/about",
    ...pair({
      eyebrow: both((d) => d.about.eyebrow),
      title: both((d) => d.about.title),
      lead: both((d) => d.about.lead),
      link_label: both((d) => d.about.more),
    }),
  },
});

const sections: Record<PageKey, SectionSeed[]> = {
  home: [
    {
      type: "home_hero",
      data: {
        image: mediaId("home-hero"),
        show_dock: true,
        primary_href: BOOK,
        secondary_href: PROCEDURES,
        ...pair({
          eyebrow: both((d) => d.hero.eyebrow),
          line1: both((d) => d.hero.titleLines[0]),
          line2: both((d) => d.hero.titleLines[1]),
          lead: both((d) => d.hero.lead),
          primary_label: both((d) => d.hero.primary),
          secondary_label: both((d) => d.hero.secondary),
          rail: same("Dr. Islam El-Samman — General & Laparoscopic Surgery"),
        }),
        ports: listOf((d) => d.hero.ports),
      },
    },
    aboutIntro("summary"),
    {
      type: "specialty_panels",
      data: {
        ...pair({
          eyebrow: both((d) => d.specialties.eyebrow),
          title: both((d) => d.specialties.title),
          intro: both((d) => d.specialties.intro),
          areas_eyebrow: both((d) => d.specialties.areas.eyebrow),
          areas_title: both((d) => d.specialties.areas.title),
          areas_intro: both((d) => d.specialties.areas.intro),
        }),
        show_areas: true,
        panels: items(["laparoscopic", "general"] as const, (key) => ({
          image: mediaId(key === "laparoscopic" ? "card-laparoscopic" : "card-general"),
          ...pair({
            tag: both((d) => d.specialties[key].tag),
            title: both((d) => d.specialties[key].title),
            body: both((d) => d.specialties[key].body),
            points: both((d) => d.specialties[key].points),
            link_label: both((d) => d.specialties[key].link),
          }),
          link_href: `/services?category=${key}#procedures`,
        })),
      },
    },
    {
      type: "featured_services",
      data: {
        ...pair({
          eyebrow: both((d) => d.services.featured.eyebrow),
          title: both((d) => d.services.featured.title),
          intro: both((d) => d.services.featured.intro),
          link_label: both((d) => d.services.featured.all),
        }),
        link_href: PROCEDURES,
        services: featuredServiceIds.map((id) => seedId(`service:${id}`)),
      },
    },
    {
      type: "why_choose",
      data: {
        ...pair({ eyebrow: both((d) => d.why.eyebrow), title: both((d) => d.why.title), intro: both((d) => d.why.intro) }),
        image: mediaId("home-why"),
        items: listOf((d) => d.why.items),
        stats: [
          { id: "item-1", source: "manual", value: "02", ...pair({ label: both((d) => d.why.stats.disciplines) }) },
          { id: "item-2", source: "steps", value: "", ...pair({ label: both((d) => d.why.stats.steps) }) },
          doctor.yearsOfExperience
            ? { id: "item-3", source: "years", value: "", ...pair({ label: both((d) => d.why.stats.years) }) }
            : { id: "item-3", source: "services", value: "", ...pair({ label: both((d) => d.why.stats.procedures) }) },
        ],
      },
    },
    testimonials("home", "ink"),
    {
      type: "education",
      data: {
        ...pair({
          eyebrow: both((d) => d.media.eyebrow),
          title: both((d) => d.media.title),
          intro: both((d) => d.media.intro),
          faq_title: both((d) => d.media.faq),
          faq_label: both((d) => d.media.allFaq),
          articles_title: both((d) => d.media.articles),
          articles_label: both((d) => d.media.allArticles),
        }),
        faq_href: "/contact#faq",
        articles_href: "/articles",
        articles_count: 3,
      },
    },
    cta(),
  ],
  about: [
    pageHero("about", "hero-about"),
    aboutIntro("profile"),
    {
      type: "image_gallery",
      is_demo: careStagesDemo,
      data: {
        ...pair({
          eyebrow: both((d) => d.carePathway.eyebrow),
          title: both((d) => d.carePathway.title),
          intro: both((d) => d.carePathway.intro),
        }),
        items: items(careStages, (stage) => ({
          image: mediaId(stage.image),
          ...pair({ title: stage.title, text: stage.text }),
        })),
      },
    },
    {
      type: "credentials",
      data: pair({
        eyebrow: both((d) => d.credentials.eyebrow),
        title: both((d) => d.credentials.title),
        intro: both((d) => d.credentials.intro),
      }),
    },
    {
      type: "specialty_areas",
      data: pair({
        eyebrow: both((d) => d.specialties.areas.eyebrow),
        title: both((d) => d.specialties.areas.title),
        intro: both((d) => d.specialties.areas.intro),
      }),
    },
    testimonials("about", "ink"),
    cta(),
  ],
  services: [
    pageHero("services", "hero-services"),
    {
      type: "specialty_areas",
      data: pair({
        eyebrow: both((d) => d.specialties.highlights.eyebrow),
        title: both((d) => d.specialties.highlights.title),
        intro: both((d) => d.specialties.highlights.intro),
      }),
    },
    {
      type: "services_index",
      data: {
        ...pair({
          eyebrow: both((d) => d.services.eyebrow),
          title: both((d) => d.services.title),
          intro: both((d) => d.services.intro),
          tab: same("Procedure index"),
          help_title: both((d) => d.services.help.title),
          help_text: both((d) => d.services.help.text),
          help_label: both((d) => d.services.modal.book),
        }),
        show_notice: true,
        help_image: mediaId("help-tile"),
        help_href: BOOK,
      },
    },
    {
      type: "journey",
      data: {
        ...pair({
          eyebrow: both((d) => d.journey.eyebrow),
          title: both((d) => d.journey.title),
          intro: both((d) => d.journey.intro),
          cta_label: both((d) => d.journey.cta),
        }),
        steps: listOf((d) => d.journey.steps),
        cta_href: BOOK,
      },
    },
    testimonials("services", "bone"),
    cta(),
  ],
  videos: [
    pageHero("videos", "hero-videos"),
    {
      type: "featured_video",
      data: {
        ...pair({
          eyebrow: both((d) => d.videos.featured),
          channel_title: both((d) => d.videos.channel.title),
          channel_text: both((d) => d.videos.channel.text),
        }),
        video: null,
        show_channel: true,
      },
    },
    {
      type: "video_gallery",
      data: {
        ...pair({
          eyebrow: both((d) => d.videos.library.eyebrow),
          title: both((d) => d.videos.library.title),
          intro: both((d) => d.videos.library.intro),
        }),
        show_filter: true,
        limit: null,
      },
    },
    testimonials("videos", "ink"),
    cta(),
  ],
  articles: [
    pageHero("articles", "hero-articles"),
    { type: "featured_article", data: { ...pair({ eyebrow: both((d) => d.articles.featured) }), article: null } },
    {
      type: "article_library",
      data: {
        ...pair({
          eyebrow: both((d) => d.articles.library.eyebrow),
          title: both((d) => d.articles.library.title),
          intro: both((d) => d.articles.library.intro),
        }),
        show_filter: true,
        limit: null,
      },
    },
    {
      type: "editorial_standards",
      data: {
        ...pair({ eyebrow: both((d) => d.articles.standards.eyebrow), title: both((d) => d.articles.standards.title) }),
        items: listOf((d) => d.articles.standards.items),
      },
    },
    cta("bone"),
  ],
  contact: [
    pageHero("contact", "hero-contact"),
    {
      type: "contact_booking",
      data: pair({
        eyebrow: both((d) => d.contact.eyebrow),
        title: both((d) => d.contact.title),
        intro: both((d) => d.contact.intro),
        emergency_title: both((d) => d.contact.emergency.title),
        emergency_text: both((d) => d.contact.emergency.text),
      }),
    },
    {
      type: "visit_info",
      data: {
        ...pair({
          eyebrow: both((d) => d.visit.eyebrow),
          title: both((d) => d.visit.title),
          map_label: both((d) => d.visit.map),
          map_button: both((d) => d.visit.openMap),
          map_pending: both((d) => d.visit.mapPending),
          bring_title: both((d) => d.visit.bring.title),
          bring_items: both((d) => d.visit.bring.items),
          arrive_title: both((d) => d.visit.arrive.title),
          arrive_text: both((d) => d.visit.arrive.text),
        }),
        image: mediaId("visit-clinic"),
      },
    },
    {
      type: "faq",
      data: {
        ...pair({
          eyebrow: both((d) => d.faq.eyebrow),
          title: both((d) => d.faq.title),
          aside_title: both((d) => d.faq.aside.title),
          aside_text: both((d) => d.faq.aside.text),
          aside_label: both((d) => d.faq.aside.cta),
          clinic_question: both((d) => d.faq.clinic.q),
          clinic_pending: both((d) => d.faq.clinic.pending),
        }),
        show_aside: true,
        aside_href: BOOK,
        show_clinic: true,
      },
    },
  ],
};

const row = (type: string, key: string, order: number, values: Record<string, unknown>): SeedRow => ({
  id: seedId(`${type}:${key}`),
  seed_key: `${type}:${key}`,
  sort_order: (order + 1) * 10,
  ...values,
});
const factList = (entries: Localized[]) => items(entries, (entry) => ({ ...pair({ text: entry }), period: "" }));

/** Builds every row. Pure: the same content files always give the same result. */
export function buildSeed(): Seed {
  const pageLabel = (key: PageKey) => both((d) => (key === "home" ? d.nav.home : d.pages[key].label));

  return {
    media: seedMedia(),
    rows: {
      page: pages.map((key, i) =>
        row("page", key, i, {
          key,
          ...pair({
            label: pageLabel(key),
            seo_title: key === "home" ? both((d) => d.meta.title) : same(""),
            seo_description: both((d) => (key === "home" ? d.meta.description : d.pages[key].description)),
            og_title: same(""),
            og_description: same(""),
            canonical: same(""),
          }),
          og_image_id: null,
          twitter_card: "summary_large_image",
          noindex: false,
          structured_data: true,
        }),
      ),
      section: pages.flatMap((page) =>
        sections[page].map((section, i) =>
          row("section", `${page}:${i + 1}:${section.type}`, i, {
            page_id: seedId(`page:${page}`),
            type: section.type,
            name: "",
            surface: section.surface ?? "",
            is_visible: true,
            is_demo: section.is_demo ?? false,
            data: section.data,
          }),
        ),
      ),
      doctor: [
        row("doctor", "profile", 0, {
          ...pair({
            name: doctor.name,
            short_name: doctor.shortName,
            specialty: doctor.specialty,
            title: doctor.title,
            bio_short: null,
            bio_full: doctor.bio ?? doctor.introDemo,
          }),
          portrait_id: mediaId("doctor-placeholder"),
          portrait_is_standin: true,
          gallery: [],
          years_of_experience: doctor.yearsOfExperience,
          qualifications: factList(doctor.qualifications),
          education: [],
          experience: [],
          memberships: factList(doctor.memberships),
          hospitals: factList(doctor.hospitals),
          expertise: [],
          achievements: [],
          is_demo: doctor.bio === null,
        }),
      ],
      specialty: serviceCategories.map((category, i) =>
        row("specialty", category.id, i, {
          slug: category.id,
          ...pair({ name: category.label, description: both((d) => d.specialties.areas.items[category.id]) }),
          icon: "",
          image_id: mediaId(category.image),
          is_enabled: true,
          is_demo: false,
        }),
      ),
      service: services.map(({ details, ...service }, i) =>
        row("service", service.id, i, {
          slug: service.id,
          specialty_id: seedId(`specialty:${service.category}`),
          is_confirmed: service.confirmed,
          ...pair({
            name: service.name,
            summary: service.summary,
            overview: details.overview,
            steps: details.steps,
            benefits: details.benefits,
            ...details.facts,
            cta_label: same(""),
          }),
          faqs: items(details.faq, (entry) => pair({ question: entry.q, answer: entry.a })),
          image_id: mediaId(service.image),
          gallery: [],
          cta_href: "",
          is_demo: details.demo,
        }),
      ),
      video_category: mediaTopics.map((topic, i) => row("video_category", topic.id, i, { slug: topic.id, ...pair({ name: topic.label }), is_demo: false })),
      video: videos.map((video, i) =>
        row("video", video.id, i, {
          slug: video.id,
          category_id: seedId(`video_category:${video.topic}`),
          ...pair({ title: video.title, description: video.description, seo_title: same(""), seo_description: same("") }),
          source_type: video.src ? (video.src.includes("/shorts/") ? "shorts" : /youtu/.test(video.src) ? "youtube" : "external") : "none",
          source_url: video.src ?? "",
          file_id: null,
          orientation: video.orientation ?? "auto",
          cover_id: mediaId(video.cover),
          duration: video.duration ?? "",
          service_id: video.serviceId ? seedId(`service:${video.serviceId}`) : null,
          is_featured: false,
          is_demo: video.demo,
        }),
      ),
      article_category: mediaTopics.map((topic, i) => row("article_category", topic.id, i, { slug: topic.id, ...pair({ name: topic.label }), is_demo: false })),
      article: articles.map((article, i) =>
        row("article", article.id, i, {
          slug_ar: arabicSlug(article.title.ar),
          slug_en: article.id,
          category_id: seedId(`article_category:${article.topic}`),
          service_id: article.serviceId ? seedId(`service:${article.serviceId}`) : null,
          ...pair({
            title: article.title,
            excerpt: article.excerpt,
            points: article.points,
            author: same(""),
            seo_title: same(""),
            seo_description: same(""),
            canonical: same(""),
          }),
          tags_ar: [],
          tags_en: [],
          body_ar: null,
          body_en: null,
          image_id: mediaId(article.image),
          thumbnail_id: null,
          published_on: article.publishedAt,
          reading_minutes: article.readingMinutes,
          is_featured: false,
          og_image_id: null,
          noindex: false,
          is_demo: article.demo,
        }),
      ),
      // Real testimonials are only ever entered in the dashboard, with their approval.
      testimonial: [],
      faq: ar.faq.items.map((_, i) =>
        row("faq", `general-${i + 1}`, i, {
          ...pair({ question: both((d) => d.faq.items[i].q), answer: both((d) => d.faq.items[i].a) }),
          pages: ["home", "contact"],
          is_enabled: true,
          is_demo: false,
        }),
      ),
      navigation: [
        ...pages.map((key, i) =>
          row("navigation", `header:${key}`, i, {
            location: "header",
            ...pair({ label: both((d) => d.nav[key]) }),
            href: pagePath[key] || "/",
            is_enabled: true,
            is_demo: false,
          }),
        ),
        row("navigation", "button:book", pages.length, {
          location: "button",
          ...pair({ label: both((d) => d.nav.book) }),
          href: BOOK,
          is_enabled: true,
          is_demo: false,
        }),
        ...pages.map((key, i) =>
          row("navigation", `footer:${key}`, pages.length + 1 + i, {
            location: "footer",
            ...pair({ label: pageLabel(key) }),
            href: pagePath[key] || "/",
            is_enabled: true,
            is_demo: false,
          }),
        ),
      ],
      footer: [
        row("footer", "main", 0, {
          ...pair({
            tagline: both((d) => d.footer.tagline),
            pages_title: both((d) => d.footer.pages),
            contact_title: both((d) => d.footer.contact),
            wordmark: both((d) => d.footer.wordmark),
            copyright: both((d) => d.footer.rights),
            disclaimer: both((d) => d.footer.disclaimer),
            button_label: both((d) => d.nav.book),
            credits_title: both((d) => d.footer.credits.title),
            credits_note: both((d) => d.footer.credits.note),
          }),
          button_href: BOOK,
          show_button: true,
          show_wordmark: true,
          show_credits: true,
          is_demo: false,
        }),
      ],
      settings: [
        row("settings", "main", 0, {
          ...pair({
            site_name: doctor.name,
            brand_line: doctor.specialty,
            seo_title: both((d) => d.meta.title),
            seo_description: both((d) => d.meta.description),
            address: clinic.address,
            hours: clinic.hours,
          }),
          logo_mark_id: null,
          logo_symbol_id: null,
          favicon_id: null,
          og_image_id: null,
          phones: clinic.phone ? [clinic.phone] : [],
          whatsapp: clinic.whatsapp ?? "",
          email: clinic.email ?? "",
          map_url: clinic.mapUrl ?? "",
          latitude: null,
          longitude: null,
          facebook_url: social.facebook ?? "",
          instagram_url: social.instagram ?? "",
          youtube_url: social.youtube ?? "",
          tiktok_url: social.tiktok ?? "",
          booking_enabled: true,
          booking_save: true,
          booking_whatsapp: true,
          default_locale: "ar",
          english_enabled: true,
          color_primary: "#d09a15",
          color_secondary: "#fff384",
          is_demo: false,
        }),
      ],
      texts: [row("texts", "main", 0, { texts_ar: {}, texts_en: {}, is_demo: false })],
    },
  };
}

/** Order in which rows can be inserted without breaking a foreign key. */
export const seedOrder = [
  "page",
  "doctor",
  "specialty",
  "service",
  "video_category",
  "video",
  "article_category",
  "article",
  "faq",
  "navigation",
  "footer",
  "settings",
  "texts",
  "section",
] as const satisfies readonly (keyof typeof tables)[];

/** Bookkeeping columns that the published shape leaves out (see content_snapshot in the database). */
const internal = new Set(["seed_key", "sort_order", "consent_note"]);

/** The seed in the shape of the content_snapshot view, for running without a database. */
export function bundledSource(): ContentSource {
  const seed = buildSeed();
  const records: ContentRecord[] = [];
  for (const type of Object.keys(seed.rows) as (keyof Seed["rows"])[]) {
    if (type === "section") continue;
    for (const entry of seed.rows[type]) {
      const data = Object.fromEntries(Object.entries(entry).filter(([key]) => !internal.has(key)));
      if (type === "page") {
        data.sections = seed.rows.section
          .filter((section) => section.page_id === entry.id)
          .map(({ id, type: sectionType, surface, data: values }) => ({ id, type: sectionType, surface, data: values }));
      }
      if (type === "article") {
        delete data.body_ar;
        delete data.body_en;
        Object.assign(data, { has_body_ar: false, has_body_en: false });
      }
      records.push({ entity_type: type, entity_id: entry.id, sort_order: entry.sort_order as number, data });
    }
  }
  return { origin: "bundled", records, media: seed.media.map(({ file, ...media }) => ({ ...media, bundled: file })) };
}
