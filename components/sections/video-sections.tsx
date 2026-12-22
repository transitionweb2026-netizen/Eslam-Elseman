import Link from "next/link";
import { Clapperboard } from "lucide-react";
import { Halo3D } from "@/components/brand/halo-3d";
import { PortRing } from "@/components/brand/port-ring";
import { VideoGallery } from "@/components/media/video-gallery";
import { IncisionLink } from "@/components/ui/incision-link";
import { Pending } from "@/components/ui/pending";
import { SectionHeading } from "@/components/ui/section-heading";
import { cn } from "@/lib/cn";
import { surfaceClass } from "@/lib/cms/sections";
import { topicsOf, videoLabels } from "@/lib/media";
import { anchors, pageHref } from "@/lib/site";
import type { SectionProps } from "./types";

/** The chosen video, else the one marked as featured, else the first, as a large 9:16 card. */
export function FeaturedVideo({ site, data, surface, id }: SectionProps<"featured_video">) {
  const { locale, t, videos } = site;
  const item = videos.find((entry) => entry.id === data.video) ?? videos.find((entry) => entry.featured) ?? videos[0];
  if (!item) return null;
  const bookHref = pageHref(locale, "contact", { hash: anchors.booking });

  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("relative isolate overflow-clip", surfaceClass[surface])}>
      <div className="shell grid gap-12 py-20 lg:grid-cols-12 lg:items-center lg:gap-x-12 lg:py-28">
        <div className="[--side:0.9] lg:col-span-5">
          <VideoGallery items={[item]} labels={videoLabels(t)} bookHref={bookHref} layout="single" />
        </div>

        <div className="reveal lg:col-span-7 lg:ps-6">
          <p className="eyebrow flex items-center gap-3 text-gold-deep">
            <PortRing className="size-4" core="fill-gold-deep" ring="stroke-gold" />
            {data.eyebrow}
          </p>
          <h2 id={`${id}-title`} className="t-title mt-6">
            {item.title}
          </h2>
          <p className="mt-5 max-w-xl text-lg text-stone">{item.description}</p>
          <p className="mt-6 flex flex-wrap items-center gap-3 text-sm text-stone">
            <span className="cut-blade bg-lemon px-2.5 py-1 text-xs font-semibold text-ink [--cut:6px]">{item.topicLabel}</span>
            {item.duration && <span className="num not-italic">{item.duration}</span>}
          </p>
          {item.related && (
            <p className="mt-5 text-sm text-stone">
              {t.videos.related}:{" "}
              <Link
                href={item.related.href}
                className="font-semibold text-gold-deep underline decoration-gold/40 underline-offset-4 hover:decoration-gold"
              >
                {item.related.name}
              </Link>
            </p>
          )}

          {data.show_channel && (
          <div className="cut-bs mt-10 flex max-w-xl gap-4 bg-bone p-5 [--cut:14px]">
            <Clapperboard aria-hidden className="mt-0.5 size-5 flex-none text-gold-deep" strokeWidth={1.6} />
            <div>
              <p className="font-semibold">{data.channel_title}</p>
              <p className="mt-1 text-sm text-stone">{data.channel_text}</p>
              {site.social.youtube ? (
                <IncisionLink href={site.social.youtube} target="_blank" rel="noopener noreferrer" className="mt-3 text-ink" lineColor="var(--color-gold-deep)">
                  {t.videos.channel}
                </IncisionLink>
              ) : (
                <Pending label={t.pending.short} className="mt-3" />
              )}
            </div>
          </div>
          )}
        </div>
      </div>
    </section>
  );
}

/** Every video as a vertical card, filterable by topic. */
export function VideoLibrarySection({ site, data, surface, id, index }: SectionProps<"video_gallery">) {
  const { locale, t } = site;
  const items = site.videos.slice(0, data.limit ?? undefined);

  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("relative overflow-clip", surfaceClass[surface])}>
      <Halo3D size="26rem" className="-end-40 top-6 lg:-end-28 lg:top-10" />
      <div className="shell relative py-24 lg:py-32">
        <div className="reveal grid items-end gap-6 lg:grid-cols-12 lg:gap-x-12">
          <SectionHeading id={`${id}-title`} index={index} eyebrow={data.eyebrow} title={data.title} className="lg:col-span-7" />
          <p className="max-w-md text-lg text-stone lg:col-span-5 lg:pb-2">{data.intro}</p>
        </div>
        <VideoGallery
          className="mt-12"
          items={items}
          labels={videoLabels(t)}
          bookHref={pageHref(locale, "contact", { hash: anchors.booking })}
          filter={data.show_filter ? { label: t.videos.filterLabel, all: t.videos.all, topics: topicsOf(site.videoTopics, items) } : undefined}
        />
      </div>
    </section>
  );
}
