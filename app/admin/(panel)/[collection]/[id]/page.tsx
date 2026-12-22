import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentEditor } from "@/components/admin/form/record-editor";
import { requireAdmin } from "@/lib/admin/auth";
import { getRow } from "@/lib/admin/data";
import { getEditorData } from "@/lib/admin/editor-data";
import { contentTypeByPath, entities, entityFields, isSingleton } from "@/lib/cms/entities";
import { isUuid } from "@/lib/cms/validate";

export const instant = false;
type Props = PageProps<"/admin/[collection]/[id]">;

const typeOf = (path: string) => (Object.hasOwn(contentTypeByPath, path) ? contentTypeByPath[path] : null);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const type = typeOf((await params).collection);
  return type ? { title: `${entities[type].one.ar} | ${entities[type].one.en}` } : {};
}

export default async function ItemPage({ params }: Props) {
  const { client } = await requireAdmin();
  const { collection, id } = await params;
  const type = typeOf(collection);
  if (!type || type === "page" || isSingleton(type)) notFound();
  const isNew = id === "new" && entities[type].collection?.create === true;
  if (!isNew && !isUuid(id)) notFound();
  const row = isNew ? null : await getRow(client, type, id);
  if (!isNew && !row) notFound();
  return <ContentEditor key={id} type={type} row={row} {...await getEditorData(client, entityFields(type), row ?? {})} />;
}
