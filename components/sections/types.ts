import type { Dictionary } from "@/content/dictionaries/ar";
import type { Locale } from "@/content/types";

export type SectionProps = {
  locale: Locale;
  t: Dictionary;
};

/** Sections with an editorial heading take their running number from the page ("01", "02", …). */
export type IndexedSectionProps = SectionProps & {
  index: string;
};
