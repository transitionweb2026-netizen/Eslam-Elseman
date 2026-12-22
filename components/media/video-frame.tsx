"use client";

import Image from "next/image";
import { Play } from "lucide-react";
import { useState } from "react";
import { ScopeLens } from "@/components/brand/scope-lens";
import { Pending } from "@/components/ui/pending";
import { cn } from "@/lib/cn";
import type { Picture } from "@/lib/images";
import { parseVideo } from "@/lib/video";
import { VideoPlayer } from "./video-player";

type Props = {
  /** Video address (see lib/video.ts), or null for an empty slot. */
  src: string | null;
  orientation?: "portrait" | "landscape";
  title: string;
  playLabel: string;
  /** Label shown while the slot is empty. */
  plannedLabel: string;
  /** Cover photo. A YouTube video without one shows its own thumbnail. */
  cover?: Picture;
  /** Small tag in the frame's top corner. */
  tag?: string;
  sizes: string;
  /** Background class of the frame. */
  surface?: string;
  className?: string;
};

/**
 * Inline 9:16 video frame (patient stories). Loads the player only after a
 * click; a horizontal video plays letterboxed at 16:9 inside the frame rather
 * than being cropped. A slot without a video shows its cover, or the scope lens,
 * with a status chip; it is not clickable.
 */
export function VideoFrame({ src, orientation, title, playLabel, plannedLabel, cover, tag, sizes, surface = "bg-ink", className }: Props) {
  const [playing, setPlaying] = useState(false);
  const source = parseVideo(src, orientation);

  const coverImage = cover && (
    <span aria-hidden className="absolute inset-0 -z-10">
      <Image
        src={cover.src}
        alt=""
        fill
        placeholder="blur"
        sizes={sizes}
        className="slab__pic object-cover"
        style={{ objectPosition: cover.position }}
      />
      <span className="absolute inset-0 bg-linear-to-t from-ink/90 via-ink/20 to-ink/45" />
    </span>
  );
  const lens = (
    <span aria-hidden className="relative grid size-16 place-items-center sm:size-[4.5rem]">
      <svg viewBox="0 0 100 100" className="lens-turn absolute -inset-[34%]">
        <circle cx="50" cy="50" r="46" fill="none" strokeWidth="1.4" strokeDasharray="2 5.2" className="stroke-lemon" />
        <circle cx="50" cy="50" r="40" fill="none" strokeWidth="0.8" className="stroke-lemon/50" />
      </svg>
      <span className="absolute inset-0 grid place-items-center rounded-full bg-[radial-gradient(circle_at_34%_26%,#fff384,#e7c257_34%,#d09a15_70%,#a87a0f)] text-ink shadow-[0_14px_26px_rgb(0_0_0/0.45)]">
        <Play className="size-[38%] translate-x-[6%] fill-current rtl:-scale-x-100" strokeWidth={1.5} />
      </span>
    </span>
  );

  return (
    <div
      className={cn(
        "tone-dark grain cut-te relative isolate grid aspect-[9/16] place-items-center overflow-hidden text-ivory [--cut:24px]",
        surface,
        className,
      )}
    >
      {source && playing ? (
        // Both shapes fill the width: a vertical video fills the 9:16 frame, a horizontal one is letterboxed.
        <VideoPlayer source={source} title={title} className="w-full" />
      ) : source?.kind === "link" ? (
        <a href={source.url} target="_blank" rel="noopener noreferrer" aria-label={`${playLabel}: ${title}`} className="absolute inset-0 grid place-items-center">
          {coverImage}
          {lens}
        </a>
      ) : source ? (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`${playLabel}: ${title}`}
          className="group/play absolute inset-0 grid place-items-center"
        >
          {coverImage}
          {!cover && source.kind === "youtube" && (
            <Image
              src={`https://i.ytimg.com/vi/${source.id}/hqdefault.jpg`}
              alt=""
              fill
              sizes={sizes}
              className="-z-10 object-cover opacity-80 transition-opacity duration-500 group-hover/play:opacity-100"
            />
          )}
          {lens}
        </button>
      ) : cover ? (
        <>
          {coverImage}
          {lens}
          <Pending label={plannedLabel} className="absolute start-3 bottom-3 text-[0.68rem] sm:start-4 sm:bottom-4 sm:text-[0.7rem]" />
        </>
      ) : (
        <>
          <div aria-hidden className="absolute inset-0 -z-10">
            <div className="absolute inset-0 bg-[radial-gradient(60%_45%_at_50%_45%,rgb(208_154_21/0.18),transparent_70%)]" />
            <div className="rules absolute inset-0 [--rule:rgb(208_154_21/0.08)]" />
          </div>
          <div aria-hidden className="grid w-[52%] max-w-44 min-w-20 place-items-center">
            <ScopeLens className="w-full">
              <div className="grid size-full place-items-center bg-ink-2">
                <Play className="size-[30%] translate-x-[4%] text-gold/70 rtl:-scale-x-100" strokeWidth={1.2} />
              </div>
            </ScopeLens>
          </div>
          <Pending label={plannedLabel} className="absolute start-4 bottom-4 text-[0.7rem]" />
        </>
      )}

      {tag && !playing && (
        <span className="pointer-events-none absolute start-4 top-4 bg-ink/80 px-2.5 py-1 text-[0.7rem] font-semibold text-lemon">
          {tag}
        </span>
      )}
    </div>
  );
}
