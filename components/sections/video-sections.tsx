import Link from "next/link";
import { Clapperboard } from "lucide-react";
import { Halo3D } from "@/components/brand/halo-3d";
import { PortRing } from "@/components/brand/port-ring";
import { VideoGallery } from "@/components/media/video-gallery";
import { Pending } from "@/components/ui/pending";
import { SectionHeading } from "@/components/ui/section-heading";
import { topicOptions, videoItems, videoLabels } from "@/lib/media";
import { anchors, pageHref } from "@/lib/site";
import type { IndexedSectionProps, SectionProps } from "./types";

/** Videos page: the featured (latest published, else first listed) video as a large 9:16 card. */
export function FeaturedVideo({ locale, t }: SectionProps) {
  const v = t.videos;
  const item = videoItems(locale)[0];
  if (!item) return null;
  const bookHref = pageHref(locale, "contact", { hash: anchors.booking });

  return (
    <section id="featured" aria-labelledby="featured-title" className="relative isolate overflow-clip bg-ivory">
      <div className="shell grid gap-12 py-20 lg:grid-cols-12 lg:items-center lg:gap-x-12 lg:py-28">
        <div className="[--side:0.9] lg:col-span-5">
          <VideoGallery items={[item]} labels={videoLabels(t)} bookHref={bookHref} layout="single" />
        </div>

        <div className="reveal lg:col-span-7 lg:ps-6">
          <p className="eyebrow flex items-center gap-3 text-gold-deep">
            <PortRing className="size-4" core="fill-gold-deep" ring="stroke-gold" />
            {v.featured}
          </p>
          <h2 id="featured-title" className="t-title mt-6">
            {item.title}
          </h2>
          <p className="mt-5 max-w-xl text-lg text-stone">{item.description}</p>
          <p className="mt-6 flex flex-wrap items-center gap-3 text-sm text-stone">
            <span className="cut-blade bg-lemon px-2.5 py-1 text-xs font-semibold text-ink [--cut:6px]">{item.topicLabel}</span>
            {item.duration && <span className="num not-italic">{item.duration}</span>}
          </p>
          {item.related && (
            <p className="mt-5 text-sm text-stone">
              {v.related}:{" "}
              <Link
                href={item.related.href}
                className="font-semibold text-gold-deep underline decoration-gold/40 underline-offset-4 hover:decoration-gold"
              >
                {item.related.name}
              </Link>
            </p>
          )}

          <div className="cut-bs mt-10 flex max-w-xl gap-4 bg-bone p-5 [--cut:14px]">
            <Clapperboard aria-hidden className="mt-0.5 size-5 flex-none text-gold-deep" strokeWidth={1.6} />
            <div>
              <p className="font-semibold">{v.channel.title}</p>
              <p className="mt-1 text-sm text-stone">{v.channel.text}</p>
              <Pending label={t.pending.short} className="mt-3" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Videos page: every video as a vertical card, filterable by topic. */
export function VideoLibrarySection({ locale, t, index }: IndexedSectionProps) {
  const v = t.videos;
  const items = videoItems(locale);

  return (
    <section id="library" aria-labelledby="library-title" className="relative overflow-clip bg-bone">
      <Halo3D size="26rem" className="-end-40 top-6 lg:-end-28 lg:top-10" />
      <div className="shell relative py-24 lg:py-32">
        <div className="reveal grid items-end gap-6 lg:grid-cols-12 lg:gap-x-12">
          <SectionHeading id="library-title" index={index} eyebrow={v.library.eyebrow} title={v.library.title} className="lg:col-span-7" />
          <p className="max-w-md text-lg text-stone lg:col-span-5 lg:pb-2">{v.library.intro}</p>
        </div>
        <VideoGallery
          className="mt-12"
          items={items}
          labels={videoLabels(t)}
          bookHref={pageHref(locale, "contact", { hash: anchors.booking })}
          filter={{ label: v.filterLabel, all: v.all, topics: topicOptions(locale, items) }}
        />
      </div>
    </section>
  );
}
