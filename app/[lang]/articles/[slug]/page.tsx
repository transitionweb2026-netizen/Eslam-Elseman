import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Check, Info } from "lucide-react";
import { hasLocale, type Locale } from "@/content/types";
import { RichText } from "@/components/articles/rich-text";
import { PortRing } from "@/components/brand/port-ring";
import { JsonLd } from "@/components/json-ld";
import { ArticleLibrary } from "@/components/media/article-library";
import { BladeButton } from "@/components/ui/blade-button";
import { createContext, type Site, type SiteArticle } from "@/lib/cms/site";
import { getArticleBody, getMediaMap, getPublishedSite, getSite } from "@/lib/cms/source";
import { articleLabels } from "@/lib/media";
import { articleMetadata } from "@/lib/metadata";
import { anchors, pageHref } from "@/lib/site";
import { articleGraph } from "@/lib/structured-data";
import { toParagraphs } from "@/lib/text";

type Props = PageProps<"/[lang]/articles/[slug]">;

export async function generateStaticParams({ params }: { params: { lang: string } }) {
  if (!hasLocale(params.lang)) return [{ slug: "-" }];
  const site = await getPublishedSite(params.lang);
  return site.articles.length ? site.articles.map((article) => ({ slug: article.slug })) : [{ slug: "-" }];
}

type Found = { site: Site; article: SiteArticle } | { redirectTo: string } | null;

async function findArticle(lang: string, rawSlug: string): Promise<Found> {
  if (!hasLocale(lang)) return null;
  const site = await getSite(lang);
  if (!site.pages.articles || (lang === "en" && site.other === null && site.settings.defaultLocale !== "en")) return null;
  let slug = rawSlug;
  try {
    slug = decodeURIComponent(rawSlug);
  } catch {
    return null;
  }
  const article = site.articles.find((entry) => entry.slug === slug);
  if (article) return { site, article };
  // The language switch keeps the address, so the other language's slug can arrive here.
  const twin = site.articles.find((entry) => entry.otherSlug === slug);
  return twin ? { redirectTo: articleHref(lang, twin.slug) } : null;
}

const articleHref = (locale: Locale, slug: string) => `${pageHref(locale, "articles")}/${encodeURIComponent(slug)}`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const found = await findArticle(lang, slug);
  return found && "article" in found ? articleMetadata(found.site, found.article) : {};
}

