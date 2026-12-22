import { videoSamples, writtenSamples } from "@/content/testimonials";
import { images } from "@/content/images";
import { bundledPicture } from "@/lib/images";
import type { Credit, Site, TestimonialItem } from "./site";

/**
 * Temporary samples that fill empty testimonial places. They are layout text, not
 * patients: they live in the code (never in the testimonials table), always carry
 * a visible "sample" label, and a section shows them only while its "samples"
 * switch is on.
 */
export type SampleItem = TestimonialItem & { sample: true };

export function testimonialSamples(site: Pick<Site, "locale" | "services">): Record<"written" | "video", SampleItem[]> {
  const { locale } = site;
  const service = (id?: string) => site.services.find((item) => item.id === id)?.name ?? null;
  const base = { author: "", src: null, sample: true as const };
  return {
    written: writtenSamples.map((item) => ({
      ...base, id: item.id, kind: "written", quote: item.quote[locale], title: "", cover: null, service: service(item.serviceId),
    })),
    video: videoSamples.map((item) => ({
      ...base, id: item.id, kind: "video", quote: "", title: item.title[locale], cover: bundledPicture(item.cover, locale), service: service(item.serviceId),
    })),
  };
}

/** The sample covers are licensed photos too, so they are credited while they are shown. */
export const sampleCredits = (locale: Site["locale"]): Credit[] =>
  videoSamples.map(({ cover }) => {
    const { alt, credit } = images[cover];
    return { key: `sample-${cover}`, alt: alt[locale], creator: credit.creator, license: credit.license, source: credit.source };
  });
