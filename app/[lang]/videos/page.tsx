import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/content/types";
import { JsonLd } from "@/components/json-ld";
import { CtaBand } from "@/components/sections/cta-band";
import { PageHero } from "@/components/sections/page-hero";
import { Testimonials } from "@/components/sections/testimonials";
import { FeaturedVideo, VideoLibrarySection } from "@/components/sections/video-sections";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { pageGraph } from "@/lib/structured-data";

export async function generateMetadata({ params }: PageProps<"/[lang]/videos">): Promise<Metadata> {
  const { lang } = await params;
  return hasLocale(lang) ? pageMetadata(lang, "videos") : {};
}

export default async function VideosPage({ params }: PageProps<"/[lang]/videos">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const props = { locale: lang, t };

  return (
    <>
      <JsonLd data={pageGraph(lang, t, "videos")} />
      <PageHero {...props} page="videos" />
      <FeaturedVideo {...props} />
      <VideoLibrarySection {...props} index="01" />
      <Testimonials {...props} index="02" variant="videos" tone="dark" />
      <CtaBand {...props} />
    </>
  );
}
