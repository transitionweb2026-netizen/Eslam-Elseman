import { notFound } from "next/navigation";
import { hasLocale } from "@/content/types";
import { JsonLd } from "@/components/json-ld";
import { getSite } from "@/lib/cms/source";
import { pageMetadata } from "@/lib/metadata";
import type { PageKey } from "@/lib/site";
import { pageGraph } from "@/lib/structured-data";
import { PageSections } from "./section-renderer";

/** A published page in an active language, or a 404. */
export async function PageBody({ lang, page }: { lang: string; page: PageKey }) {
  if (!hasLocale(lang)) notFound();
  const site = await getSite(lang);
  if (!site.pages[page]) notFound();
  const graph = pageGraph(site, page);
  return (
    <>
      {graph && <JsonLd data={graph} />}
      <PageSections site={site} page={page} />
    </>
  );
}

export async function bodyMetadata(lang: string, page: PageKey) {
  return hasLocale(lang) ? pageMetadata(await getSite(lang), page) : {};
}
