import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/content/types";
import { JsonLd } from "@/components/json-ld";
import { AreasSection } from "@/components/sections/areas-section";
import { CtaBand } from "@/components/sections/cta-band";
import { Journey } from "@/components/sections/journey";
import { PageHero } from "@/components/sections/page-hero";
import { Services } from "@/components/sections/services";
import { Testimonials } from "@/components/sections/testimonials";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { pageGraph } from "@/lib/structured-data";

export async function generateMetadata({ params }: PageProps<"/[lang]/services">): Promise<Metadata> {
  const { lang } = await params;
  return hasLocale(lang) ? pageMetadata(lang, "services") : {};
}

export default async function ServicesPage({ params }: PageProps<"/[lang]/services">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const props = { locale: lang, t };

  return (
    <>
      <JsonLd data={pageGraph(lang, t, "services")} />
      <PageHero {...props} page="services" />
      <AreasSection {...props} index="01" copy="highlights" />
      <Services {...props} index="02" />
      <Journey {...props} index="03" backing="bg-bone" />
      <Testimonials {...props} index="04" variant="services" surface="bg-bone" />
      <CtaBand {...props} />
    </>
  );
}
