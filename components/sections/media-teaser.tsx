import { Halo3D } from "@/components/brand/halo-3d";
import { ArticleLibrary } from "@/components/media/article-library";
import { VideoGallery } from "@/components/media/video-gallery";
import { IncisionLink } from "@/components/ui/incision-link";
import { SectionHeading } from "@/components/ui/section-heading";
import { articleItems, articleLabels, videoItems, videoLabels } from "@/lib/media";
import { anchors, pageHref } from "@/lib/site";
import type { IndexedSectionProps } from "./types";

/** Home page: three vertical videos and two articles, linking to the full libraries. */
export function MediaTeaser({ locale, t, index }: IndexedSectionProps) {
  const m = t.media;
  const bookHref = pageHref(locale, "contact", { hash: anchors.booking });

  return (
    <section id="education" aria-labelledby="education-title" className="relative overflow-clip bg-bone">
      <Halo3D size="24rem" className="-start-56 -bottom-52 lg:-start-36 lg:-bottom-32" />
      <div className="shell relative py-24 lg:py-32">
        <div className="reveal grid items-end gap-6 lg:grid-cols-12 lg:gap-x-12">
          <SectionHeading id="education-title" index={index} eyebrow={m.eyebrow} title={m.title} className="lg:col-span-7" />
          <p className="max-w-md text-lg text-stone lg:col-span-5 lg:pb-2">{m.intro}</p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-x-20">
          <div className="lg:col-span-7">
            <VideoGallery items={videoItems(locale).slice(0, 3)} labels={videoLabels(t)} bookHref={bookHref} layout="row" />
            <IncisionLink href={pageHref(locale, "videos")} className="mt-6 text-ink" lineColor="var(--color-gold-deep)">
              {m.allVideos}
            </IncisionLink>
          </div>

          <div className="lg:col-span-5">
            <ArticleLibrary items={articleItems(locale).slice(0, 3)} labels={articleLabels(t)} bookHref={bookHref} layout="list" />
            <IncisionLink href={pageHref(locale, "articles")} className="mt-8 text-ink" lineColor="var(--color-gold-deep)">
              {m.allArticles}
            </IncisionLink>
          </div>
        </div>
      </div>
    </section>
  );
}
