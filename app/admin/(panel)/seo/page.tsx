import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Empty, PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { getLang } from "@/lib/admin/lang";
import { pagePath, siteUrl, type PageKey } from "@/lib/site";
import { summarize } from "@/lib/text";

export const metadata: Metadata = { title: "محركات البحث | Search engines" };
export const instant = false;

type Texts = Record<`${"seo_title" | "seo_description"}_${"ar" | "en"}`, string> & { id: string; noindex: boolean };
type PageSeo = Texts & { key: PageKey; label_ar: string; label_en: string };
type ArticleSeo = Texts & Record<`${"title" | "excerpt" | "slug"}_${"ar" | "en"}`, string>;

/** How each page and article appears in search results, with a link to its editor. */
export default async function SeoPage() {
  const { client } = await requireAdmin();
  const seo = "id,noindex,seo_title_ar,seo_title_en,seo_description_ar,seo_description_en";
  const [lang, pages, articles, settings] = await Promise.all([
    getLang(),
    client.from("pages").select(`${seo},key,label_ar,label_en`).order("sort_order").returns<PageSeo[]>(),
    client.from("articles").select(`${seo},title_ar,title_en,excerpt_ar,excerpt_en,slug_ar,slug_en`).order("sort_order").returns<ArticleSeo[]>(),
    client.from("site_settings").select("site_name_ar,site_name_en").maybeSingle<Record<"site_name_ar" | "site_name_en", string>>(),
  ]);
  if (pages.error || articles.error) throw new Error("Supabase: could not read the search settings");
  const ar = lang === "ar";

  const card = (key: string, name: string, href: string, noindex: boolean, entry: (l: "ar" | "en") => { title: string; description: string; path: string }) => (
    <li key={key} className="adm-card p-5">
      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <h3 className="grow font-bold">{name}</h3>
        {noindex && <Badge tone="red">{ar ? "مخفية عن البحث" : "Hidden from search"}</Badge>}
        <Link href={href} className="adm-btn adm-btn--line adm-btn--sm">
          {ar ? "تعديل" : "Edit"}
        </Link>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        {(["ar", "en"] as const).map((l) => {
          const { title, description, path } = entry(l);
          return (
            <div key={l} dir={l === "ar" ? "rtl" : "ltr"} lang={l} className="min-w-0 bg-white p-4 text-start">
              <p dir="ltr" className="truncate text-xs text-stone rtl:text-end">
                {siteUrl}/{l}
                {path}
              </p>
              <p className="mt-1 truncate text-lg text-[#1a0dab]">{title || "—"}</p>
              <p className="mt-0.5 line-clamp-2 text-sm text-stone">{description || "—"}</p>
              <p className="mt-2 flex flex-wrap gap-1.5">
                {title.length > 60 && <Badge tone="gold">{ar ? `العنوان طويل (${title.length})` : `Long title (${title.length})`}</Badge>}
                {!description && <Badge tone="red">{ar ? "بدون وصف" : "No description"}</Badge>}
                {description.length > 160 && <Badge tone="gold">{ar ? `الوصف طويل (${description.length})` : `Long description (${description.length})`}</Badge>}
              </p>
            </div>
          );
        })}
      </div>
    </li>
  );

  return (
    <>
      <PageTitle
        title={ar ? "محركات البحث" : "Search engines"}
        about={ar ? "شكل كل صفحة ومقال تقريباً في نتائج Google." : "Roughly how each page and article looks in Google results."}
      >
        <Link href="/admin/settings#group-seo" className="adm-btn adm-btn--line adm-btn--sm">
          {ar ? "الإعدادات الافتراضية" : "Defaults"}
        </Link>
      </PageTitle>
      <h2 className="mb-3 text-lg font-bold">{ar ? "الصفحات" : "Pages"}</h2>
      <ul className="space-y-4">
        {pages.data.map((page) =>
          card(page.id, page[`label_${lang}`], `/admin/pages/${page.key}/details`, page.noindex, (l) => ({
            title: page[`seo_title_${l}`] || `${page[`label_${l}`]} | ${settings.data?.[`site_name_${l}`] ?? ""}`,
            description: page[`seo_description_${l}`],
            path: pagePath[page.key],
          })),
        )}
      </ul>
      <h2 className="mt-10 mb-3 text-lg font-bold">{ar ? "المقالات" : "Articles"}</h2>
      {articles.data.length === 0 ? (
        <Empty title={ar ? "لا توجد مقالات" : "No articles"} />
      ) : (
        <ul className="space-y-4">
          {articles.data.map((article) =>
            card(article.id, article[`title_${lang}`], `/admin/articles/${article.id}#group-seo`, article.noindex, (l) => ({
              title: article[`seo_title_${l}`] || `${article[`title_${l}`]} | ${settings.data?.[`site_name_${l}`] ?? ""}`,
              description: article[`seo_description_${l}`] || summarize(article[`excerpt_${l}`] ?? ""),
              path: `/articles/${article[`slug_${l}`]}`,
            })),
          )}
        </ul>
      )}
    </>
  );
}
