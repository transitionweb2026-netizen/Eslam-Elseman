import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/content/types";
import { JsonLd } from "@/components/json-ld";
import { About } from "@/components/sections/about";
import { CtaBand } from "@/components/sections/cta-band";
import { FeaturedProcedures } from "@/components/sections/featured-procedures";
import { Hero } from "@/components/sections/hero";
import { MediaTeaser } from "@/components/sections/media-teaser";
import { Specialties } from "@/components/sections/specialties";
import { Testimonials } from "@/components/sections/testimonials";
import { WhyChoose } from "@/components/sections/why-choose";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { homeGraph } from "@/lib/structured-data";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  return hasLocale(lang) ? pageMetadata(lang, "home") : {};
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const props = { locale: lang, t };

  return (
    <>
      <JsonLd data={homeGraph(lang, t)} />
      <Hero {...props} />
      <About {...props} index="01" variant="summary" />
      <Specialties {...props} index="02" />
      <FeaturedProcedures {...props} index="03" />
      <WhyChoose {...props} index="04" />
      <Testimonials {...props} index="05" variant="home" tone="dark" />
      <MediaTeaser {...props} index="06" />
      <CtaBand {...props} />
    </>
  );
}
