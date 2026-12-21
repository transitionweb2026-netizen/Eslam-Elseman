"use client";

import { useState, type CSSProperties } from "react";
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
  /** grid: three-column archive. list: stacked compact cards (home teaser). */
  layout?: "grid" | "list";
  className?: string;
};

/** Article cards sharing one summary popup. */
export function ArticleLibrary({ items, labels, bookHref, filter, layout = "grid", className }: Props) {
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
      <ul
        className={cn(
          layout === "grid" ? "stage-3 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-16 lg:gap-y-16" : "stage-1 grid gap-9",
          filter && "mt-14",
        )}
      >
        {visible.map((item, i) => (
          <li
            key={dealt ? `${topic}-${item.id}` : item.id}
            style={{ "--i": i } as CSSProperties}
            className={cn(
              dealt && "anim-deal",
              layout === "grid" && i % 3 === 1 && "lg:mt-10",
              layout === "grid" && i % 3 === 2 && "lg:mt-5",
            )}
          >
            <ArticleCard item={item} labels={labels} onOpen={setOpenId} variant={layout === "list" ? "compact" : "default"} />
          </li>
        ))}
      </ul>
      <ArticleModal item={openItem} labels={labels} bookHref={bookHref} onClose={() => setOpenId(null)} />
    </div>
  );
}
