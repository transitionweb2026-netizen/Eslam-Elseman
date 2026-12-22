import type { Metadata } from "next";
import Link from "next/link";
import { ActivityList } from "@/components/admin/activity-list";
import { PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { getRevisions } from "@/lib/admin/data";
import { getLang } from "@/lib/admin/lang";
import { typeLabel } from "@/lib/admin/labels";
import { isContentType, type ContentType } from "@/lib/cms/entities";
import { isUuid } from "@/lib/cms/validate";

export const metadata: Metadata = { title: "سجل التعديلات | History" };
export const instant = false;

export default async function ActivityPage({ searchParams }: PageProps<"/admin/activity">) {
  const { client } = await requireAdmin();
  const { type, id } = await searchParams;
  const known: ContentType | "section" | null = type === "section" ? type : isContentType(type) ? type : null;
  const filter = known && isUuid(id) ? { type: known, id } : undefined;
  const [lang, revisions] = await Promise.all([getLang(), getRevisions(client, filter ? 60 : 100, filter)]);
  const ar = lang === "ar";
  return (
    <>
      <PageTitle
        title={filter ? (ar ? `النسخ السابقة: ${typeLabel(filter.type, lang)}` : `Earlier versions: ${typeLabel(filter.type, lang)}`) : ar ? "سجل التعديلات" : "History"}
        about={ar ? "آخر 60 نسخة من كل عنصر، وأي نسخة يمكن استرجاعها كمسودة." : "The latest 60 versions of each item. Any of them can be restored as a draft."}
      >
        {filter && (
          <Link href="/admin/activity" className="adm-btn adm-btn--line adm-btn--sm">
            {ar ? "كل التعديلات" : "All changes"}
          </Link>
        )}
      </PageTitle>
      <ActivityList revisions={revisions} />
    </>
  );
}
