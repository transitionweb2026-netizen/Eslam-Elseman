"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { Slab } from "@/components/ui/slab";
import type { ArticleItem, ArticleLabels, TopicOption } from "@/lib/media";
import { cn } from "@/lib/cn";
import { ArticleCard } from "./article-card";
import { ArticleModal } from "./article-modal";
import { TopicFilter, type TopicValue } from "./topic-filter";

type Props = {
  items: ArticleItem[];
  labels: ArticleLabels;
  bookHref: string;
  /** Topic filter chips (articles page). */
  filter?: { label: string; all: string; topics: TopicOption[] };
  /** grid: three-column archive. panel: compact rows inside one solid panel (home teaser). */
  layout?: "grid" | "panel";
  /** Heading and closing link of the panel layout. */
  panel?: { title: ReactNode; footer: ReactNode };
  className?: string;
};

/** Article cards sharing one summary popup. */
export function ArticleLibrary({ items, labels, bookHref, filter, layout = "grid", panel, className }: Props) {
  const [topic, setTopic] = useState<TopicValue>("all");
  // Once the filter is used, each change deals the cards again (see .anim-deal).
  const [dealt, setDealt] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const visible = topic === "all" ? items : items.filter((item) => item.topic === topic);
  const openItem = items.find((item) => item.id === openId) ?? null;

  const modal = <ArticleModal item={openItem} labels={labels} bookHref={bookHref} onClose={() => setOpenId(null)} />;

  if (layout === "panel") {
    return (
      <div className={className}>
        <Slab
          shape="te"
          skin="gild"
          tilt={0}
          className="[--cut:34px] [--side:-0.8]"
          faceClassName="bg-ivory"
          contentClassName="px-5 py-8 sm:p-10"
        >
          {panel?.title}
          <ul className="mt-7 flex flex-1 flex-col border-y border-ink/15">
            {visible.map((item) => (
              <li key={item.id} className="flex flex-1 items-center border-t border-ink/15 first:border-t-0">
                <ArticleCard item={item} labels={labels} onOpen={setOpenId} variant="compact" className="w-full" />
              </li>
            ))}
          </ul>
          {panel?.footer}
        </Slab>
        {modal}
      </div>
    );
  }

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
      <ul
        className={cn(
          "stage-3 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-16 lg:gap-y-16",
          filter && "mt-14",
        )}
      >
        {visible.map((item, i) => (
          <li
            key={dealt ? `${topic}-${item.id}` : item.id}
            style={{ "--i": i } as CSSProperties}
            className={cn(
              dealt && "anim-deal",
              i % 3 === 1 && "lg:mt-10",
              i % 3 === 2 && "lg:mt-5",
            )}
          >
            <ArticleCard item={item} labels={labels} onOpen={setOpenId} />
          </li>
        ))}
      </ul>
      {modal}
    </div>
  );
}
