import { Plus } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Props = {
  items: { q: string; a: ReactNode }[];
  /** Shared by the group, so opening one question closes the others. */
  name: string;
  /** Tighter rows for a half-width column. */
  compact?: boolean;
  headingLevel?: "h3" | "h4";
  className?: string;
};

/** Numbered questions that open one at a time (native <details>). */
export function FaqList({ items, name, compact, headingLevel: Heading = "h3", className }: Props) {
  return (
    <div className={className}>
      {items.map((item, i) => (
        <details
          key={item.q}
          name={name}
          open={i === 0}
          className={cn(
            "faq-item group relative border-s-[3px] border-t border-s-transparent border-t-ink/15 transition-colors duration-500 last:border-b last:border-b-ink/15 open:border-s-gold",
            compact ? "open:bg-bone/60" : "open:bg-white/70",
          )}
        >
          <summary
            className={cn(
              "grid items-center",
              compact
                ? "grid-cols-[2rem_1fr_auto] gap-3 px-3 py-4"
                : "grid-cols-[2.75rem_1fr_auto] gap-4 px-2 py-6 sm:grid-cols-[3.5rem_1fr_auto] sm:px-5",
            )}
          >
            <span className={cn("num text-gold-deep", compact ? "text-xl" : "text-2xl")}>{String(i + 1).padStart(2, "0")}</span>
            <Heading className={cn("font-display leading-snug font-semibold", compact ? "text-base sm:text-lg" : "text-lg sm:text-xl")}>
              {item.q}
            </Heading>
            <span
              className={cn(
                "cut-blade grid place-items-center bg-bone text-ink transition-colors duration-300 [--cut:7px] group-open:bg-gold group-hover:bg-lemon",
                compact ? "size-9" : "size-10",
              )}
            >
              <Plus aria-hidden className="size-4 transition-transform duration-500 group-open:rotate-45" strokeWidth={1.8} />
            </span>
          </summary>
          <div
            className={cn(
              "leading-relaxed text-stone",
              compact ? "ps-14 pe-4 pb-5 text-sm sm:pe-12" : "ps-[3.75rem] pe-6 pb-7 sm:ps-[5rem] sm:pe-16",
            )}
          >
            {item.a}
          </div>
        </details>
      ))}
    </div>
  );
}
