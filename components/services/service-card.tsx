"use client";

import Image from "next/image";
import { useId, type MouseEvent } from "react";
import { Cube } from "@/components/ui/cube";
import { Slab } from "@/components/ui/slab";
import type { ServiceItem } from "@/lib/services";

type Props = {
  item: ServiceItem;
  openLabel: string;
  onOpen: (id: string) => void;
  className?: string;
};

/** A plain left click (or Enter): the popup. Ctrl/Cmd/Shift/middle click keep the browser's own behaviour. */
const isPlainClick = (event: MouseEvent<HTMLAnchorElement>) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && !event.currentTarget.target;

/**
 * Procedure card: one solid gilded block with the photo set into its face and an
 * arrow cube in its cut corner. One flat link to the procedure's own page covers
 * the whole card; a plain click opens the same content in the popup instead.
 */
export function ServiceCard({ item, openLabel, onOpen, className }: Props) {
  const titleId = useId();
  const label = <span className="sr-only">{item.name}</span>;

  return (
    <article aria-labelledby={titleId} className={className ?? "h-full"}>
      <Slab
        shape="blade"
        skin="gild"
        tilt={9}
        // The far corner is cut deeper: the arrow cube sits in that notch.
        className="[--c-be:4.75rem] [--cut:30px]"
        faceClassName="bg-ivory"
        face={
          <div className="absolute inset-x-0 top-0 aspect-[4/3] overflow-hidden bg-ink">
            <Image
              src={item.image.src}
              alt={item.image.alt}
              fill
              placeholder="blur"
              sizes="(min-width: 64rem) 32vw, (min-width: 40rem) 50vw, 100vw"
              className="slab__pic object-cover"
              style={{ objectPosition: item.image.position }}
            />
            <div aria-hidden className="absolute inset-0 bg-linear-to-t from-ink/75 via-ink/5 to-ink/35" />
            {/* Inner rim: the photo sits below the surface */}
            <div
              aria-hidden
              className="absolute inset-0 shadow-[inset_0_14px_22px_-8px_rgb(21_18_13/0.8),inset_0_-10px_16px_-8px_rgb(21_18_13/0.6)]"
            />
            <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 bg-linear-to-r from-gold to-lemon rtl:bg-linear-to-l" />
          </div>
        }
        hit={
          item.href ? (
            <a
              href={item.href}
              aria-haspopup="dialog"
              onClick={(event) => {
                if (event.defaultPrevented || !isPlainClick(event)) return;
                event.preventDefault();
                onOpen(item.id);
              }}
              className="slab__hit"
            >
              {label}
            </a>
          ) : (
            <button type="button" aria-haspopup="dialog" onClick={() => onOpen(item.id)} className="slab__hit">
              {label}
            </button>
          )
        }
      >
        <div className="t3d relative aspect-[4/3] flex-none">
          <span aria-hidden className="float num num-3d absolute start-9 top-5 text-[4rem] leading-none [--z:6px] [--zl:20px]">
            {item.number}
          </span>
          <span className="rise absolute start-7 bottom-5">
            <span className="cut-blade block bg-lemon px-4 py-1.5 text-xs font-bold text-ink [--cut:7px]">{item.categoryLabel}</span>
          </span>
        </div>

        <div className="t3d flex flex-1 flex-col px-7 pt-7 pb-7">
          <h3 id={titleId} className="t-card rise">
            {item.name}
          </h3>
          <p className="mt-3 line-clamp-3 text-[0.95rem] leading-relaxed text-stone">{item.summary}</p>
          <p aria-hidden className="eyebrow mt-auto flex items-center gap-3 pe-20 pt-7 text-gold-deep">
            {openLabel}
            <span className="h-px flex-1 bg-gold/50" />
          </p>
        </div>

        <Cube className="!absolute end-1 bottom-1 [--s:3.25rem]" />
      </Slab>
    </article>
  );
}
