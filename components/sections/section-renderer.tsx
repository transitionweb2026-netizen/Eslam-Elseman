import type { ComponentType } from "react";
import { sectionDefinition, type SectionType } from "@/lib/cms/sections";
import type { Site } from "@/lib/cms/site";
import type { PageKey } from "@/lib/site";
import { About } from "./about";
import { AreasSection } from "./areas-section";
import { ArticleLibrarySection, EditorialStandards, FeaturedArticle } from "./article-sections";
import { CarePathway } from "./care-pathway";
import { Contact } from "./contact";
import { Credentials } from "./credentials";
import { CtaBand } from "./cta-band";
import { Faq } from "./faq";
import { FeaturedProcedures } from "./featured-procedures";
import { Hero } from "./hero";
import { Journey } from "./journey";
import { MediaTeaser } from "./media-teaser";
import { PageHero } from "./page-hero";
import { Services } from "./services";
import { Specialties } from "./specialties";
import { Statistics } from "./statistics";
import { Testimonials } from "./testimonials";
import { TextImage } from "./text-image";
import type { SectionProps } from "./types";
import { FeaturedVideo, VideoLibrarySection } from "./video-sections";
import { Visit } from "./visit";
import { WhyChoose } from "./why-choose";

const components: { [T in SectionType]: ComponentType<SectionProps<T>> } = {
  home_hero: Hero,
  page_hero: PageHero,
  about_intro: About,
  specialty_panels: Specialties,
  specialty_areas: AreasSection,
  featured_services: FeaturedProcedures,
  services_index: Services,
  why_choose: WhyChoose,
  testimonials: Testimonials,
  education: MediaTeaser,
  cta: CtaBand,
  image_gallery: CarePathway,
  credentials: Credentials,
  journey: Journey,
  featured_video: FeaturedVideo,
  video_gallery: VideoLibrarySection,
  featured_article: FeaturedArticle,
  article_library: ArticleLibrarySection,
  editorial_standards: EditorialStandards,
  contact_booking: Contact,
  visit_info: Visit,
  faq: Faq,
  text_image: TextImage,
  statistics: Statistics,
};

/** Draws a page's sections in the order set in the dashboard, with running numbers and unique anchors. */
export function PageSections({ site, page }: { site: Site; page: PageKey }) {
  const sections = site.pages[page]?.sections ?? [];
  const seen = new Map<string, number>();
  let number = 0;

  return sections.map((section, i) => {
    const definition = sectionDefinition(section.type);
    const repeat = (seen.get(definition.anchor) ?? 0) + 1;
    seen.set(definition.anchor, repeat);
    if (definition.numbered) number += 1;
    // The map above pairs every type with its own component; TypeScript cannot follow that per item.
    const Section = components[section.type] as ComponentType<SectionProps<SectionType>>;
    return (
      <Section
        key={section.id}
        site={site}
        page={page}
        data={section.data}
        surface={section.surface}
        id={repeat === 1 ? definition.anchor : `${definition.anchor}-${repeat}`}
        index={String(number).padStart(2, "0")}
        above={sections[i - 1]?.surface ?? null}
        below={sections[i + 1]?.surface ?? null}
        after={sections[i - 1]?.type ?? null}
      />
    );
  });
}
