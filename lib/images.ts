import type { StaticImageData } from "next/image";
import { images, type ImageKey, type SiteImage } from "@/content/images";
import type { Locale } from "@/content/types";

/** An image resolved for one locale — a plain, serializable shape for client components. */
export type Picture = {
  src: StaticImageData;
  alt: string;
  /** CSS object-position. */
  position: string;
  /** Mirror on Arabic pages when used as a full-width cover. */
  mirror: boolean;
};

export function picture(key: ImageKey, locale: Locale): Picture {
  const image: SiteImage = images[key];
  return { src: image.src, alt: image.alt[locale], position: image.position ?? "50% 50%", mirror: image.mirror ?? false };
}

/** Credits for the footer list: one line per photo, even when several places use it. */
export function imageCredits(locale: Locale) {
  const listed = new Set<string>();
  return (Object.keys(images) as ImageKey[])
    .map((key) => {
      const image: SiteImage = images[key];
      if (!image.credit || listed.has(image.credit.source)) return null;
      listed.add(image.credit.source);
      return { key, alt: image.alt[locale], ...image.credit };
    })
    .filter((credit) => credit !== null);
}
