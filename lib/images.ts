import type { StaticImageData } from "next/image";
import { images, type ImageKey, type SiteImage } from "@/content/images";
import type { Locale } from "@/content/types";

/** An image resolved for one locale — a plain, serializable shape for client components. */
export type Picture = {
  /** A bundled file, or a file in Supabase Storage with the same shape. */
  src: StaticImageData;
  alt: string;
  /** CSS object-position. */
  position: string;
  /** Mirror on Arabic pages when used as a full-width cover. */
  mirror: boolean;
};

/** A bundled image. Everything editable comes from the media library instead (lib/cms/site.ts). */
export function bundledPicture(key: ImageKey, locale: Locale): Picture {
  const image: SiteImage = images[key];
  return { src: image.src, alt: image.alt[locale], position: image.position ?? "50% 50%", mirror: image.mirror ?? false };
}
