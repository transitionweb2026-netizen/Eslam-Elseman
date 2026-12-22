import type { Localized } from "@/content/types";
import { entities, isSingleton, type ContentType } from "@/lib/cms/entities";
import type { Lang } from "./i18n";
import type { BookingStatus, MediaCategory, Revision } from "./types";

export const bookingStatusLabels: Record<BookingStatus, Localized> = {
  new: { ar: "جديد", en: "New" },
  contacted: { ar: "تم التواصل", en: "Contacted" },
  completed: { ar: "مكتمل", en: "Completed" },
  archived: { ar: "مؤرشف", en: "Archived" },
};

export const actionLabels: Record<Revision["action"], Localized> = {
  create: { ar: "إضافة", en: "Added" },
  update: { ar: "تعديل", en: "Edited" },
  reorder: { ar: "تغيير ترتيب", en: "Moved" },
  publish: { ar: "نشر", en: "Published" },
  unpublish: { ar: "إلغاء نشر", en: "Unpublished" },
  delete: { ar: "حذف", en: "Deleted" },
  restore: { ar: "استرجاع", en: "Restored" },
};

export const mediaCategoryLabels: Record<MediaCategory, Localized> = {
  general: { ar: "عام", en: "General" },
  cover: { ar: "أغلفة فيديو", en: "Video covers" },
  service: { ar: "خدمات", en: "Services" },
  specialty: { ar: "تخصصات", en: "Specialties" },
  article: { ar: "مقالات", en: "Articles" },
  hero: { ar: "هيرو", en: "Heroes" },
  doctor: { ar: "الدكتور", en: "Doctor" },
  brand: { ar: "الهوية", en: "Brand" },
};

export const typeLabel = (type: ContentType | "section", lang: Lang) =>
  type === "section" ? (lang === "ar" ? "سكشن" : "Section") : entities[type].one[lang];

/** Where an item is edited. A section opens through a redirect, because its page is not known here. */
export function editPath(type: ContentType | "section", id: string): string {
  if (type === "section") return `/admin/sections/${id}`;
  if (isSingleton(type)) return `/admin/${entities[type].path}`;
  return `/admin/${entities[type].path}/${id}`;
}

/** Website page that shows an item, without the language. */
export const previewPath: Record<ContentType, string> = {
  page: "",
  doctor: "/about",
  specialty: "",
  service: "/services",
  video_category: "/videos",
  video: "/videos",
  article_category: "/articles",
  article: "/articles",
  testimonial: "",
  faq: "/contact",
  navigation: "",
  footer: "",
  settings: "",
  texts: "",
};
