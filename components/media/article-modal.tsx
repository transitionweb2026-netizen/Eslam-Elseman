"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, Info } from "lucide-react";
import { PortRing } from "@/components/brand/port-ring";
import { BladeButton } from "@/components/ui/blade-button";
import { IncisionLink } from "@/components/ui/incision-link";
import { Modal } from "@/components/ui/modal";
import type { ArticleItem, ArticleLabels } from "@/lib/media";
import { toParagraphs } from "@/lib/text";

type Props = {
  item: ArticleItem | null;
  labels: ArticleLabels;
  bookHref: string;
  onClose: () => void;
};

const TITLE_ID = "article-modal-title";

/** Article summary popup: image, summary, key points, related procedure and booking. */
export function ArticleModal({ item, labels, bookHref, onClose }: Props) {
  return (
    <Modal open={item !== null} onClose={onClose} labelledBy={TITLE_ID} closeLabel={labels.close} size="sm">
      {item && <Content item={item} labels={labels} bookHref={bookHref} />}
    </Modal>
  );
}

function Content({ item, labels, bookHref }: { item: ArticleItem; labels: ArticleLabels; bookHref: string }) {
  const meta = [item.date, item.minutes ? `${item.minutes} ${labels.minutes}` : null].filter(Boolean).join(" · ");

  return (
    <article>
      <div className="relative aspect-[16/8] overflow-hidden bg-ink">
        <Image
          src={item.cover.src}
          alt={item.cover.alt}
          fill
          placeholder="blur"
          sizes="(min-width: 48rem) 46rem, 100vw"
          className="object-cover"
          style={{ objectPosition: item.cover.position }}
        />
        <div aria-hidden className="absolute inset-0 bg-linear-to-t from-ink/70 via-transparent to-ink/30" />
        <span className="cut-blade absolute start-6 bottom-5 bg-lemon px-2.5 py-1 text-xs font-semibold text-ink [--cut:6px] sm:start-8">
          {item.topicLabel}
        </span>
        <span aria-hidden className="num num-outline absolute end-6 bottom-3 text-6xl leading-none [--outline:var(--color-lemon)] sm:end-8">
          {item.number}
        </span>
      </div>

      <div className="anim-fade px-6 pt-8 pb-9 sm:px-10 sm:pt-10">
        {meta && <p className="text-sm text-stone">{meta}</p>}
        <h2 id={TITLE_ID} className="t-sub mt-2">
          {item.title}
        </h2>
        <div className="mt-5 space-y-4 text-lg leading-relaxed text-ink/85">
          {toParagraphs(item.excerpt).map((paragraph, i) => (
            <p key={i} className="whitespace-pre-line">
              {paragraph}
            </p>
          ))}
        </div>

        {item.points.length > 0 && (
          <h3 className="eyebrow mt-9 flex items-center gap-2.5 text-gold-deep">
            <PortRing className="size-4" core="fill-gold-deep" ring="stroke-gold" />
            {labels.points}
          </h3>
        )}
        <ul className="mt-5 grid gap-3">
          {item.points.map((point) => (
            <li key={point} className="flex items-start gap-3 border-s-2 border-gold bg-lemon-pale px-4 py-3 leading-snug">
              <Check aria-hidden className="mt-0.5 size-4 flex-none text-gold-deep" strokeWidth={2.4} />
              {point}
            </li>
          ))}
        </ul>

        {item.related && (
          <p className="mt-7 text-sm text-stone">
            {labels.related}:{" "}
            <Link
              href={item.related.href}
              className="font-semibold text-gold-deep underline decoration-gold/40 underline-offset-4 hover:decoration-gold"
            >
              {item.related.name}
            </Link>
          </p>
        )}

        <div className="mt-9 flex flex-wrap items-center justify-between gap-5 border-t border-ink/10 pt-7">
          {item.published && item.url ? (
            <IncisionLink href={item.url} className="text-ink" lineColor="var(--color-gold-deep)">
              {labels.read}
            </IncisionLink>
          ) : (
            <p className="flex max-w-xs items-start gap-2.5 text-sm text-stone">
              <Info aria-hidden className="mt-0.5 size-4 flex-none text-gold-deep" strokeWidth={2} />
              {labels.fullSoon}
            </p>
          )}
          <BladeButton href={bookHref} variant="ink" size="sm">
            {labels.book}
          </BladeButton>
        </div>
      </div>
    </article>
  );
}
