import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/content/types";
import { JsonLd } from "@/components/json-ld";
import { ArticleLibrarySection, EditorialStandards, FeaturedArticle } from "@/components/sections/article-sections";
import { CtaBand } from "@/components/sections/cta-band";
import { PageHero } from "@/components/sections/page-hero";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { pageGraph } from "@/lib/structured-data";

export async function generateMetadata({ params }: PageProps<"/[lang]/articles">): Promise<Metadata> {
  const { lang } = await params;
  return hasLocale(lang) ? pageMetadata(lang, "articles") : {};
}

export default async function ArticlesPage({ params }: PageProps<"/[lang]/articles">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const props = { locale: lang, t };

  return (
    <>
      <JsonLd data={pageGraph(lang, t, "articles")} />
      <PageHero {...props} page="articles" />
      <FeaturedArticle {...props} />
      <ArticleLibrarySection {...props} index="01" />
      <EditorialStandards {...props} index="02" />
      <CtaBand {...props} surface="bg-bone" />
    </>
  );
}
