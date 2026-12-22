import Image from "next/image";
import { BladeButton } from "@/components/ui/blade-button";
import { SectionHeading } from "@/components/ui/section-heading";
import { Slab } from "@/components/ui/slab";
import { cn } from "@/lib/cn";
import { surfaceClass } from "@/lib/cms/sections";
import type { SectionProps } from "./types";

/** Paragraphs beside a photo set into one solid block. Without a photo the text takes the full width. */
export function TextImage({ data, surface, id, index }: SectionProps<"text_image">) {
  const { image: photo } = data;
  const first = data.image_side === "start";
  const paragraphs = data.text.split(/\n\s*\n/).filter((paragraph) => paragraph.trim());

  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("relative overflow-clip", surfaceClass[surface])}>
      <div className="shell grid gap-14 py-24 lg:grid-cols-12 lg:items-center lg:gap-x-16 lg:py-32">
        <div className={cn("reveal", photo ? "lg:col-span-7" : "lg:col-span-10", photo && first && "lg:order-2")}>
          <SectionHeading id={`${id}-title`} index={index} eyebrow={data.eyebrow} title={data.title} />
          <div className="mt-8 max-w-2xl space-y-5 text-lg leading-relaxed text-stone">
            {paragraphs.map((paragraph, i) => (
              <p key={i} className="whitespace-pre-line">
                {paragraph}
              </p>
            ))}
          </div>
          {data.button_href && data.button_label && (
            <BladeButton href={data.button_href} className="mt-10">
              {data.button_label}
            </BladeButton>
          )}
        </div>

        {photo && (
          <div className={cn("lg:col-span-5", first ? "[--side:0.8]" : "[--side:-0.8]")}>
            <Slab
              shape="te"
              skin="gild"
              tilt={6}
              className="aspect-[4/5] [--cut:32px]"
              faceClassName="bg-ink"
              face={
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  placeholder="blur"
                  sizes="(min-width: 64rem) 38vw, 92vw"
                  className="slab__pic object-cover"
                  style={{ objectPosition: photo.position }}
                />
              }
            />
          </div>
        )}
      </div>
    </section>
  );
}
