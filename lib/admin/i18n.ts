import type { Localized } from "@/content/types";

/** Language of the dashboard itself; independent of the content being edited. */
export type Lang = "ar" | "en";
export const LANG_COOKIE = "admin_lang";
export const isLang = (value: unknown): value is Lang => value === "ar" || value === "en";

export const pick = (lang: Lang, text: Localized) => text[lang];

export const formatDate = (lang: Lang, value: string | null, withTime = true) =>
  value
    ? new Intl.DateTimeFormat(lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB", {
        dateStyle: "medium",
        ...(withTime && { timeStyle: "short" }),
        timeZone: "Africa/Cairo",
      }).format(new Date(value))
    : "—";

export const formatSize = (bytes: number) =>
  bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
