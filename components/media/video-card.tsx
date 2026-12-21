"use client";

import { Play } from "lucide-react";
import { useId } from "react";
import { Slab } from "@/components/ui/slab";
import type { VideoItem } from "@/lib/media";
import { cn } from "@/lib/cn";
import { VideoCover } from "./video-cover";

type Props = {
  item: VideoItem;
  onOpen: (id: string) => void;
  sizes: string;
  /** Featured layout: a bigger cover only; its title and text sit beside it. */
  large?: boolean;
  priority?: boolean;
  className?: string;
};

/**
 * Vertical video card: one standing 9:16 block, with the play lens raised on its
 * cover. One flat button covers the card, so a click anywhere opens the video popup.
 */
export function VideoCard({ item, onOpen, sizes, large, priority, className }: Props) {
  const titleId = useId();

  return (
    <article className={cn("depth group/video relative", className)} data-tilt="" aria-labelledby={titleId}>
      <Slab
        root={false}
        shape="te"
        skin="ink"
        tilt={large ? 8 : 12}
        className={cn(
          "tone-dark aspect-[9/16] text-ivory",
          large ? "[--cut:36px] [--depth:84px]" : "[--cut:22px] [--depth:44px] sm:[--depth:60px]",
        )}
        face={<VideoCover cover={item.cover} sizes={sizes} large={large} priority={priority} hidePlay bare className="h-full" />}
      >
        <div
          className={cn(
            "rise absolute flex items-start justify-between gap-2",
            large ? "inset-x-5 top-5" : "inset-x-3 top-3 sm:inset-x-4 sm:top-4",
          )}
        >
          <span
            className={cn("bg-ink font-semibold text-lemon", large ? "px-3 py-1 text-xs" : "px-2 py-0.5 text-[0.65rem] sm:text-[0.7rem]")}
          >
            {item.topicLabel}
          </span>
        </div>

        {/* Lens-style play button with a calibrated ring at its own depth */}
        <span aria-hidden className="t3d absolute inset-0 grid place-items-center">
          <span className={cn("t3d relative grid place-items-center", large ? "size-24" : "size-14 sm:size-16")}>
            <span className="float absolute -inset-[34%] [--z:3px] [--zl:12px]">
              <svg viewBox="0 0 100 100" className="lens-turn size-full">
                <circle cx="50" cy="50" r="46" fill="none" strokeWidth="1.4" strokeDasharray="2 5.2" className="stroke-lemon" />
                <circle cx="50" cy="50" r="40" fill="none" strokeWidth="0.8" className="stroke-lemon/50" />
              </svg>
            </span>
            <span className="float absolute inset-0 grid place-items-center rounded-full bg-[radial-gradient(circle_at_34%_26%,#fff384,#e7c257_34%,#d09a15_70%,#a87a0f)] text-ink shadow-[0_18px_30px_rgb(0_0_0/0.5)] [--z:10px] [--zl:30px]">
              <Play className="size-[38%] translate-x-[6%] fill-current rtl:-scale-x-100" strokeWidth={1.5} />
            </span>
          </span>
        </span>

        <div className={cn("t3d absolute inset-x-0 bottom-0", large ? "p-6" : "p-3 sm:p-4")}>
          <div className="t3d flex items-end justify-between gap-2">
            <span
              aria-hidden
              className={cn("float num num-3d block leading-none [--z:6px] [--zl:20px]", large ? "text-7xl" : "text-4xl sm:text-5xl")}
            >
              {item.number}
            </span>
            {item.duration && (
              <span
                className={cn(
                  "rise num bg-ink not-italic text-ivory",
                  large ? "px-2.5 py-1 text-sm" : "px-2 py-0.5 text-[0.7rem] sm:text-xs",
                )}
              >
                {item.duration}
              </span>
            )}
          </div>
          {/* Scrubber: plays forward while the card is active */}
          <span aria-hidden className={cn("relative block h-0.5 bg-ivory/25", large ? "mt-5" : "mt-3")}>
            <span className="absolute inset-y-0 start-0 w-full origin-left bg-gold [transform:scaleX(calc(0.18+var(--lift)*0.62))] rtl:origin-right" />
          </span>
        </div>
      </Slab>

      {large ? (
        // Featured card: the title and description are shown beside it.
        <span id={titleId} className="sr-only">
          {item.title}
        </span>
      ) : (
        <div className="pt-7">
          <h3 id={titleId} className="font-display text-base leading-snug font-semibold sm:text-lg">
            {item.title}
          </h3>
          <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-stone">{item.description}</p>
        </div>
      )}

      <button type="button" aria-haspopup="dialog" onClick={() => onOpen(item.id)} className="slab__hit">
        <span className="sr-only">{item.title}</span>
      </button>
    </article>
  );
}
