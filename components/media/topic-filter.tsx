"use client";

import type { TopicOption } from "@/lib/media";

/** Slug of a topic, or "all". */
export type TopicValue = string;

/** Chip row for filtering a media library by topic. */
export function TopicFilter({
  topics,
  value,
  onChange,
  allLabel,
  total,
  label,
}: {
  topics: TopicOption[];
  value: TopicValue;
  onChange: (value: TopicValue) => void;
  allLabel: string;
  total: number;
  label: string;
}) {
  const options = [{ id: "all", label: allLabel, count: total }, ...topics];
  return (
    <div role="group" aria-label={label} className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={value === option.id}
          onClick={() => onChange(option.id)}
          className="cut-blade flex flex-none items-center gap-2.5 bg-bone px-4 py-2.5 text-sm font-medium text-ink transition-colors duration-300 [--cut:8px] not-aria-pressed:hover:bg-lemon aria-pressed:bg-ink aria-pressed:text-lemon"
        >
          {option.label}
          <span className="num text-xs opacity-70">{String(option.count).padStart(2, "0")}</span>
        </button>
      ))}
    </div>
  );
}
