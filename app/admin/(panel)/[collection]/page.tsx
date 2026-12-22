import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionList } from "@/components/admin/collection-list";
import { ContentEditor } from "@/components/admin/form/record-editor";
import { TextsEditor } from "@/components/admin/texts-editor";
import { requireAdmin } from "@/lib/admin/auth";
import { getList, getMediaIn, getOptions, getRow } from "@/lib/admin/data";
import { getEditorData } from "@/lib/admin/editor-data";
import { getLang } from "@/lib/admin/lang";
import { contentTypeByPath, entities, entityFields, isSingleton } from "@/lib/cms/entities";
import { flattenTexts, interfaceTexts } from "@/lib/cms/interface-texts";
import { getDictionary } from "@/lib/i18n";

export const instant = false;
type Props = PageProps<"/admin/[collection]">;

const typeOf = (path: string) => (Object.hasOwn(contentTypeByPath, path) ? contentTypeByPath[path] : null);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const type = typeOf((await params).collection);
  return type ? { title: `${entities[type].many.ar} | ${entities[type].many.en}` } : {};
}

/** Every list (services, articles, …) and every single record (settings, footer, …). */
export default async function CollectionPage({ params }: Props) {
  const { client } = await requireAdmin();
  const type = typeOf((await params).collection);
  if (!type || type === "page") notFound();

  if (isSingleton(type)) {
    const row = await getRow(client, type, null);
    if (!row) notFound();
    if (type === "texts") {
      return <TextsEditor row={row} base={{ ar: flattenTexts(interfaceTexts(getDictionary("ar"))), en: flattenTexts(interfaceTexts(getDictionary("en"))) }} />;
    }
    return <ContentEditor type={type} row={row} {...await getEditorData(client, entityFields(type), row)} />;
  }

  const [lang, rows] = await Promise.all([getLang(), getList(client, type)]);
  const { filterField } = entities[type];
  const field = filterField ? entityFields(type)[filterField] : undefined;
  const [media, options] = await Promise.all([
    getMediaIn(client, rows.map((row) => row.imageId)),
    field?.kind === "ref" ? getOptions(client, [field.to]) : null,
  ]);
  const filters =
    field?.kind === "ref"
      ? (options?.[field.to] ?? []).map((option) => ({ value: option.id, label: option[lang] || option.ar }))
      : field?.kind === "select"
        ? field.options.map((option) => ({ value: option.value, label: option.label[lang] }))
        : [];
  return <CollectionList key={type} type={type} rows={rows} media={media} filters={filters} />;
}
