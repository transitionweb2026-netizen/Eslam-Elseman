"use client";

import Link from "next/link";
import { Clapperboard } from "lucide-react";
import { BladeButton } from "@/components/ui/blade-button";
import { Modal } from "@/components/ui/modal";
import { Pending } from "@/components/ui/pending";
import { cn } from "@/lib/cn";
import type { VideoItem, VideoLabels } from "@/lib/media";
import { VideoCover } from "./video-cover";
import { VideoPlayer } from "./video-player";

type Props = {
  item: VideoItem | null;
  labels: VideoLabels;
  bookHref: string;
  onClose: () => void;
};

const TITLE_ID = "video-modal-title";

/**
 * Video popup. A vertical video plays at 9:16 beside its details; a horizontal
 * one plays at 16:9 above them. Until a video is published, its cover and an
 * "in production" note are shown instead of an empty player.
 */
export function VideoModal({ item, labels, bookHref, onClose }: Props) {
  return (
    <Modal open={item !== null} onClose={onClose} labelledBy={TITLE_ID} closeLabel={labels.close} size="md" tone="dark">
      {item && <Content item={item} labels={labels} bookHref={bookHref} />}
    </Modal>
  );
}

function Content({ item, labels, bookHref }: { item: VideoItem; labels: VideoLabels; bookHref: string }) {
  // A video on another site cannot be played here: its cover links to it instead.
  const external = item.source?.kind === "link" ? item.source.url : null;
  const source = external ? null : item.source;
  const landscape = source?.orientation === "landscape";
  // Keep a 9:16 frame inside the viewport height.
  const portraitWidth = "w-[min(100%,20rem,calc((100dvh-9rem)*0.5625))] sm:w-[min(20rem,calc((100dvh-6rem)*0.5625))]";

  return (
    <div className={cn("grain relative isolate overflow-hidden px-5 pt-16 pb-8 sm:p-8 lg:p-10", landscape && "sm:pt-16 lg:pt-16")}>
      <div aria-hidden className="absolute -end-24 -top-24 -z-10 size-80 rounded-full bg-gold/15 blur-3xl" />
      <div className={cn("grid gap-8", !landscape && "sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:gap-10")}>
        <div className={cn(landscape ? "w-full" : cn("mx-auto sm:mx-0", portraitWidth))}>
          {source ? (
            <VideoPlayer source={source} title={item.title} className="cut-te ring-1 ring-gold/25 [--cut:22px]" />
          ) : (
            <div className="relative">
              <VideoCover
                cover={item.cover}
                sizes="20rem"
                topic={item.topicLabel}
                duration={item.duration}
                hidePlay
                className="ring-1 ring-gold/25"
              />
              {!external && <Pending label={labels.planned} className="pending--dark absolute start-3 bottom-4" />}
            </div>
          )}
        </div>

        <div className="anim-fade sm:pe-10">
          <p className="flex flex-wrap items-center gap-3 text-sm text-mist">
            <span className="cut-blade bg-gold px-2.5 py-1 text-xs font-semibold text-ink [--cut:6px]">{item.topicLabel}</span>
            {item.duration && <span className="num not-italic">{item.duration}</span>}
          </p>
          <h2 id={TITLE_ID} className="t-sub mt-5 text-ivory">
            {item.title}
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-mist">{item.description}</p>

          {!source && !external && (
            <div className="cut-bs mt-7 flex gap-4 bg-ink-2 p-5 ring-1 ring-ink-3 [--cut:14px]">
              <Clapperboard aria-hidden className="mt-0.5 size-5 flex-none text-gold" strokeWidth={1.6} />
              <div>
                <p className="font-semibold text-ivory">{labels.soon.title}</p>
                <p className="mt-1 text-sm text-mist">{labels.soon.text}</p>
              </div>
            </div>
          )}

          {item.related && (
            <p className="mt-6 text-sm text-mist">
              {labels.related}:{" "}
              <Link
                href={item.related.href}
                className="font-semibold text-lemon underline decoration-gold/50 underline-offset-4 hover:decoration-lemon"
              >
                {item.related.name}
              </Link>
            </p>
          )}

          <div className="mt-8 flex flex-wrap gap-4">
            {external && (
              <BladeButton href={external} target="_blank" rel="noopener noreferrer" variant="lemon">
                {labels.watch}
              </BladeButton>
            )}
            <BladeButton href={bookHref}>{labels.book}</BladeButton>
          </div>
        </div>
      </div>
    </div>
  );
}
