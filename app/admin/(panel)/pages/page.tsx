import type { Metadata } from "next";
import Link from "next/link";
import { LayoutList, Search } from "lucide-react";
import { PageTitle, StatusBadge } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { formatDate } from "@/lib/admin/i18n";
import { getLang } from "@/lib/admin/lang";
import type { RowMeta } from "@/lib/admin/types";
import { pagePath, type PageKey } from "@/lib/site";

export const metadata: Metadata = { title: "الصفحات | Pages" };
export const instant = false;

type PageRow = RowMeta & { key: PageKey; label_ar: string; label_en: string };

export default async function PagesPage() {
  const { client } = await requireAdmin();
  const [lang, { data, error }, sections] = await Promise.all([
    getLang(),
    client.from("pages").select("*").order("sort_order").returns<PageRow[]>(),
    client.from("page_sections").select("page_id").returns<{ page_id: string }[]>(),
  ]);
  if (error) throw new Error(`Supabase: ${error.message}`);
  const countOf = (id: string) => (sections.data ?? []).filter((section) => section.page_id === id).length;
  const ar = lang === "ar";
  return (
    <>
      <PageTitle
        title={ar ? "الصفحات والسكاشن" : "Pages and sections"}
        about={ar ? "ست صفحات ثابتة. افتح أي صفحة لتعديل سكاشنها وترتيبها." : "Six fixed pages. Open one to edit and arrange its sections."}
      />
      <ul className="grid gap-4 md:grid-cols-2">
        {data.map((page) => (
          <li key={page.id} className="adm-card adm-card--gold p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h2 className="text-xl font-bold">{page[`label_${lang}`]}</h2>
              <StatusBadge lang={lang} status={page.status} hasChanges={page.version !== page.published_version} />
            </div>
            <p className="mt-1 text-sm text-stone">
              <span dir="ltr">{`/${lang}${pagePath[page.key]}`}</span> · {ar ? `${countOf(page.id)} سكشن` : `${countOf(page.id)} sections`} · {formatDate(lang, page.updated_at)}
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link href={`/admin/pages/${page.key}`} className="adm-btn adm-btn--ink adm-btn--sm">
                <LayoutList aria-hidden className="size-4" />
                {ar ? "السكاشن" : "Sections"}
              </Link>
              <Link href={`/admin/pages/${page.key}/details`} className="adm-btn adm-btn--line adm-btn--sm">
                <Search aria-hidden className="size-4" />
                {ar ? "الاسم ومحركات البحث" : "Name and search"}
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
