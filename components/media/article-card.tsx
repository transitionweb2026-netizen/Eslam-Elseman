"use client";

import Image from "next/image";
import { useId } from "react";
import { Cube } from "@/components/ui/cube";
import { Slab } from "@/components/ui/slab";
import type { ArticleItem, ArticleLabels } from "@/lib/media";
import { cn } from "@/lib/cn";

type Props = {
  item: ArticleItem;
  labels: ArticleLabels;
  onOpen: (id: string) => void;
  /** compact: a flat row inside a panel (home teaser). */
  variant?: "default" | "compact";
  className?: string;
};

/**
 * Article card: one thick closed book, with an ink spine and real page edges.
 * One flat button covers the card and opens the article summary popup.
 */
export function ArticleCard({ item, labels, onOpen, variant = "default", className }: Props) {
  const titleId = useId();
  const meta = [item.date, item.minutes ? `${item.minutes} ${labels.minutes}` : null].filter(Boolean).join(" · ");
  const hit = (
    <button type="button" aria-haspopup="dialog" onClick={() => onOpen(item.id)} className="slab__hit">
      <span className="sr-only">{item.title}</span>
    </button>
  );

  const photo = (sizes: string) => (
    <>
      <Image
        src={item.image.src}
        alt={item.image.alt}
        fill
        placeholder="blur"
        sizes={sizes}
        className="slab__pic object-cover"
        style={{ objectPosition: item.image.position }}
      />
      {/* Hinge crease along the spine */}
      <span
        aria-hidden
        className="absolute inset-y-0 start-0 w-7 bg-linear-to-r from-ink/70 via-ink/15 to-transparent rtl:bg-linear-to-l"
      />
    </>
  );

  if (variant === "compact") {
    return (
      <article
        aria-labelledby={titleId}
        className={cn("depth relative grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-5 py-5 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-7", className)}
      >
        <div className="cut-te relative aspect-[5/4] overflow-hidden bg-ink [--cut:14px]">
          <Image
            src={item.image.src}
            alt={item.image.alt}
            fill
            placeholder="blur"
            sizes="9rem"
            className="object-cover [transform:scale(calc(1+var(--lift)*0.07))]"
            style={{ objectPosition: item.image.position }}
          />
          <div aria-hidden className="absolute inset-0 bg-linear-to-t from-ink/70 via-transparent to-transparent" />
          <span aria-hidden className="num num-3d absolute start-3 bottom-1.5 text-3xl leading-none">
            {item.number}
          </span>
        </div>
        <div>
          <p className="text-xs font-semibold text-gold-deep">{item.topicLabel}</p>
          <h4 id={titleId} className="mt-1.5 font-display text-base leading-snug font-semibold sm:text-lg">
            {item.title}
          </h4>
          <p aria-hidden className="mt-3 flex items-center gap-3 text-sm font-semibold text-gold-deep">
            {labels.summary}
            <span className="h-px w-16 origin-left bg-gold [transform:scaleX(calc(0.45+var(--lift)*0.55))] rtl:origin-right" />
          </p>
        </div>
        {hit}
      </article>
    );
  }

  return (
    <article aria-labelledby={titleId} className={className ?? "h-full"}>
      <Slab
        shape="te"
        skin="paper"
        tilt={7}
        className="[--cut:34px] [--depth:72px]"
        faceClassName="bg-ivory"
        face={
          <>
            <div className="absolute inset-x-0 top-0 aspect-[16/10] overflow-hidden bg-ink">
              {photo("(min-width: 64rem) 32vw, (min-width: 40rem) 50vw, 100vw")}
              <div aria-hidden className="absolute inset-0 bg-linear-to-t from-ink/60 via-transparent to-ink/20" />
            </div>
            {/* The spine */}
            <span aria-hidden className="absolute inset-y-0 start-0 w-3.5 bg-linear-to-r from-ink to-ink-3 rtl:bg-linear-to-l" />
          </>
        }
        hit={hit}
      >
        <div className="t3d relative aspect-[16/10] flex-none">
          <span aria-hidden className="float num num-3d absolute start-9 bottom-4 text-[4rem] leading-none [--z:6px] [--zl:20px]">
            {item.number}
          </span>
        </div>

        <div className="t3d flex flex-1 flex-col py-7 ps-9 pe-7">
          <p className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs">
            <span className="font-semibold text-gold-deep">{item.topicLabel}</span>
            {meta && <span className="text-stone">{meta}</span>}
          </p>
          <h3 id={titleId} className="t-card mt-3">
            {item.title}
          </h3>
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-stone">{item.excerpt}</p>
          <div aria-hidden className="t3d mt-auto flex items-center gap-4 pt-7 text-sm font-semibold text-gold-deep">
            {labels.summary}
            <span className="h-px flex-1 bg-gold/50" />
            <Cube className="flex-none [--s:2.5rem]" />
          </div>
        </div>
      </Slab>
    </article>
  );
}