export default async function ArticlePage({ params }: Props) {
  const { lang, slug } = await params;
  const found = await findArticle(lang, slug);
  if (!found) notFound();
  if ("redirectTo" in found) permanentRedirect(found.redirectTo);

  const { site, article } = found;
  const { locale, t } = site;
  const [body, media] = await Promise.all([article.hasBody ? getArticleBody(article.id, locale) : null, getMediaMap()]);
  const { picture } = createContext(locale, [...media.values()]);
  const labels = articleLabels(t);
  const bookHref = pageHref(locale, "contact", { hash: anchors.booking });
  const more = [
    ...site.articles.filter((entry) => entry.id !== article.id && entry.topic === article.topic),
    ...site.articles.filter((entry) => entry.id !== article.id && entry.topic !== article.topic),
  ].slice(0, 3);
  const meta = [
    article.author && `${t.articles.by} ${article.author}`,
    article.date,
    article.minutes && `${article.minutes} ${t.articles.minutes}`,
  ].filter(Boolean);

  return (
    <>
      {body && !article.noindex && <JsonLd data={articleGraph(site, article)} />}
      <article aria-labelledby="article-title">
        <header id="top" className="tone-dark grain relative isolate overflow-hidden bg-ink text-ivory">
          <div aria-hidden className="absolute inset-0 -z-10">
            <Image
              src={article.cover.src}
              alt=""
              fill
              preload
              placeholder="blur"
              sizes="100vw"
              className="object-cover opacity-45"
              style={{ objectPosition: article.cover.position }}
            />
            <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/70 to-ink/55" />
          </div>
          <div className="shell pt-36 pb-16 lg:pt-48 lg:pb-20">
            <nav aria-label={t.common.breadcrumb}>
              <ol className="flex flex-wrap items-center gap-2 text-sm text-ivory/90">
                <li>
                  <Link href={pageHref(locale, "home")} className="hover:text-lemon">
                    {t.common.breadcrumbHome}
                  </Link>
                </li>
                <li aria-hidden className="h-px w-5 bg-gold" />
                <li>
                  <Link href={pageHref(locale, "articles")} className="hover:text-lemon">
                    {site.pages.articles?.label}
                  </Link>
                </li>
              </ol>
            </nav>
            {article.topicLabel && (
              <p className="cut-blade mt-8 inline-block bg-lemon px-3 py-1 text-xs font-semibold text-ink [--cut:6px]">{article.topicLabel}</p>
            )}
            <h1 id="article-title" className="t-page mt-5 max-w-4xl">
              {article.title}
            </h1>
            {meta.length > 0 && <p className="mt-6 text-mist">{meta.join(" · ")}</p>}
          </div>
        </header>

        <div className="bg-ivory">
          <div className="shell grid gap-14 py-16 lg:grid-cols-12 lg:gap-x-16 lg:py-24">
            <div className="lg:col-span-8">
              <div className="mb-10 space-y-4 border-s-2 border-gold ps-6 text-xl leading-relaxed font-medium text-ink">
                {toParagraphs(article.excerpt).map((paragraph, i) => (
                  <p key={i} className="whitespace-pre-line">
                    {paragraph}
                  </p>
                ))}
              </div>
              {body ? (
                <RichText document={body} locale={locale} picture={picture} />
              ) : (
                <p className="flex max-w-xl items-start gap-3 bg-bone p-5 text-stone">
                  <Info aria-hidden className="mt-1 size-5 flex-none text-gold-deep" strokeWidth={1.8} />
                  {article.otherHasBody ? t.articles.onlyOther : t.articles.fullSoon}
                </p>
              )}
              {article.tags.length > 0 && (
                <ul className="mt-12 flex flex-wrap gap-2 border-t border-ink/10 pt-8">
                  {article.tags.map((tag) => (
                    <li key={tag} className="bg-bone px-3 py-1.5 text-sm text-stone">
                      {tag}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <aside className="lg:col-span-4">
              <div className="space-y-8 lg:sticky lg:top-28">
                {article.points.length > 0 && (
                  <div className="cut-te bg-bone p-7 [--cut:24px]">
                    <h2 className="eyebrow flex items-center gap-2.5 text-gold-deep">
                      <PortRing className="size-4" core="fill-gold-deep" ring="stroke-gold" />
                      {t.articles.points}
                    </h2>
                    <ul className="mt-5 space-y-3">
                      {article.points.map((point) => (
                        <li key={point} className="flex items-start gap-3 leading-snug">
                          <Check aria-hidden className="mt-0.5 size-4 flex-none text-gold-deep" strokeWidth={2.4} />
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {article.related && (
                  <p className="text-sm text-stone">
                    {t.videos.related}:{" "}
                    <Link
                      href={article.related.href}
                      className="font-semibold text-gold-deep underline decoration-gold/40 underline-offset-4 hover:decoration-gold"
                    >
                      {article.related.name}
                    </Link>
                  </p>
                )}
                <BladeButton href={bookHref}>{t.popup.book}</BladeButton>
              </div>
            </aside>
          </div>
        </div>
      </article>

      {more.length > 0 && (
        <section aria-labelledby="more-title" className="bg-bone">
          <div className="shell py-20 lg:py-28">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <h2 id="more-title" className="t-title">
                {t.articles.more}
              </h2>
              <BladeButton href={pageHref(locale, "articles")} variant="ink" size="sm">
                {t.articles.back}
              </BladeButton>
            </div>
            <ArticleLibrary className="mt-12" items={more} labels={labels} bookHref={bookHref} />
          </div>
        </section>
      )}
    </>
  );
}
