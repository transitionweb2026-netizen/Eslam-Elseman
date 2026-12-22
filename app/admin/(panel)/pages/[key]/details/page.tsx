import type { Metadata } from "next";
import { ContentEditor } from "@/components/admin/form/record-editor";
import { requireAdmin } from "@/lib/admin/auth";
import { getSections } from "@/lib/admin/data";
import { getEditorData } from "@/lib/admin/editor-data";
import { getPage } from "@/lib/admin/page-data";
import { entityFields } from "@/lib/cms/entities";

export const metadata: Metadata = { title: "تفاصيل الصفحة | Page details" };
export const instant = false;

export default async function PageDetails({ params }: PageProps<"/admin/pages/[key]/details">) {
  const { client } = await requireAdmin();
  const page = await getPage(client, (await params).key, "/details");
  const [sections, data] = await Promise.all([getSections(client, page.id), getEditorData(client, entityFields("page"), page)]);
  return <ContentEditor key={page.id} type="page" row={page} sections={sections.map(({ id, type }) => ({ id, type }))} {...data} />;
}
