"use client";

import { useState, type CSSProperties } from "react";
import type { TopicOption, VideoItem } from "@/lib/media";
import { cn } from "@/lib/cn";
import { TopicFilter, type TopicValue } from "./topic-filter";
import { VideoCard } from "./video-card";
import { VideoModal, type VideoModalLabels } from "./video-modal";

type Props = {
  items: VideoItem[];
  labels: VideoModalLabels;
  bookHref: string;
  /** Topic filter chips (videos page). */
  filter?: { label: string; all: string; topics: TopicOption[] };
  /**
   * grid: 2 → 3 → 4 columns with a staggered rhythm (videos page).
   * row: a swipeable row on phones, three columns from tablets (home teaser).
   * single: one large featured card.
   */
  layout?: "grid" | "row" | "single";
  className?: string;
};

/** Vertical video cards sharing one video popup. */
export function VideoGallery({ items, labels, bookHref, filter, layout = "grid", className }: Props) {
  const [topic, setTopic] = useState<TopicValue>("all");
  // Once the filter is used, each change deals the cards again (see .anim-deal).
  const [dealt, setDealt] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const visible = topic === "all" ? items : items.filter((item) => item.topic === topic);
  const openItem = items.find((item) => item.id === openId) ?? null;

  return (
    <div className={className}>
      {filter && (
        <TopicFilter
          topics={filter.topics}
          value={topic}
          onChange={(value) => {
            setTopic(value);
            setDealt(true);
          }}
          allLabel={filter.all}
          total={items.length}
          label={filter.label}
        />
      )}

      {layout === "single" ? (
        visible[0] && (
          <VideoCard
            item={visible[0]}
            onOpen={setOpenId}
            sizes="(min-width: 64rem) 26rem, (min-width: 40rem) 22rem, 80vw"
            large
            priority
            className="mx-auto w-full max-w-[22rem] sm:max-w-[24rem] lg:mx-0"
          />
        )
      ) : (
        <ul
          className={cn(
            layout === "grid" &&
              cn(
                "stage-4 grid grid-cols-2 gap-x-7 gap-y-12 sm:grid-cols-3 sm:gap-x-10 lg:grid-cols-4 lg:gap-x-14 lg:gap-y-16",
                filter && "mt-14",
                visible.length > 1 && "pb-8 lg:pb-12",
              ),
            layout === "row" &&
              // The block padding leaves room for the frames behind each card inside the swipe area.
              "stage-row stage-3 -mx-5 flex snap-x snap-mandatory gap-9 overflow-x-auto overflow-y-hidden px-8 pt-8 pb-6 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-10 sm:overflow-visible sm:px-0 sm:pt-0 sm:pb-10",
          )}
        >
          {visible.map((item, i) => (
            <li
              key={dealt ? `${topic}-${item.id}` : item.id}
              style={{ "--i": i } as CSSProperties}
              className={cn(
                dealt && "anim-deal",
                layout === "grid" &&
                  "max-sm:even:mt-8 max-sm:even:-mb-8 sm:max-lg:[&:nth-child(3n+2)]:mt-10 sm:max-lg:[&:nth-child(3n+2)]:-mb-10 lg:even:mt-12 lg:even:-mb-12",
                layout === "row" && "w-[58%] flex-none snap-center sm:w-auto sm:even:mt-10 sm:even:-mb-10",
              )}
            >
              <VideoCard
                item={item}
                onOpen={setOpenId}
                sizes={
                  layout === "row"
                    ? "(min-width: 64rem) 18vw, (min-width: 40rem) 30vw, 58vw"
                    : "(min-width: 64rem) 22vw, (min-width: 40rem) 30vw, 46vw"
                }
              />
            </li>
          ))}
        </ul>
      )}

      <VideoModal item={openItem} labels={labels} bookHref={bookHref} onClose={() => setOpenId(null)} />
    </div>
  );
}
