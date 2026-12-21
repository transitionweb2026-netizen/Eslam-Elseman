import type { Localized } from "./types";

/**
 * Single source of truth for facts about the doctor and the clinic.
 *
 * CONTENT POLICY — nothing in this file may be invented.
 * Qualifications, titles, memberships, hospitals, years of experience,
 * contact details and the portrait stay `null` / empty until the doctor
 * supplies them. Every empty value renders on the site as a dashed
 * "to be added" chip, so missing data is visible instead of guessed.
 */

export const doctor = {
  // Confirmed by the brief and the logo artwork.
  // Note: the logo artwork reads "ElSaman"; the brief spells "El-Samman".
  name: { ar: "د. إسلام السمان", en: "Dr. Islam El-Samman" } satisfies Localized,
  shortName: { ar: "إسلام السمان", en: "Islam El-Samman" } satisfies Localized,
  specialty: {
    ar: "جراحة عامة وجراحة المناظير",
    en: "General & Laparoscopic Surgery",
  } satisfies Localized,

  /** Academic / professional title, e.g. lecturer or consultant. */
  title: null as Localized | null,
  /** Short biography approved by the doctor. */
  bio: null as Localized | null,
  /**
   * DEMO CONTENT — shown on the About page while `bio` is null. It describes
   * the way of working only (no degrees, posts, hospitals, numbers or results).
   * Replace it with the approved biography by filling `bio`.
   */
  introDemo: {
    ar: "في كل استشارة تبدأ الخطوة الأولى بالاستماع: إلى قصة الأعراض، وإلى ما يقلقك، وإلى ما تتوقعه من العلاج. بعدها يأتي الفحص ومراجعة التحاليل والأشعة، ثم شرح واضح للحالة بالرسوم واللغة البسيطة عند الحاجة. وعندما تكون الجراحة هي الخيار الأنسب، تعرف قبلها ما الذي سيحدث، وكيف تستعد، وما الذي تتوقعه في أيام التعافي، مع متابعة بعد العملية حتى تعود إلى نشاطك.",
    en: "Every consultation starts with listening — to the story of your symptoms, to what worries you, and to what you hope treatment will achieve. Then comes the examination and a review of your tests and imaging, followed by a clear explanation of the condition, with simple drawings and plain language when that helps. When surgery is the right option, you know beforehand what will happen, how to prepare and what to expect in the days of recovery — with follow-up afterwards until you are back to your routine.",
  } satisfies Localized,
  qualifications: [] as Localized[],
  memberships: [] as Localized[],
  hospitals: [] as Localized[],
  yearsOfExperience: null as number | null,

  /**
   * Professional portrait placed in /public, for example:
   * { src: "/doctor/portrait.jpg", width: 1200, height: 1500 }
   */
  portrait: null as { src: string; width: number; height: number } | null,
};

export const clinic = {
  /** International format, digits only, e.g. "20XXXXXXXXXX". Enables WhatsApp booking. */
  whatsapp: null as string | null,
  /** Display format, e.g. "+20 XX XXXX XXXX". */
  phone: null as string | null,
  email: null as string | null,
  address: null as Localized | null,
  hours: null as Localized | null,
  mapUrl: null as string | null,
};

/** The networks shown in the hero panel, in display order. */
export const networks = ["facebook", "instagram", "youtube", "tiktok"] as const;
export type Network = (typeof networks)[number];

/**
 * Full profile links, e.g. "https://www.facebook.com/…". A network without a
 * link keeps its key in the panel, marked "to be added", and is not clickable.
 */
export const social: Record<Network, string | null> = {
  facebook: null,
  instagram: null,
  youtube: null,
  tiktok: null,
};
