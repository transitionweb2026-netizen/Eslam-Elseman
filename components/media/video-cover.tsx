import Image from "next/image";
import { Play } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Picture } from "@/lib/images";

type Props = {
  cover: Picture;
  sizes: string;
  topic?: string;
  duration?: string | null;
  number?: string;
  /** Bigger play button and type for featured covers. */
  large?: boolean;
  /** Load eagerly (above the fold). */
  priority?: boolean;
  /** Hide the play button (a cover shown in place of an unpublished video). */
  hidePlay?: boolean;
  /** Picture only, no scrubber (the 3D card draws its own controls in front of it). */
  bare?: boolean;
  className?: string;
};

/**
 * Vertical (9:16) video cover: photo, topic chip, duration, a lens-style play
 * button and a scrubber line. Purely visual — the card around it is the control.
 */
export function VideoCover({ cover, sizes, topic, duration, number, large, priority, hidePlay, bare, className }: Props) {
  return (
    <div
      className={cn(
        "tone-dark cut-te relative isolate aspect-[9/16] overflow-hidden bg-ink text-ivory",
        large ? "[--cut:36px]" : "[--cut:22px]",
        className,
      )}
    >
      <Image
        src={cover.src}
        alt=""
        fill
        placeholder="blur"
        sizes={sizes}
        priority={priority}
        className="slab__pic -z-10 object-cover"
        style={{ objectPosition: cover.position }}
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/15 to-ink/55" />

      <div className={cn("absolute inset-x-0 top-0 flex items-start justify-between gap-2", large ? "p-5" : "p-3 sm:p-4")}>
        {topic && (
          <span
            className={cn(
              "bg-ink/75 font-semibold text-lemon backdrop-blur-sm",
              large ? "px-3 py-1 text-xs" : "px-2 py-0.5 text-[0.65rem] sm:text-[0.7rem]",
            )}
          >
            {topic}
          </span>
        )}
        {duration && (
          <span
            className={cn(
              "num ms-auto bg-ink/75 not-italic text-ivory backdrop-blur-sm",
              large ? "px-2.5 py-1 text-sm" : "px-2 py-0.5 text-[0.7rem] sm:text-xs",
            )}
          >
            {duration}
          </span>
        )}
      </div>

      {/* Lens-style play button */}
      <span aria-hidden className={cn("absolute inset-0 place-items-center", hidePlay ? "hidden" : "grid")}>
        <span
          className={cn(
            "relative grid place-items-center rounded-full bg-gold text-ink shadow-[0_12px_30px_rgb(0_0_0/0.4)] ring-1 ring-lemon/80 ring-offset-transparent transition-[scale,background-color] duration-500 ease-[var(--ease-surgical)] group-hover/video:scale-110 group-hover/video:bg-lemon",
            large ? "size-20 ring-offset-8" : "size-12 ring-offset-4 sm:size-14 sm:ring-offset-[6px]",
          )}
        >
          <Play className={cn("translate-x-[6%] fill-current rtl:-scale-x-100", large ? "size-8" : "size-5")} strokeWidth={1.5} />
        </span>
      </span>

      <div className={cn("absolute inset-x-0 bottom-0", bare && "hidden", large ? "p-5" : "p-3 sm:p-4")}>
        {number && (
          <span
            aria-hidden
            className={cn("num block leading-none text-lemon", large ? "text-5xl" : "text-3xl sm:text-4xl")}
          >
            {number}
          </span>
        )}
        {/* Scrubber: grows on hover */}
        <span aria-hidden className={cn("relative block h-0.5 bg-ivory/25", number && "mt-3")}>
          <span className="absolute inset-y-0 start-0 w-1/5 bg-gold transition-[width] duration-700 ease-[var(--ease-surgical)] group-hover/video:w-3/5" />
        </span>
      </div>
    </div>
  );
}
