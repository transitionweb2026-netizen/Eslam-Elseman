import Image from "next/image";
import Link from "next/link";
import { Halo3D } from "@/components/brand/halo-3d";
import { PortRing } from "@/components/brand/port-ring";
import { ScalpelRule } from "@/components/brand/scalpel-rule";
import { ArticleLibrary } from "@/components/media/article-library";
import { ArticleSummaryButton } from "@/components/media/article-summary-button";
import { SectionHeading } from "@/components/ui/section-heading";
import { Slab } from "@/components/ui/slab";
import { cn } from "@/lib/cn";
import { surfaceClass } from "@/lib/cms/sections";
import { articleLabels, topicsOf } from "@/lib/media";
import { anchors, pageHref } from "@/lib/site";
import type { SectionProps } from "./types";

/** The chosen article, else the one marked as featured, else the latest. */
export function FeaturedArticle({ site, data, surface, id }: SectionProps<"featured_article">) {
  const { locale, t } = site;
  const a = t.articles;
  const { articles } = site;
  const item = articles.find((entry) => entry.id === data.article) ?? articles.find((entry) => entry.featured) ?? articles[0];
  if (!item) return null;
  const meta = [item.date, item.minutes ? `${item.minutes} ${a.minutes}` : null].filter(Boolean).join(" · ");

  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("relative", surfaceClass[surface])}>
      <div className="shell py-20 lg:py-28">
        <article aria-labelledby={`${id}-title`}>
          <Slab
            shape="te"
            skin="paper"
            tilt={2.5}
            className="tone-dark text-ivory [--cut:clamp(28px,4vw,52px)] [--depth:66px] [--rise:0px] [--side:0.18]"
            faceClassName="grain bg-ink"
            contentClassName="lg:grid lg:grid-cols-12"
          >
            {/* Image spine with the number and label */}
            <div className="t3d relative flex min-h-64 items-end justify-between gap-6 p-7 sm:min-h-80 sm:p-10 lg:col-span-5 lg:min-h-[30rem] lg:flex-col lg:items-start">
              <div className="absolute inset-0 overflow-hidden">
                <Image
                  src={item.cover.src}
                  alt={item.cover.alt}
                  fill
                  placeholder="blur"
                  sizes="(min-width: 64rem) 40vw, 100vw"
                  className="slab__pic object-cover"
                  style={{ objectPosition: item.cover.position }}
                />
                <div aria-hidden className="absolute inset-0 bg-linear-to-t from-ink/90 via-ink/30 to-ink/50" />
                <span aria-hidden className="absolute inset-y-0 end-0 hidden w-1.5 bg-linear-to-b from-gold to-lemon lg:block" />
              </div>
              <p className="eyebrow relative flex items-center gap-3 text-lemon">
                <PortRing className="size-4" />
                {data.eyebrow}
              </p>
              <p
                aria-hidden
                className="float num num-3d relative text-[6rem] leading-none [--side:0.8] [--z:6px] [--zl:20px] lg:ms-4 lg:text-[9rem]"
              >
                {item.number}
              </p>
            </div>

            <div className="t3d flex flex-col p-7 sm:p-10 lg:col-span-7 lg:p-14">
              <span className="cut-blade self-start bg-lemon px-2.5 py-1 text-xs font-semibold text-ink [--cut:6px]">
                {item.topicLabel}
              </span>
              <h2 id={`${id}-title`} className="t-sub mt-6">
                {item.title}
              </h2>
              <p className="mt-5 line-clamp-5 max-w-2xl text-lg leading-relaxed text-mist">{item.excerpt}</p>
              <ScalpelRule tone="dark" className="mt-10" />
              <div className="float mt-8 flex flex-wrap items-center justify-between gap-5 [--z:14px]">
                <ArticleSummaryButton
                  item={item}
                  labels={articleLabels(t)}
                  bookHref={pageHref(locale, "contact", { hash: anchors.booking })}
                />
                <div className="flex flex-col items-start gap-1 text-sm text-mist sm:items-end">
                  {meta && <span>{meta}</span>}
                  {item.related && (
                    <Link
                      href={item.related.href}
                      className="font-medium text-lemon underline decoration-gold/50 underline-offset-4 hover:decoration-lemon"
                    >
                      {item.related.name}
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </Slab>
        </article>
      </div>
    </section>
  );
}

/** Article cards, with the topic filter. */
export function ArticleLibrarySection({ site, data, surface, id, index }: SectionProps<"article_library">) {
  const { locale, t } = site;
  const items = site.articles.slice(0, data.limit ?? undefined);

  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("relative overflow-clip", surfaceClass[surface])}>
      <Halo3D size="26rem" className="-end-40 top-6 lg:-end-28 lg:top-10" />
      <div className="shell relative py-24 lg:py-32">
        <div className="reveal grid items-end gap-6 lg:grid-cols-12 lg:gap-x-12">
          <SectionHeading id={`${id}-title`} index={index} eyebrow={data.eyebrow} title={data.title} className="lg:col-span-7" />
          <p className="max-w-md text-lg text-stone lg:col-span-5 lg:pb-2">{data.intro}</p>
        </div>
        <ArticleLibrary
          className="mt-12"
          items={items}
          labels={articleLabels(t)}
          bookHref={pageHref(locale, "contact", { hash: anchors.booking })}
          filter={
            data.show_filter ? { label: t.articles.filterLabel, all: t.articles.all, topics: topicsOf(site.articleTopics, items) } : undefined
          }
        />
      </div>
    </section>
  );
}

/** Numbered points on a line, e.g. how articles are written and reviewed. */
export function EditorialStandards({ data: s, surface, id, index }: SectionProps<"editorial_standards">) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("relative", surfaceClass[surface])}>
      <div className="shell py-24 lg:py-28">
        <SectionHeading id={`${id}-title`} index={index} eyebrow={s.eyebrow} title={s.title} className="reveal" />
        <div className="relative mt-14">
          <ScalpelRule tone="light" className="absolute inset-x-0 top-[11px] hidden lg:flex" />
          <ol className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8 lg:ps-14">
            {s.items.map((item, i) => (
              <li key={item.id} className="reveal">
                <PortRing className={cn("size-6", surfaceClass[surface])} core="fill-gold" ring="stroke-gold-deep" />
                <p className="num mt-5 text-3xl leading-none text-gold-deep">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="t-card mt-3">{item.title}</h3>
                <p className="mt-2 text-stone">{item.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
