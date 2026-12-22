import { BookOpen, MessageCircleQuestionMark } from "lucide-react";
import { ArticleLibrary } from "@/components/media/article-library";
import { FaqList } from "@/components/ui/faq-list";
import { IncisionLink } from "@/components/ui/incision-link";
import { PanelTitle } from "@/components/ui/panel-title";
import { SectionHeading } from "@/components/ui/section-heading";
import { Slab } from "@/components/ui/slab";
import { cn } from "@/lib/cn";
import { surfaceClass } from "@/lib/cms/sections";
import { articleLabels } from "@/lib/media";
import { anchors, pageHref } from "@/lib/site";
import type { SectionProps } from "./types";

/** Common questions and articles in two matching, mirrored panels. */
export function MediaTeaser({ site, page, data: m, surface, id, index }: SectionProps<"education">) {
  const { locale, t } = site;
  const questions = site.faqs.filter((item) => item.pages.includes(page));

  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("overflow-clip", surfaceClass[surface])}>
      <div className="shell py-24 lg:py-32">
        <div className="reveal grid items-end gap-6 lg:grid-cols-12 lg:gap-x-12">
          <SectionHeading id={`${id}-title`} index={index} eyebrow={m.eyebrow} title={m.title} className="lg:col-span-7" />
          <p className="max-w-md text-lg text-stone lg:col-span-5 lg:pb-2">{m.intro}</p>
        </div>

        <div className="mt-14 grid gap-14 lg:grid-cols-2 lg:gap-x-14">
          {/* Both panels hold still under the pointer: they are for reading and clicking */}
          <Slab
            shape="ts"
            skin="gild"
            tilt={0}
            className="[--cut:34px] [--side:0.8]"
            faceClassName="bg-ivory"
            contentClassName="px-5 py-8 sm:p-10"
          >
            <PanelTitle icon={<MessageCircleQuestionMark strokeWidth={1.5} />}>{m.faq_title}</PanelTitle>
            <FaqList
              compact
              name={`${id}-faq`}
              headingLevel="h4"
              className="mt-7 flex-1"
              items={questions.map((item) => ({ q: item.q, a: <p className="whitespace-pre-line">{item.a}</p> }))}
            />
            {m.faq_href && m.faq_label && (
              <IncisionLink href={m.faq_href} className="mt-8 self-start text-ink" lineColor="var(--color-gold-deep)">
                {m.faq_label}
              </IncisionLink>
            )}
          </Slab>

          <ArticleLibrary
            layout="panel"
            items={site.articles.slice(0, m.articles_count ?? 3)}
            labels={articleLabels(t)}
            bookHref={pageHref(locale, "contact", { hash: anchors.booking })}
            panel={{
              title: <PanelTitle icon={<BookOpen strokeWidth={1.5} />}>{m.articles_title}</PanelTitle>,
              footer: m.articles_href && m.articles_label && (
                <IncisionLink href={m.articles_href} className="mt-8 self-start text-ink" lineColor="var(--color-gold-deep)">
                  {m.articles_label}
                </IncisionLink>
              ),
            }}
          />
        </div>
      </div>
    </section>
  );
}
