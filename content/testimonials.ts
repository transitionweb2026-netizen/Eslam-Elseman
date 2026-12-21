import type { ImageKey } from "./images";
import type { Localized } from "./types";

/**
 * Patient testimonials.
 *
 * CONTENT POLICY — a real entry is added only when the patient has given
 * written consent, and the quote is published exactly as the patient wrote or
 * said it. `consentDate` is required so every published testimonial is
 * traceable to that consent.
 *
 * Until real entries exist, the SAMPLES at the end of this file fill the
 * empty positions. They are written for layout only and every one is shown
 * with a visible "sample" chip. They must never be published as real.
 */

export type WrittenTestimonial = {
  id: string;
  quote: Localized;
  /** How the patient agreed to be credited, e.g. first name or initials. */
  author: Localized;
  /** Related procedure id from content/services.ts. */
  serviceId?: string;
  /** ISO date of the written consent. */
  consentDate: string;
};

export type VideoTestimonial = {
  id: string;
  /** YouTube Shorts / watch URL or a /public file path (see content/media.ts). */
  src: string;
  /** Overrides the orientation detected from `src`. */
  orientation?: "portrait" | "landscape";
  /** Cover shown before playing; a YouTube video falls back to its own thumbnail. */
  cover?: ImageKey;
  /** Short title for the card, approved by the patient. */
  title: Localized;
  author: Localized;
  serviceId?: string;
  consentDate: string;
};

/** Real testimonials. Each one replaces a sample automatically. */
export const writtenTestimonials: WrittenTestimonial[] = [];

export const videoTestimonials: VideoTestimonial[] = [];

/* ==========================================================================
   DEMO SAMPLES — not real patients. Set `showSamples` to false before the
   site goes public to remove them all at once.
   ========================================================================== */

export const showSamples = true;

export type WrittenSample = Pick<WrittenTestimonial, "id" | "quote" | "serviceId">;
export type VideoSample = Pick<VideoTestimonial, "id" | "title" | "serviceId"> & { cover: ImageKey };

export const writtenSamples: WrittenSample[] = [
  {
    id: "sample-explained",
    serviceId: "lap-cholecystectomy",
    quote: {
      ar: "شُرحت لي حالتي بالرسم خطوة بخطوة، وعرفت الخيارات المتاحة ومميزات كل منها قبل أن أقرر. دخلت العملية وأنا أعرف ما الذي سيحدث.",
      en: "My condition was explained to me step by step with a drawing, and I knew the options and what each one offered before I decided. I went into surgery knowing what would happen.",
    },
  },
  {
    id: "sample-follow-up",
    serviceId: "lap-hernia",
    quote: {
      ar: "وصلتني تعليمات واضحة قبل العملية وبعدها: ماذا آكل، ومتى أتحرك، ومتى أتصل بالعيادة. وفي كل زيارة متابعة كانت أسئلتي تجد إجابة.",
      en: "I was given clear instructions before and after the operation: what to eat, when to move and when to call the clinic. At every follow-up visit my questions were answered.",
    },
  },
  {
    id: "sample-decision",
    serviceId: "thyroid",
    quote: {
      ar: "كنت قلقاً من الجراحة، فبدأنا بالفحوصات وناقشنا البدائل. أكثر ما طمأنني أن كل خطوة كانت مفهومة قبل أن نبدأ بها.",
      en: "I was worried about surgery, so we started with the tests and talked through the alternatives. What reassured me most was understanding each step before we began it.",
    },
  },
];

export const videoSamples: VideoSample[] = [
  {
    id: "sample-first-day",
    cover: "story-ward",
    serviceId: "lap-cholecystectomy",
    title: { ar: "أول يوم بعد العملية", en: "The first day after surgery" },
  },
  {
    id: "sample-surgery-day",
    cover: "story-corridor",
    serviceId: "lap-hernia",
    title: { ar: "يوم العملية من البداية", en: "The day of surgery, from the start" },
  },
  {
    id: "sample-home-care",
    cover: "story-hands",
    serviceId: "pilonidal",
    title: { ar: "العناية بالجرح في المنزل", en: "Looking after the wound at home" },
  },
  {
    id: "sample-first-visit",
    cover: "story-clinic",
    serviceId: "anorectal",
    title: { ar: "من أول كشف إلى المتابعة", en: "From the first visit to follow-up" },
  },
];
