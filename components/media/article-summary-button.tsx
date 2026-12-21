"use client";

import { useState } from "react";
import { BladeButton } from "@/components/ui/blade-button";
import type { ArticleItem, ArticleLabels } from "@/lib/media";
import { ArticleModal } from "./article-modal";

/** A "read the summary" button that opens one article's summary popup. */
export function ArticleSummaryButton({
  item,
  labels,
  bookHref,
}: {
  item: ArticleItem;
  labels: ArticleLabels;
  bookHref: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <BladeButton aria-haspopup="dialog" onClick={() => setOpen(true)}>
        {labels.summary}
      </BladeButton>
      <ArticleModal item={open ? item : null} labels={labels} bookHref={bookHref} onClose={() => setOpen(false)} />
    </>
  );
}
