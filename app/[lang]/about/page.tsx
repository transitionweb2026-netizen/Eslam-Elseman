import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/content/types";
import { JsonLd } from "@/components/json-ld";
import { About } from "@/components/sections/about";
import { AreasSection } from "@/components/sections/areas-section";
import { CarePathway } from "@/components/sections/care-pathway";
import { Credentials } from "@/components/sections/credentials";
import { CtaBand } from "@/components/sections/cta-band";
import { PageHero } from "@/components/sections/page-hero";
import { Testimonials } from "@/components/sections/testimonials";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { pageGraph } from "@/lib/structured-data";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  return hasLocale(lang) ? pageMetadata(lang, "about") : {};
}

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const props = { locale: lang, t };

  return (
    <>
      <JsonLd data={pageGraph(lang, t, "about")} />
      <PageHero {...props} page="about" />
      <About {...props} index="01" variant="profile" />
      <CarePathway {...props} index="02" />
      <Credentials {...props} index="03" />
      <AreasSection {...props} index="04" copy="areas" />
      <Testimonials {...props} index="05" variant="about" tone="dark" />
      <CtaBand {...props} />
    </>
  );
}
