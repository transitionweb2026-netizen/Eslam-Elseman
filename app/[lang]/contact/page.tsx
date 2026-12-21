import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/content/types";
import { JsonLd } from "@/components/json-ld";
import { Contact } from "@/components/sections/contact";
import { Faq } from "@/components/sections/faq";
import { PageHero } from "@/components/sections/page-hero";
import { Visit } from "@/components/sections/visit";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { pageGraph } from "@/lib/structured-data";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  return hasLocale(lang) ? pageMetadata(lang, "contact") : {};
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const props = { locale: lang, t };

  return (
    <>
      <JsonLd data={pageGraph(lang, t, "contact")} />
      <PageHero {...props} page="contact" backing="bg-gold" />
      <Contact {...props} index="01" />
      <Visit {...props} index="02" />
      <Faq {...props} index="03" />
    </>
  );
}
