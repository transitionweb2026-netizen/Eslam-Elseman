import type { Metadata } from "next";
import Link from "next/link";
import { SectionManager } from "@/components/admin/section-manager";
import { PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { getSections } from "@/lib/admin/data";
import { getLang } from "@/lib/admin/lang";
import { getPage } from "@/lib/admin/page-data";

export const metadata: Metadata = { title: "السكاشن | Sections" };
export const instant = false;

export default async function PageSectionsPage({ params }: PageProps<"/admin/pages/[key]">) {
  const { client } = await requireAdmin();
  const page = await getPage(client, (await params).key);
  const [lang, sections] = await Promise.all([getLang(), getSections(client, page.id)]);
  const ar = lang === "ar";
  return (
    <>
      <PageTitle title={page[`label_${lang}`]} about={ar ? "السكاشن بترتيب ظهورها للزوار." : "The sections in the order visitors see them."}>
        <Link href={`/admin/pages/${page.key}/details`} className="adm-btn adm-btn--line adm-btn--sm">
          {ar ? "الاسم ومحركات البحث" : "Name and search"}
        </Link>
      </PageTitle>
      <SectionManager key={page.id} page={page} sections={sections} />
    </>
  );
}
