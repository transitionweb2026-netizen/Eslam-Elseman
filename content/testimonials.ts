import type { Localized } from "./types";

/**
 * Patient testimonials.
 *
 * CONTENT POLICY — testimonials are never written, paraphrased or invented.
 * An entry is added only when the patient has given written consent, and the
 * quote is published exactly as the patient wrote or said it. `consentDate`
 * is required so every published testimonial is traceable to that consent.
 * While the lists are empty, the site shows "awaiting patient consent" slots.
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
  /** Short title for the card, approved by the patient. */
  title: Localized;
  author: Localized;
  serviceId?: string;
  consentDate: string;
};

export const writtenTestimonials: WrittenTestimonial[] = [];

export const videoTestimonials: VideoTestimonial[] = [];
