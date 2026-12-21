import { BookOpen, MessageCircleQuestionMark } from "lucide-react";
import { ArticleLibrary } from "@/components/media/article-library";
import { FaqList } from "@/components/ui/faq-list";
import { IncisionLink } from "@/components/ui/incision-link";
import { PanelTitle } from "@/components/ui/panel-title";
import { SectionHeading } from "@/components/ui/section-heading";
import { Slab } from "@/components/ui/slab";
import { articleItems, articleLabels } from "@/lib/media";
import { anchors, pageHref } from "@/lib/site";
import type { IndexedSectionProps } from "./types";

/** Home page: common questions and articles in two matching, mirrored panels. */
export function MediaTeaser({ locale, t, index }: IndexedSectionProps) {
  const m = t.media;

  return (
    <section id="education" aria-labelledby="education-title" className="overflow-clip bg-bone">
      <div className="shell py-24 lg:py-32">
        <div className="reveal grid items-end gap-6 lg:grid-cols-12 lg:gap-x-12">
          <SectionHeading id="education-title" index={index} eyebrow={m.eyebrow} title={m.title} className="lg:col-span-7" />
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
            <PanelTitle icon={<MessageCircleQuestionMark strokeWidth={1.5} />}>{m.faq}</PanelTitle>
            <FaqList
              compact
              name="home-faq"
              headingLevel="h4"
              className="mt-7 flex-1"
              items={t.faq.items.map((item) => ({ q: item.q, a: <p>{item.a}</p> }))}
            />
            <IncisionLink
              href={pageHref(locale, "contact", { hash: "faq" })}
              className="mt-8 self-start text-ink"
              lineColor="var(--color-gold-deep)"
            >
              {m.allFaq}
            </IncisionLink>
          </Slab>

          <ArticleLibrary
            layout="panel"
            items={articleItems(locale).slice(0, 3)}
            labels={articleLabels(t)}
            bookHref={pageHref(locale, "contact", { hash: anchors.booking })}
            panel={{
              title: <PanelTitle icon={<BookOpen strokeWidth={1.5} />}>{m.articles}</PanelTitle>,
              footer: (
                <IncisionLink
                  href={pageHref(locale, "articles")}
                  className="mt-8 self-start text-ink"
                  lineColor="var(--color-gold-deep)"
                >
                  {m.allArticles}
                </IncisionLink>
              ),
            }}
          />
        </div>
      </div>
    </section>
  );
}
