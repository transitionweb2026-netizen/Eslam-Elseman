import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SectionEditor } from "@/components/admin/form/record-editor";
import { requireAdmin } from "@/lib/admin/auth";
import { getSections } from "@/lib/admin/data";
import { getEditorData } from "@/lib/admin/editor-data";
import { getLang } from "@/lib/admin/lang";
import { getPage } from "@/lib/admin/page-data";
import { isSectionType, sectionDefinition } from "@/lib/cms/sections";
import { pagePath } from "@/lib/site";

export const metadata: Metadata = { title: "تعديل سكشن | Edit section" };
export const instant = false;

export default async function SectionPage({ params }: PageProps<"/admin/pages/[key]/sections/[id]">) {
  const { client } = await requireAdmin();
  const { key, id } = await params;
  const page = await getPage(client, key);
  const [lang, sections] = await Promise.all([getLang(), getSections(client, page.id)]);
  const section = sections.find((entry) => entry.id === id);
  if (!section || !isSectionType(section.type)) notFound();
  const { type } = section;
  const data = await getEditorData(client, sectionDefinition(type).fields, section.data);
  return (
    <>
      <nav aria-label={lang === "ar" ? "مسار" : "Breadcrumb"} className="mb-3 text-sm">
        <Link href={`/admin/pages/${page.key}`} className="font-medium text-gold-deep underline decoration-gold/40 underline-offset-4 hover:decoration-gold">
          {lang === "ar" ? `سكاشن صفحة ${page.label_ar}` : `Sections of ${page.label_en}`}
        </Link>
      </nav>
      <SectionEditor
        key={section.id}
        section={{ ...section, type }}
        page={{
          id: page.id, version: page.version, status: page.status, published_version: page.published_version, published_at: page.published_at,
          updated_at: page.updated_at, sort_order: page.sort_order, is_demo: page.is_demo, label: page[`label_${lang}`], path: pagePath[page.key],
        }}
        siblings={sections.map((entry) => ({ id: entry.id, type: entry.type }))}
        {...data}
      />
    </>
  );
}
