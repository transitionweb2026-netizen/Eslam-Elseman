import type { Dictionary } from "@/content/dictionaries/ar";
import type { Localized } from "@/content/types";

/**
 * Small texts of the interface: buttons, popups, form labels and messages.
 * Everything else on a page belongs to a section or a content item.
 *
 * The built-in values come from content/dictionaries; the dashboard stores only
 * the ones an administrator changed, by path ("popup.book").
 */
export function interfaceTexts(d: Dictionary) {
  return {
    common: { ...d.a11y, breadcrumbHome: d.nav.home, ogLocale: d.meta.ogLocale },
    language: { ...d.language, label: d.footer.language },
    pending: d.pending,
    dock: d.dock,
    portrait: { pending: d.hero.portraitPending, alt: d.hero.portraitAlt },
    profile: d.about.dossier,
    record: {
      hints: d.credentials.hints,
      outlineLabel: d.credentials.outlineLabel,
      outline: d.credentials.outline,
      extra: d.credentials.extra,
    },
    services: {
      count: d.services.count,
      view: d.specialties.areas.view,
      listLabel: d.services.listLabel,
      filterLabel: d.services.filterLabel,
      all: d.services.all,
      open: d.services.open,
      notice: d.services.notice,
    },
    popup: { ...d.services.modal, gallery: d.services.gallery },
    testimonials: {
      written: d.testimonials.written,
      video: d.testimonials.video,
      awaiting: d.testimonials.awaiting,
      empty: d.testimonials.empty,
      consent: d.testimonials.consent,
      sample: d.testimonials.sample,
      play: d.testimonials.play,
    },
    videos: {
      filterLabel: d.videos.filterLabel,
      all: d.videos.all,
      planned: d.videos.planned,
      watch: d.videos.watch,
      related: d.videos.related,
      soon: d.videos.soon,
      channel: d.videos.channelLink,
    },
    articles: {
      filterLabel: d.articles.filterLabel,
      all: d.articles.all,
      planned: d.articles.planned,
      read: d.articles.read,
      summary: d.articles.summary,
      points: d.articles.points,
      fullSoon: d.articles.fullSoon,
      minutes: d.articles.minutes,
      by: d.articles.by,
      updated: d.articles.updated,
      back: d.articles.back,
      more: d.articles.more,
      onlyOther: d.articles.onlyOther,
    },
    contact: d.contact.details,
    form: d.contact.form,
    credits: { by: d.footer.credits.by },
  };
}

export type UiTexts = ReturnType<typeof interfaceTexts>;

/** Names of the groups in the dashboard. */
export const interfaceGroups: Record<keyof UiTexts, Localized> = {
  common: { ar: "عام وقارئ الشاشة", en: "General and screen reader" },
  language: { ar: "تبديل اللغة", en: "Language switch" },
  pending: { ar: "شارات البيانات الناقصة", en: "Missing-data labels" },
  dock: { ar: "لوحة التواصل في الهيرو", en: "Contact panel on the heroes" },
  portrait: { ar: "صورة الدكتور", en: "Portrait" },
  profile: { ar: "البطاقة المهنية", en: "Profile card" },
  record: { ar: "كروت السجل المهني", en: "Professional record cards" },
  services: { ar: "قائمة الإجراءات", en: "Procedure list" },
  popup: { ar: "نافذة تفاصيل الإجراء", en: "Procedure popup" },
  testimonials: { ar: "تجارب المرضى", en: "Testimonials" },
  videos: { ar: "الفيديوهات", en: "Videos" },
  articles: { ar: "المقالات", en: "Articles" },
  contact: { ar: "أسماء بيانات التواصل", en: "Contact detail names" },
  form: { ar: "نموذج الحجز", en: "Booking form" },
  credits: { ar: "رخص الصور", en: "Photo credits" },
};

/** { a: { b: "x" }, c: ["y"] } -> { "a.b": "x", "c.0": "y" } */
export function flattenTexts(value: unknown, prefix = "", out: Record<string, string> = {}): Record<string, string> {
  if (typeof value === "string") out[prefix] = value;
  else if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) flattenTexts(child, prefix ? `${prefix}.${key}` : key, out);
  }
  return out;
}

/** The built-in texts with the administrator's changes on top. Unknown paths are ignored. */
export function applyTexts(base: UiTexts, overrides: Record<string, unknown>): UiTexts {
  const result = structuredClone(base);
  for (const [path, value] of Object.entries(overrides)) {
    if (typeof value !== "string" || !value.trim()) continue;
    const keys = path.split(".");
    const last = keys.pop()!;
    let node: unknown = result;
    for (const key of keys) node = node && typeof node === "object" && Object.hasOwn(node, key) ? (node as Record<string, unknown>)[key] : undefined;
    if (node && typeof node === "object" && typeof (node as Record<string, unknown>)[last] === "string") {
      (node as Record<string, unknown>)[last] = value;
    }
  }
  return result;
}
