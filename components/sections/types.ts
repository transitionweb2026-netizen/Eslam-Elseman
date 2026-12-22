import type { SectionType, SectionValues, Surface } from "@/lib/cms/sections";
import type { Site } from "@/lib/cms/site";
import type { PageKey } from "@/lib/site";

/** What components/sections/section-renderer.tsx passes to every section. */
export type SectionProps<T extends SectionType> = {
  site: Site;
  page: PageKey;
  data: SectionValues<T>;
  surface: Surface;
  /** Anchor of the section; its heading is `${id}-title`. */
  id: string;
  /** Running number in the page ("01", "02", …). */
  index: string;
  /** Surfaces of the neighbouring sections, for edges that show what is next to them. */
  above: Surface | null;
  below: Surface | null;
  /** Type of the section above. */
  after: SectionType | null;
};
