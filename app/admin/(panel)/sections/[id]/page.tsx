import { notFound, redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { isUuid } from "@/lib/cms/validate";

export const instant = false;

/** Links from the history and the media library know a section but not its page. */
export default async function SectionRedirect({ params }: PageProps<"/admin/sections/[id]">) {
  const { client } = await requireAdmin();
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const { data: section } = await client.from("page_sections").select("page_id").eq("id", id).maybeSingle();
  const { data: page } = section ? await client.from("pages").select("key").eq("id", section.page_id).maybeSingle() : { data: null };
  if (!page) notFound();
  redirect(`/admin/pages/${page.key}/sections/${id}`);
}
